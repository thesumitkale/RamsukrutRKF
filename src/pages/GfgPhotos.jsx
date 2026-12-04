/* Games for Good photo finder. ramsukrut.com/gfgphotos or /#/games-for-good/photos
   A guest takes a selfie; the face print is made on their own phone and only those
   128 numbers are sent to find matching photos. The selfie is never uploaded or saved. */
import { useEffect, useRef, useState } from 'react'
import { JOBFAIR_KEY } from '../content/jobfair.js'
import { GFG_PHOTOS, GFG_PHOTO_BASE, GFG_WA } from '../content/gfg.js'
import { loadFaceKit, fileToImage, toCanvas, selfiePrint } from '../components/faceKit.js'

const DAYS = [['', 'All'], ['badminton', 'Badminton, 5 Dec'], ['cricket', 'Cricket, 12 Dec']]
const url = (p) => GFG_PHOTO_BASE + p

async function call(body) {
  const res = await fetch(GFG_PHOTOS, {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + JOBFAIR_KEY, apikey: JOBFAIR_KEY, 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
  const out = await res.json()
  if (!out.ok) throw new Error(out.error || 'failed')
  return out
}

async function saveFile(path, name) {
  const blob = await (await fetch(url(path))).blob()
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 4000)
}

function Grid({ photos, onOpen }) {
  return (
    <div className="mt-6 grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4">
      {photos.map((p, i) => (
        <button key={p.id} type="button" onClick={() => onOpen(i)}
          className="group relative aspect-[4/3] overflow-hidden rounded-[6px] bg-sand">
          <img src={url(p.thumb)} alt="Games for Good photo" loading="lazy"
            className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]" />
        </button>
      ))}
    </div>
  )
}

function Viewer({ photos, at, setAt }) {
  if (at == null || !photos[at]) return null
  const p = photos[at]
  const go = (d) => setAt((at + d + photos.length) % photos.length)
  return (
    <div className="fixed inset-0 z-[80] flex flex-col bg-black/92" role="dialog" aria-modal="true">
      <div className="flex items-center justify-between p-4 text-white">
        <span className="text-[.9rem] text-white/70">{at + 1} of {photos.length}</span>
        <div className="flex gap-2">
          <button type="button" onClick={() => saveFile(p.path, `games-for-good-${p.id.slice(0, 8)}.jpg`)}
            className="rounded-full bg-orange px-4 py-2 text-[.9rem] font-semibold text-white">Download</button>
          <button type="button" onClick={() => setAt(null)} className="rounded-full border border-white/40 px-4 py-2 text-[.9rem] font-semibold">Close</button>
        </div>
      </div>
      <div className="relative flex flex-1 items-center justify-center px-2 pb-6">
        <img src={url(p.path)} alt="Games for Good photo" className="max-h-full max-w-full object-contain" />
        {photos.length > 1 && <>
          <button type="button" aria-label="Previous" onClick={() => go(-1)} className="absolute left-2 top-1/2 -translate-y-1/2 rounded-full bg-white/15 px-4 py-3 text-[1.4rem] text-white">&lsaquo;</button>
          <button type="button" aria-label="Next" onClick={() => go(1)} className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full bg-white/15 px-4 py-3 text-[1.4rem] text-white">&rsaquo;</button>
        </>}
      </div>
    </div>
  )
}

export default function GfgPhotos() {
  const [tab, setTab] = useState('find')
  const [total, setTotal] = useState(null)
  const [status, setStatus] = useState('idle') // idle | working | done | noface | error
  const [note, setNote] = useState('')
  const [found, setFound] = useState([])
  const [day, setDay] = useState('')
  const [preview, setPreview] = useState('')
  const [open, setOpen] = useState(null)
  const [browse, setBrowse] = useState({ photos: [], total: 0, day: '', busy: false })
  const [zipping, setZipping] = useState(false)
  const cam = useRef(null), pick = useRef(null)

  useEffect(() => {
    call({ action: 'count' }).then((o) => setTotal(o.total)).catch(() => {})
    loadFaceKit().catch(() => {}) // warm up quietly while the guest reads
  }, [])

  const run = async (file) => {
    if (!file) return
    setStatus('working'); setFound([]); setNote('Getting ready')
    try {
      const img = await fileToImage(file)
      const c = toCanvas(img, 1024)
      setPreview(c.toDataURL('image/jpeg', 0.7))
      await loadFaceKit(setNote)
      setNote('Reading your face')
      const me = await selfiePrint(c)
      if (!me) { setStatus('noface'); return }
      setNote('Looking through the photos')
      const out = await call({ action: 'match', prints: [me.print] })
      setFound(out.photos); setStatus('done')
    } catch {
      setStatus('error')
    }
  }

  const shown = found.filter((p) => !day || p.day === day)

  const downloadAll = async () => {
    setZipping(true)
    try {
      const { default: JSZip } = await import('jszip')
      const zip = new JSZip()
      await Promise.all(shown.map(async (p, i) => zip.file(`games-for-good-${String(i + 1).padStart(3, '0')}.jpg`, await (await fetch(url(p.path))).blob())))
      const blob = await zip.generateAsync({ type: 'blob' })
      const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'games-for-good-my-photos.zip'; a.click()
    } catch { /* single downloads still work */ }
    setZipping(false)
  }

  const loadBrowse = async (d = browse.day, more = false) => {
    setBrowse((b) => ({ ...b, busy: true, day: d }))
    try {
      const out = await call({ action: 'browse', day: d, offset: more ? browse.photos.length : 0 })
      setBrowse((b) => ({ photos: more ? [...b.photos, ...out.photos] : out.photos, total: out.total, day: d, busy: false }))
    } catch { setBrowse((b) => ({ ...b, busy: false })) }
  }
  useEffect(() => { if (tab === 'all' && !browse.photos.length) loadBrowse('') }, [tab]) // eslint-disable-line react-hooks/exhaustive-deps

  const chips = (val, set) => (
    <div className="flex flex-wrap gap-2">
      {DAYS.map(([k, l]) => (
        <button key={k} type="button" onClick={() => set(k)}
          className={`rounded-full px-4 py-2 text-[.88rem] font-semibold transition ${val === k ? 'bg-teal-ink text-white' : 'bg-white text-ink-2 hover:text-ink'}`}>{l}</button>
      ))}
    </div>
  )

  return (
    <>
      <section className="bg-teal-ink pb-12 pt-32 text-white md:pb-16 md:pt-40">
        <div className="container-x max-w-[880px]">
          <p className="font-sans text-[.76rem] font-bold uppercase tracking-[.16em] text-yellow">Games for Good 2026</p>
          <h1 className="display mt-3 text-[2.6rem] leading-[1.02] sm:text-[3.4rem]">Find your photos</h1>
          <p className="mt-4 max-w-xl text-[1.08rem] leading-[1.55] text-white/85">
            Take a selfie and we&rsquo;ll pull out every photo you&rsquo;re in from Rally for Health and Run for Education.
          </p>
          {total != null && <p className="mt-4 text-[.92rem] text-white/70">{total.toLocaleString('en-IN')} photos so far</p>}
        </div>
      </section>

      <section className="min-h-[60vh] bg-paper2 py-10 md:py-14">
        <div className="container-x max-w-[880px]">
          <div role="tablist" className="grid grid-cols-2 gap-1 rounded-full bg-white p-1 shadow-soft">
            {[['find', 'Find me'], ['all', 'All photos']].map(([k, l]) => (
              <button key={k} role="tab" aria-selected={tab === k} onClick={() => setTab(k)}
                className={`rounded-full px-3 py-3 font-sans text-[.92rem] font-semibold transition ${tab === k ? 'bg-teal-ink text-white' : 'text-ink-2 hover:text-ink'}`}>{l}</button>
            ))}
          </div>

          {tab === 'find' && (
            <div className="mt-8">
              <div className="rounded-[8px] border border-sand bg-white p-6 shadow-soft md:p-8">
                <div className="flex flex-col items-start gap-5 sm:flex-row sm:items-center">
                  {preview
                    ? <img src={preview} alt="Your selfie" className="h-24 w-24 shrink-0 rounded-full object-cover" />
                    : <span className="grid h-24 w-24 shrink-0 place-items-center rounded-full bg-paper2 text-teal-deep">
                        <svg viewBox="0 0 24 24" className="h-10 w-10" fill="none" stroke="currentColor" strokeWidth="1.8"><circle cx="12" cy="9" r="4" /><path d="M4.5 20c1.4-3.6 4.2-5.5 7.5-5.5s6.1 1.9 7.5 5.5" /></svg>
                      </span>}
                  <div className="flex-1">
                    <p className="font-display text-[1.25rem] font-bold text-ink">A clear selfie works best</p>
                    <p className="mt-1 text-[.95rem] leading-[1.55] text-ink-2">Face the camera in good light, no sunglasses or cap.</p>
                    <div className="mt-4 flex flex-wrap gap-2">
                      <button type="button" className="btn-primary" disabled={status === 'working'} onClick={() => cam.current?.click()}>Take a selfie</button>
                      <button type="button" className="btn-outline" disabled={status === 'working'} onClick={() => pick.current?.click()}>Choose a photo</button>
                    </div>
                    <input ref={cam} type="file" accept="image/*" capture="user" className="hidden" onChange={(e) => { run(e.target.files?.[0]); e.target.value = '' }} />
                    <input ref={pick} type="file" accept="image/*" className="hidden" onChange={(e) => { run(e.target.files?.[0]); e.target.value = '' }} />
                  </div>
                </div>
                <p className="mt-5 border-t border-sand pt-4 text-[.86rem] leading-[1.55] text-muted">
                  Your selfie stays on your phone. It is turned into a face print right here, only that print is used to search, and nothing is saved.
                </p>
              </div>

              <div aria-live="polite">
                {status === 'working' && (
                  <div className="mt-8 flex items-center gap-3 text-[.98rem] text-ink-2">
                    <span className="h-6 w-6 animate-spin rounded-full border-[3px] border-beigedeep border-t-orange" />{note}
                  </div>
                )}
                {status === 'noface' && <p className="mt-8 text-[.98rem] font-semibold text-clay-deep">We couldn&rsquo;t see a face in that picture. Try again, closer and facing the camera.</p>}
                {status === 'error' && <p className="mt-8 text-[.98rem] font-semibold text-clay-deep">Something went wrong. Check your connection and try again.</p>}
                {status === 'done' && (
                  <div className="mt-8">
                    {found.length ? (
                      <>
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <p className="font-display text-[1.4rem] font-bold text-ink">We found you in {found.length} photo{found.length === 1 ? '' : 's'}</p>
                          {shown.length > 1 && <button type="button" className="btn-dark" disabled={zipping} onClick={downloadAll}>{zipping ? 'Preparing' : `Download all ${shown.length}`}</button>}
                        </div>
                        <div className="mt-4">{chips(day, setDay)}</div>
                        <Grid photos={shown} onOpen={setOpen} />
                        <p className="mt-6 text-[.9rem] text-muted">Missing some? Try a second selfie, or look through All photos.</p>
                      </>
                    ) : (
                      <p className="text-[.98rem] text-ink-2">No photos found yet. New photos are added through the day, so check back later, or look through All photos.</p>
                    )}
                  </div>
                )}
              </div>
              <Viewer photos={shown} at={open} setAt={setOpen} />
            </div>
          )}

          {tab === 'all' && (
            <div className="mt-8">
              {chips(browse.day, (d) => loadBrowse(d))}
              <Grid photos={browse.photos} onOpen={setOpen} />
              {browse.busy && <p className="mt-6 text-[.95rem] text-muted">Loading</p>}
              {!browse.busy && browse.photos.length < browse.total && (
                <button type="button" className="btn-outline mt-6" onClick={() => loadBrowse(browse.day, true)}>Show more</button>
              )}
              {!browse.busy && !browse.total && <p className="mt-6 text-[.95rem] text-muted">Photos will appear here after the event.</p>}
              <Viewer photos={browse.photos} at={open} setAt={setOpen} />
            </div>
          )}

          <p className="mt-12 text-[.86rem] leading-[1.55] text-muted">
            Want a photo of you taken down? <a className="font-semibold text-teal-deep underline" href={`https://wa.me/${GFG_WA}?text=${encodeURIComponent('Please remove a Games for Good photo of me')}`} target="_blank" rel="noreferrer">Message us on WhatsApp</a> and we&rsquo;ll remove it.
          </p>
        </div>
      </section>
    </>
  )
}
