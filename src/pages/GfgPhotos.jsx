/* Games for Good photo finder. ramsukrut.com/gfgphotos or /#/games-for-good/photos
   A guest takes a selfie; the face print is made on their own phone and only those
   128 numbers are sent to find matching photos. The selfie is never uploaded or saved. */
import { useEffect, useRef, useState } from 'react'
import { JOBFAIR_KEY } from '../content/jobfair.js'
import { GFG_PHOTOS, GFG_WA } from '../content/gfg.js'
import GalleryAccess, {authHeader} from '../components/GalleryAccess.jsx'
import { loadFaceKit, fileToImage, toCanvas, selfiePrint } from '../components/faceKit.js'
import PhotoViewer, { isIOS, canShareFiles, photoName, saveBlob } from '../components/PhotoViewer.jsx'

const DAYS = [['', 'All'], ['badminton', 'Badminton'], ['cricket', 'Cricket']]
const url = (p) => p

async function call(body) {
  const res = await fetch(GFG_PHOTOS, {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + JOBFAIR_KEY, apikey: JOBFAIR_KEY, 'Content-Type': 'application/json', ...authHeader() },
    body: JSON.stringify(body),
  })
  const out = await res.json()
  if(out.error==='login_required') window.dispatchEvent(new Event('gallery-expired'))
  if (!out.ok) throw new Error(out.error || 'failed')
  return out
}

/* Fetch many photos, a few at a time, reporting progress. */
async function fetchFiles(photos, onStep) {
  const files = new Array(photos.length)
  let next = 0, done = 0
  await Promise.all(Array.from({ length: 4 }, async () => {
    while (next < photos.length) {
      const i = next++
      const blob = await (await fetch(url(photos[i].path))).blob()
      files[i] = new File([blob], photoName(photos[i]), { type: 'image/jpeg' })
      onStep(++done)
    }
  }))
  return files
}

function Grid({ photos, onOpen }) {
  return (
    <div className="mt-5 grid grid-cols-3 gap-1 sm:grid-cols-4 sm:gap-2">
      {photos.map((p, i) => (
        <button key={p.id} type="button" onClick={() => onOpen(i)} aria-label={`Open photo ${i + 1}`}
          className="group relative aspect-square overflow-hidden rounded-[4px] bg-sand outline-none ring-orange ring-offset-2 ring-offset-paper2 focus-visible:ring-2 sm:aspect-[4/3] sm:rounded-[6px]">
          <img src={url(p.thumb)} alt="" loading="lazy" decoding="async"
            className="h-full w-full object-cover object-[center_30%] transition duration-300 group-hover:scale-[1.04]" />
        </button>
      ))}
    </div>
  )
}

export default function GfgPhotos() {
  return <GalleryAccess><PrivateGallery /></GalleryAccess>
}
function PrivateGallery() {
  const [tab, setTab] = useState('find')
  const [total, setTotal] = useState(null)
  const [status, setStatus] = useState('idle') // idle | working | done | noface | error
  const [note, setNote] = useState('')
  const [found, setFound] = useState([])
  const [day, setDay] = useState('')
  const [preview, setPreview] = useState('')
  const [open, setOpen] = useState(null)
  const [browse, setBrowse] = useState({ photos: [], total: 0, day: '', busy: false })
  const [pack, setPack] = useState({ state: 'idle', done: 0, files: null }) // idle | busy | ready
  const cam = useRef(null), pick = useRef(null), results = useRef(null), more = useRef(null)

  useEffect(() => {
    call({ action: 'count' }).then((o) => setTotal(o.total)).catch(() => {})
    loadFaceKit().catch(() => {}) // warm up quietly while the guest reads
  }, [])

  const run = async (file) => {
    if (!file) return
    setStatus('working'); setFound([]); setDay(''); setNote('Getting ready')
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
      setTimeout(() => results.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 80)
    } catch {
      setStatus('error')
    }
  }

  const shown = found.filter((p) => !day || p.day === day)
  useEffect(() => { setPack({ state: 'idle', done: 0, files: null }) }, [found, day])

  /* iPhone: fetch the photos first, then one more tap opens the share sheet ("Save Images").
     The second tap is needed because iPhone only allows sharing straight after a tap.
     Everything else: one zip file. */
  const downloadAll = async () => {
    setPack({ state: 'busy', done: 0, files: null })
    try {
      const files = await fetchFiles(shown, (done) => setPack((s) => ({ ...s, done })))
      if (isIOS && canShareFiles()) { setPack({ state: 'ready', done: files.length, files }); return }
      const { default: JSZip } = await import('jszip')
      const zip = new JSZip()
      files.forEach((f, i) => zip.file(`games-for-good-${String(i + 1).padStart(3, '0')}.jpg`, f))
      saveBlob(await zip.generateAsync({ type: 'blob' }), 'games-for-good-my-photos.zip')
    } catch { /* single downloads still work */ }
    setPack({ state: 'idle', done: 0, files: null })
  }
  const saveAll = async () => {
    try { await navigator.share({ files: pack.files }) } catch { /* closed the share sheet */ }
  }

  const loadBrowse = async (d = browse.day, add = false) => {
    if (browse.busy) return
    setBrowse((b) => ({ ...b, busy: true, day: d, photos: add ? b.photos : [] }))
    try {
      const out = await call({ action: 'browse', day: d, offset: add ? browse.photos.length : 0 })
      setBrowse((b) => ({ photos: add ? [...b.photos, ...out.photos] : out.photos, total: out.total, day: d, busy: false }))
    } catch { setBrowse((b) => ({ ...b, busy: false })) }
  }
  useEffect(() => { if (tab === 'all' && !browse.photos.length) loadBrowse('') }, [tab]) // eslint-disable-line react-hooks/exhaustive-deps

  const hasMore = browse.photos.length < browse.total
  const loadMore = () => { if (hasMore && !browse.busy) loadBrowse(browse.day, true) }
  // Keep loading as the guest scrolls.
  useEffect(() => {
    if (tab !== 'all' || !more.current) return
    const io = new IntersectionObserver((e) => { if (e[0].isIntersecting) loadMore() }, { rootMargin: '600px' })
    io.observe(more.current)
    return () => io.disconnect()
  }) // eslint-disable-line react-hooks/exhaustive-deps

  const switchTab = (k) => { setOpen(null); setTab(k) }

  const chips = (val, set) => (
    <div className="flex gap-2 overflow-x-auto pb-1">
      {DAYS.map(([k, l]) => (
        <button key={k} type="button" onClick={() => set(k)}
          className={`shrink-0 rounded-full px-4 py-2 text-[.88rem] font-semibold transition ${val === k ? 'bg-teal-ink text-white' : 'bg-white text-ink-2 hover:text-ink'}`}>{l}</button>
      ))}
    </div>
  )

  return (
    <>
      <section className="bg-teal-ink pb-8 pt-28 text-white md:pb-16 md:pt-40">
        <div className="container-x max-w-[880px]">
          <p className="font-sans text-[.76rem] font-bold uppercase tracking-[.16em] text-yellow">Games for Good 2026</p>
          <h1 className="display mt-3 text-[2.2rem] leading-[1.04] sm:text-[3.4rem]">Find your photos</h1>
          <p className="mt-3 max-w-xl text-[1rem] leading-[1.55] text-white/85 sm:text-[1.08rem]">
            Take a selfie and we&rsquo;ll pull out every photo you&rsquo;re in from Rally for Health and Run for Education.
          </p>
          {total != null && <p className="mt-3 text-[.9rem] text-white/70">{total.toLocaleString('en-IN')} photos so far</p>}
        </div>
      </section>

      <section className="min-h-[60vh] bg-paper2 py-7 md:py-14">
        <div className="container-x max-w-[880px]">
          <div role="tablist" className="grid grid-cols-2 gap-1 rounded-full bg-white p-1 shadow-soft">
            {[['find', 'Find me'], ['all', 'All photos']].map(([k, l]) => (
              <button key={k} role="tab" aria-selected={tab === k} onClick={() => switchTab(k)}
                className={`rounded-full px-3 py-3 font-sans text-[.95rem] font-semibold transition ${tab === k ? 'bg-teal-ink text-white' : 'text-ink-2 hover:text-ink'}`}>{l}</button>
            ))}
          </div>

          {tab === 'find' && (
            <div className="mt-6">
              <div className="rounded-[8px] border border-sand bg-white p-5 shadow-soft md:p-8">
                <div className="flex items-center gap-4 sm:gap-5">
                  {preview
                    ? <img src={preview} alt="Your selfie" className="h-20 w-20 shrink-0 rounded-full object-cover sm:h-24 sm:w-24" />
                    : <span className="grid h-20 w-20 shrink-0 place-items-center rounded-full bg-paper2 text-teal-deep sm:h-24 sm:w-24">
                        <svg viewBox="0 0 24 24" className="h-9 w-9" fill="none" stroke="currentColor" strokeWidth="1.8"><circle cx="12" cy="9" r="4" /><path d="M4.5 20c1.4-3.6 4.2-5.5 7.5-5.5s6.1 1.9 7.5 5.5" /></svg>
                      </span>}
                  <div className="min-w-0 flex-1">
                    <p className="font-display text-[1.15rem] font-bold leading-tight text-ink sm:text-[1.25rem]">A clear selfie works best</p>
                    <p className="mt-1 text-[.92rem] leading-[1.5] text-ink-2">Face the camera in good light, no sunglasses or cap.</p>
                  </div>
                </div>
                <div className="mt-5 grid gap-2 sm:flex">
                  <button type="button" className="btn-primary justify-center" disabled={status === 'working'} onClick={() => cam.current?.click()}>Take a selfie</button>
                  <button type="button" className="btn-outline justify-center" disabled={status === 'working'} onClick={() => pick.current?.click()}>Choose a photo</button>
                </div>
                <input ref={cam} type="file" accept="image/*" capture="user" className="hidden" onChange={(e) => { run(e.target.files?.[0]); e.target.value = '' }} />
                <input ref={pick} type="file" accept="image/*" className="hidden" onChange={(e) => { run(e.target.files?.[0]); e.target.value = '' }} />
                <p className="mt-5 border-t border-sand pt-4 text-[.84rem] leading-[1.55] text-muted">
                  Your selfie stays on your phone. It is turned into a face print right here, only that print is used to search, and nothing is saved.
                </p>
              </div>

              <div ref={results} aria-live="polite" className="scroll-mt-24">
                {status === 'working' && (
                  <div className="mt-7 flex items-center gap-3 text-[.98rem] text-ink-2">
                    <span className="h-6 w-6 shrink-0 animate-spin rounded-full border-[3px] border-beigedeep border-t-orange" />{note}
                  </div>
                )}
                {status === 'noface' && <p className="mt-7 text-[.98rem] font-semibold text-clay-deep">We couldn&rsquo;t see a face in that picture. Try again, closer and facing the camera.</p>}
                {status === 'error' && <p className="mt-7 text-[.98rem] font-semibold text-clay-deep">Something went wrong. Check your connection and try again.</p>}
                {status === 'done' && (
                  <div className="mt-7">
                    {found.length ? (
                      <>
                        <p className="font-display text-[1.35rem] font-bold leading-tight text-ink">We found you in {found.length} photo{found.length === 1 ? '' : 's'}</p>
                        <p className="mt-1 text-[.92rem] text-muted">Tap a photo to open and download it.</p>
                        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                          {chips(day, setDay)}
                          {shown.length > 1 && (pack.state === 'ready'
                            ? <button type="button" className="btn-primary w-full justify-center sm:w-auto" onClick={saveAll}>Save {pack.files.length} photos to your phone</button>
                            : <button type="button" className="btn-dark w-full justify-center sm:w-auto" disabled={pack.state === 'busy'} onClick={downloadAll}>
                                {pack.state === 'busy' ? `Getting photos ${pack.done} of ${shown.length}` : `Download all ${shown.length}`}
                              </button>)}
                        </div>
                        <Grid photos={shown} onOpen={setOpen} />
                        <p className="mt-6 text-[.9rem] text-muted">Missing some? Try a second selfie, or look through All photos.</p>
                      </>
                    ) : (
                      <p className="text-[.98rem] text-ink-2">No photos found yet. New photos are added through the day, so check back later, or look through All photos.</p>
                    )}
                  </div>
                )}
              </div>
              <PhotoViewer photos={shown} at={open} setAt={setOpen} />
            </div>
          )}

          {tab === 'all' && (
            <div className="mt-6">
              <div className="flex items-center justify-between gap-3">
                {chips(browse.day, (d) => loadBrowse(d))}
                {browse.total > 0 && <span className="shrink-0 text-[.88rem] text-muted">{browse.total.toLocaleString('en-IN')} photos</span>}
              </div>
              <Grid photos={browse.photos} onOpen={setOpen} />
              <div ref={more} className="h-px" />
              {browse.busy && (
                <div className="mt-6 flex items-center gap-3 text-[.95rem] text-muted">
                  <span className="h-5 w-5 animate-spin rounded-full border-[3px] border-beigedeep border-t-orange" />Loading photos
                </div>
              )}
              {!browse.busy && hasMore && <button type="button" className="btn-outline mt-6 w-full justify-center sm:w-auto" onClick={loadMore}>Show more</button>}
              {!browse.busy && !browse.total && <p className="mt-6 text-[.95rem] text-muted">Photos will appear here after the event.</p>}
              <PhotoViewer photos={browse.photos} at={open} setAt={setOpen} total={browse.total} onNearEnd={loadMore} />
            </div>
          )}

          <p className="mt-10 text-[.86rem] leading-[1.55] text-muted">
            Want a photo of you taken down? <a className="font-semibold text-teal-deep underline" href={`https://wa.me/${GFG_WA}?text=${encodeURIComponent('Please remove a Games for Good photo of me')}`} target="_blank" rel="noreferrer">Message us on WhatsApp</a> and we&rsquo;ll remove it.
          </p>
        </div>
      </section>
    </>
  )
}
