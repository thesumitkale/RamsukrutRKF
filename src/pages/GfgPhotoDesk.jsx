/* Private photo desk for Games for Good. /#/gfg-photo-desk, same passcode as the team desk.
   Drop photos, a whole folder, or a Google Drive zip. For each photo:
   1. skip it if the same file is already in (fingerprint of the original file)
   2. Google (Gemini) finds the faces; if Google is not set up or busy, the laptop finds them
   3. the laptop makes a face print for each face
   4. a web-size copy and a thumbnail are uploaded, then the prints are saved */
import { useEffect, useRef, useState } from 'react'
import { JOBFAIR_KEY } from '../content/jobfair.js'
import { GFG_PHOTOS } from '../content/gfg.js'
import GalleryAccess,{authHeader} from '../components/GalleryAccess.jsx'
import { loadFaceKit, fileToImage, toCanvas, canvasBlob, photoPrints } from '../components/faceKit.js'

const box = 'w-full rounded-[4px] border border-sand bg-paper px-3 py-2 text-[.95rem] text-ink outline-none focus:border-clay'
const IMG = /\.(jpe?g|png|webp)$/i
const WORKERS = 2

async function sha256(buf) {
  const h = await crypto.subtle.digest('SHA-256', buf)
  return Array.from(new Uint8Array(h), (b) => b.toString(16).padStart(2, '0')).join('')
}

export default function GfgPhotoDesk({ guest = false, embedded=false }) {
  return guest ? <PhotoDesk guest /> : <GalleryAccess><PhotoDesk embedded={embedded}/></GalleryAccess>
}
function PhotoDesk({ guest = false, embedded=false }) {
  const [code, setCode] = useState(() => sessionStorage.getItem('gfg-desk') || '')
  const [authed, setAuthed] = useState(guest)
  const [google, setGoogle] = useState(false)
  const [canModerate,setCanModerate] = useState(false)
  const [gateErr, setGateErr] = useState('')
  const [day, setDay] = useState('badminton')
  const [queue, setQueue] = useState([]) // {id, name, state, faces, note}
  const [running, setRunning] = useState(false)
  const [list, setList] = useState([])
  const [limit,setLimit] = useState(60)
  const [target,setTarget] = useState(null)
  const [deleting,setDeleting] = useState(false)
  const [message,setMessage] = useState('')
  const confirmRef = useRef(null)
  useEffect(() => { if(target) confirmRef.current?.showModal() }, [target])
  async function deletePhoto(){
    if(!target || deleting || guest || !canModerate) return
    setDeleting(true)
    try {
      const out=await post({ action:'delete', id:target.id })
      if(out.deleted!==1) throw new Error('not_deleted')
      setList(items=>items.filter(p=>p.id!==target.id))
      setMessage('Photo permanently deleted.')
    } catch { setMessage('Deletion was not confirmed. Refresh the desk before trying again.') }
    finally { setDeleting(false);setTarget(null) }
  }
  const [kitNote, setKitNote] = useState('')
  const [drag, setDrag] = useState(false)
  const files = useRef(new Map())
  const filesIn = useRef(null), folderIn = useRef(null)

  const post = async (body, theCode = code) => {
    const res = await fetch(GFG_PHOTOS, {
      method: 'POST',
      headers: { Authorization: 'Bearer ' + JOBFAIR_KEY, apikey: JOBFAIR_KEY, ...(guest ? {} : { 'x-desk-code': theCode.trim(), ...authHeader() }), 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    })
    if (res.status === 401) throw new Error('bad_code')
    const out = await res.json()
    if (!out.ok) throw new Error(out.error || 'failed')
    return out
  }

  const open = async (theCode = code) => {
    try {
      const out = await post({ action: 'check' }, theCode)
      setCanModerate(out.canModerate===true)
      setGoogle(!!out.google); setAuthed(true); sessionStorage.setItem('gfg-desk', theCode.trim())
      refresh(theCode)
      if(!embedded) loadFaceKit(setKitNote).then(() => setKitNote('')).catch(() => setKitNote('The face matcher did not load. Refresh the page.'))
    } catch (e) {
      setAuthed(false); setGateErr(e.message === 'bad_code' ? 'That passcode is not right.' : 'Could not connect.')
    }
  }
  const refresh = async (theCode = code) => {
    try { const out = await post({ action: 'list' }, theCode); setList(out.photos) } catch { setMessage('Photos could not be loaded. Refresh the desk to retry.') }
  }
  useEffect(() => {
    if (guest) {
      post({ action: 'count' }).then((o) => setGoogle(!!o.google)).catch(() => {})
      loadFaceKit(setKitNote).then(() => setKitNote('')).catch(() => setKitNote('The face matcher did not load. Refresh the page.'))
    } else if (code) open(code)
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  const patch = (id, p) => setQueue((q) => q.map((x) => (x.id === id ? { ...x, ...p } : x)))

  const addFiles = async (picked) => {
    const out = []
    for (const f of picked) {
      if (/\.zip$/i.test(f.name)) {
        const { default: JSZip } = await import('jszip')
        const zip = await JSZip.loadAsync(f)
        for (const e of Object.values(zip.files)) {
          if (e.dir || !IMG.test(e.name) || e.name.includes('__MACOSX')) continue
          const blob = await e.async('blob')
          out.push(new File([blob], e.name.split('/').pop(), { type: 'image/jpeg' }))
        }
      } else if (IMG.test(f.name) || f.type.startsWith('image/')) out.push(f)
    }
    const items = out.map((f) => {
      const id = Math.random().toString(36).slice(2)
      files.current.set(id, { file: f, day })
      return { id, name: f.name, state: 'waiting', faces: 0, note: '' }
    })
    setQueue((q) => [...q, ...items])
  }

  const one = async (id) => {
    const { file, day: d } = files.current.get(id)
    try {
      patch(id, { state: 'checking' })
      const hash = await sha256(await file.arrayBuffer())
      const s = await post({ action: 'sign', hash, day: d })
      if (s.dup) { patch(id, { state: 'skipped', note: 'already in' }); return }
      const img = await fileToImage(file)
      const full = toCanvas(img, 1600), thumb = toCanvas(img, 480)
      let boxes = null, how = 'laptop'
      if (google) {
        patch(id, { state: 'Google finding faces' })
        try {
          const out = await post({ action: 'detect', image: full.toDataURL('image/jpeg', 0.82).split(',')[1] })
          boxes = out.boxes; how = 'Google'
        } catch { boxes = null }
      }
      patch(id, { state: 'making face prints' })
      await loadFaceKit()
      const faces = await photoPrints(full, boxes)
      patch(id, { state: 'uploading' })
      const [a, b] = await Promise.all([canvasBlob(full, 0.8), canvasBlob(thumb, 0.72)])
      for (const [signed, blob] of [[s.full, a], [s.small, b]]) {
        const r = await fetch(signed, { method: 'PUT', headers: { 'Content-Type': 'image/jpeg', 'x-upsert': 'true' }, body: blob })
        if (!r.ok) throw new Error('upload_' + r.status)
      }
      await post({ action: 'add', hash, day: d, path: s.path, thumb: s.thumb, width: full.width, height: full.height, name: file.name, source: 'upload', faces })
      patch(id, { state: 'done', faces: faces.length, note: `${faces.length} face${faces.length === 1 ? '' : 's'} · ${how}` })
    } catch (e) {
      patch(id, { state: 'failed', note: String(e.message || e).slice(0, 60) })
    } finally {
      files.current.delete(id)
    }
  }

  const start = async () => {
    setRunning(true)
    const ids = queue.filter((x) => x.state === 'waiting').map((x) => x.id)
    let i = 0
    await Promise.all(Array.from({ length: WORKERS }, async () => { while (i < ids.length) await one(ids[i++]) }))
    setRunning(false); if (!guest) refresh()
  }

  const retryFailed = () => setQueue((q) => q.filter((x) => x.state !== 'failed'))

  if (!authed) {
    return (
      <>
        <div className="h-20 bg-teal-ink" aria-hidden="true" />
        <section className="grid min-h-[80vh] place-items-center bg-paper px-5 pb-16 pt-12">
          <form onSubmit={(e) => { e.preventDefault(); setGateErr(''); open(code) }}
            className="w-full max-w-sm rounded-[8px] border border-sand bg-white p-7 shadow-soft">
            <p className="font-sans text-[.74rem] font-bold uppercase tracking-[.14em] text-teal-deep">Games for Good</p>
            <h1 className="mt-2 font-display text-[1.5rem] font-bold text-ink">Photo desk</h1>
            <label className="mt-5 block text-[.9rem] font-semibold text-ink">Passcode
              <input type="password" value={code} onChange={(e) => setCode(e.target.value)} className={box + ' mt-1.5'} autoFocus />
            </label>
            {gateErr && <p className="mt-3 text-[.9rem] font-semibold text-clay-deep">{gateErr}</p>}
            <button className="btn-primary mt-5 w-full">Open desk</button>
          </form>
        </section>
      </>
    )
  }

  const count = (s) => queue.filter((x) => x.state === s).length
  const live = list.filter((p) => !p.removed_at)
  const busy = queue.filter((x) => !['waiting', 'done', 'skipped', 'failed'].includes(x.state)).length

  return (
    <>
      <div className="h-20 bg-teal-ink" aria-hidden="true" />
      <section className="min-h-[80vh] bg-paper px-5 pb-16 pt-10">
        <div className="mx-auto max-w-[1100px]">
          {!embedded && <>{guest ? (
            <div>
              <p className="font-sans text-[.74rem] font-bold uppercase tracking-[.14em] text-teal-deep">Games for Good 2026</p>
              <h1 className="mt-1 font-display text-[2rem] font-bold leading-tight text-ink">Share your photos</h1>
              <p className="mt-2 max-w-2xl text-[1rem] leading-[1.6] text-ink-2">
                Took photos at Games for Good? Add them here, no login needed. Everyone in them can then find themselves with a selfie at <a href="/gfgphotos" className="font-semibold text-teal-deep underline">ramsukrut.com/gfgphotos</a>.
              </p>
            </div>
          ) : (
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="font-sans text-[.74rem] font-bold uppercase tracking-[.14em] text-teal-deep">Games for Good</p>
              <h1 className="mt-1 font-display text-[1.8rem] font-bold text-ink">Photo desk</h1>
              <p className="mt-1 text-[.92rem] text-muted">
                {live.length} photos live · {live.filter((p) => p.day === 'badminton').length} badminton · {live.filter((p) => p.day === 'cricket').length} cricket · {live.reduce((n, p) => n + p.faces, 0)} faces
              </p>
            </div>
            <a href="/gfgphotos" target="_blank" rel="noreferrer" className="btn-outline">Open guest page</a>
          </div>
          )}

          {!guest && <p className={`mt-4 rounded-[6px] px-4 py-3 text-[.9rem] ${google ? 'bg-[#E3F4EF] text-teal-deep' : 'bg-paper2 text-ink-2'}`}>
            {google ? 'Face finding: Google (Gemini). The laptop takes over for any photo Google cannot do.'
              : 'Face finding: this laptop. Google switches on once the Gemini key is added in Supabase.'}
          </p>}
          {kitNote && <p className="mt-2 text-[.9rem] text-muted">{kitNote}</p>}

          <div className="mt-6 grid gap-4 rounded-[8px] border border-sand bg-white p-5 shadow-soft md:grid-cols-[220px_1fr]">
            <div>
              <p className="text-[.9rem] font-semibold text-ink">Which day?</p>
              {[['badminton', 'Badminton, 5 Dec'], ['cricket', 'Cricket, 12 Dec']].map(([k, l]) => (
                <label key={k} className="mt-2 flex items-center gap-2 text-[.95rem]">
                  <input type="radio" name="day" checked={day === k} onChange={() => setDay(k)} className="accent-[#089E93]" />{l}
                </label>
              ))}
            </div>
            <div
              onDragOver={(e) => { e.preventDefault(); setDrag(true) }} onDragLeave={() => setDrag(false)}
              onDrop={(e) => { e.preventDefault(); setDrag(false); addFiles([...e.dataTransfer.files]) }}
              className={`grid place-items-center rounded-[6px] border-2 border-dashed p-6 text-center transition ${drag ? 'border-orange bg-[#FFF4EC]' : 'border-sand'}`}>
              <p className="font-display text-[1.15rem] font-bold text-ink">{guest ? 'Add your photos' : 'Drop photos, a folder, or a Google Drive zip'}</p>
              <p className="mt-1 text-[.88rem] text-muted">{guest ? 'Pick as many as you like. Photos already added are skipped.' : 'From Google Drive: open the folder, choose Download, and drop the zip here. Repeats are skipped.'}</p>
              <div className="mt-4 flex flex-wrap justify-center gap-2">
                <button type="button" className="btn-outline" onClick={() => filesIn.current?.click()}>{guest ? 'Choose photos' : 'Choose photos or zip'}</button>
                {!guest && <button type="button" className="btn-outline" onClick={() => folderIn.current?.click()}>Choose a folder</button>}
              </div>
              <input ref={filesIn} type="file" multiple accept="image/*,.zip" className="hidden" onChange={(e) => { addFiles([...e.target.files]); e.target.value = '' }} />
              <input ref={folderIn} type="file" multiple webkitdirectory="" className="hidden" onChange={(e) => { addFiles([...e.target.files]); e.target.value = '' }} />
            </div>
          </div>

          {queue.length > 0 && (
            <div className="mt-6 rounded-[8px] border border-sand bg-white p-5 shadow-soft">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-[.95rem] text-ink">
                  <b>{queue.length}</b> in the list · {count('waiting')} waiting · {busy} working · {count('done')} done · {count('skipped')} already in · {count('failed')} failed
                </p>
                <div className="flex gap-2">
                  {count('failed') > 0 && !running && <button type="button" className="btn-outline" onClick={retryFailed}>Clear failed</button>}
                  <button type="button" className="btn-primary" disabled={running || !count('waiting')} onClick={start}>{running ? 'Working, keep this tab open' : `Upload ${count('waiting')}`}</button>
                </div>
              </div>
              <div className="mt-4 max-h-[320px] overflow-auto text-[.86rem]">
                {queue.slice().reverse().map((x) => (
                  <div key={x.id} className="flex justify-between gap-3 border-b border-sand py-1.5">
                    <span className="truncate text-ink-2">{x.name}</span>
                    <span className={`shrink-0 ${x.state === 'failed' ? 'text-clay-deep' : x.state === 'done' ? 'text-teal-deep' : 'text-muted'}`}>{x.state}{x.note ? ` · ${x.note}` : ''}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {guest && (
            <p className="mt-6 text-[.86rem] leading-[1.55] text-muted">
              Only add photos you took at Games for Good. Keep this page open until every photo shows done. Faces are read on this device to make each photo searchable. Ramsukrut may remove any photo.
            </p>
          )}
          </>}
          {!guest && <>
          <h2 className="mt-10 font-display text-[1.3rem] font-bold text-ink">{canModerate?'Manage photos':'Event photos'}</h2>
          {canModerate && <p className="mt-2 text-sm text-muted">Hide is reversible. Delete permanently removes the photo from the gallery.</p>}
          <p role="status" className="mt-2 text-sm font-semibold">{message}</p>
          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-5">
            {list.slice(0, limit).map((p) => (
              <div key={p.id} className={`relative overflow-hidden rounded-[4px] bg-sand ${p.removed_at ? 'opacity-40' : ''}`}>
                <img src={p.thumb} alt="" loading="lazy" className="aspect-[4/3] w-full object-cover" />
                <div className="bg-white px-2 py-1 text-[.8rem]">
                  <span className="text-muted">{p.faces} faces{p.source === 'guest' ? ' · guest' : ''}</span>
                  {canModerate && <div className="flex justify-between border-t border-sand"><button type="button" className="min-h-11 px-1 font-semibold text-teal-deep"
                    onClick={async () => { await post({ action: p.removed_at ? 'restore' : 'remove', id: p.id }).catch(() => {}); refresh() }}>
                    {p.removed_at ? 'Restore' : 'Hide'}
                  </button>
                  <button type="button" className="min-h-11 px-1 font-semibold text-red-700" onClick={()=>{setMessage('');setTarget(p)}}>Delete</button></div>}
                </div>
              </div>
            ))}
          </div>
          {limit<list.length && <button className="btn-outline mt-4" onClick={()=>setLimit(n=>n+60)}>Show more photos</button>}
          {target && <dialog ref={confirmRef} aria-labelledby="delete-title" className="m-auto w-[min(90vw,380px)] rounded-xl bg-white p-5 shadow-soft backdrop:bg-black/70" onCancel={e=>{e.preventDefault();if(!deleting)setTarget(null)}}>
            <h2 id="delete-title" className="font-display text-xl font-bold">Delete this photo?</h2>
            <img src={target.thumb} alt="Photo selected for deletion" className="my-3 h-44 w-full rounded bg-paper object-contain"/>
            <p className="text-sm">This removes the photo, its thumbnail and its face-search records. This cannot be undone.</p>
            <div className="mt-5 flex justify-end gap-3"><button autoFocus disabled={deleting} className="min-h-11 px-3" onClick={()=>setTarget(null)}>Cancel</button><button disabled={deleting} className="min-h-11 rounded-lg bg-red-700 px-4 font-semibold text-white" onClick={deletePhoto}>{deleting?'Deleting…':'Delete permanently'}</button></div>
          </dialog>}
          </>}
        </div>
      </section>
    </>
  )
}
