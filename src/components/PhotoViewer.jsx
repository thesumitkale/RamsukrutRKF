/* Full-screen photo viewer for the Games for Good photo finder.
   It is drawn straight onto the page body (a portal), above the menu bar and the WhatsApp
   button, because the page itself sits inside an animated wrapper that would otherwise
   trap a "fixed" layer and push the Close and Download buttons off screen.
   Close: the X, Esc, the phone's back button, or a swipe down. Move: arrows or a swipe. */
import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { GFG_PHOTO_BASE } from '../content/gfg.js'

const url = (p) => GFG_PHOTO_BASE + p

export const isIOS = typeof navigator !== 'undefined'
  && (/iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1))

export const photoName = (p) => `games-for-good-${p.id.slice(0, 8)}.jpg`

export function canShareFiles() {
  try { return !!navigator.canShare && navigator.canShare({ files: [new File(['x'], 'a.jpg', { type: 'image/jpeg' })] }) } catch { return false }
}

/* One download per photo: the same file is shown on screen and saved or shared. */
const blobs = new Map()
export function photoBlob(p) {
  if (!blobs.has(p.id)) {
    const job = fetch(url(p.path)).then((r) => { if (!r.ok) throw new Error('fetch_' + r.status); return r.blob() })
    job.catch(() => blobs.delete(p.id))
    blobs.set(p.id, job)
    if (blobs.size > 30) blobs.delete(blobs.keys().next().value)
  }
  return blobs.get(p.id)
}
export const photoFile = async (p) => new File([await photoBlob(p)], photoName(p), { type: 'image/jpeg' })

export function saveBlob(blob, name) {
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob); a.download = name
  document.body.appendChild(a); a.click(); a.remove()
  setTimeout(() => URL.revokeObjectURL(a.href), 5000)
}

/* iPhone: the share sheet is the only way to put a photo into Photos ("Save Image").
   Everywhere else: a normal download. */
export async function savePhoto(p) {
  const file = await photoFile(p)
  if (isIOS && canShareFiles()) {
    try { await navigator.share({ files: [file] }); return 'shared' } catch (e) { if (e?.name === 'AbortError') return 'cancelled' }
  }
  saveBlob(file, file.name)
  return 'saved'
}

const Icon = ({ d, className = 'h-5 w-5' }) => (
  <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>
)

function Stage({ photos, at, setAt, total, onNearEnd }) {
  const p = photos[at]
  const [src, setSrc] = useState('')
  const [note, setNote] = useState('')
  const [busy, setBusy] = useState(false)
  const [drag, setDrag] = useState({ x: 0, y: 0 })
  const touch = useRef(null)
  const share = typeof navigator !== 'undefined' && !!navigator.share && !isIOS
  const count = total || photos.length

  const go = (d) => { const n = at + d; if (n >= 0 && n < photos.length) setAt(n) }
  const close = () => { if (window.history.state?.gfgViewer) window.history.back(); else setAt(null) }

  // Lock the page behind, listen for keys and the back button.
  useEffect(() => {
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.history.pushState({ ...(window.history.state || {}), gfgViewer: true }, '')
    const pop = () => setAt(null)
    window.addEventListener('popstate', pop)
    return () => { document.body.style.overflow = prev; window.removeEventListener('popstate', pop) }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const key = (e) => {
      if (e.key === 'Escape') close()
      if (e.key === 'ArrowRight') go(1)
      if (e.key === 'ArrowLeft') go(-1)
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  }) // eslint-disable-line react-hooks/exhaustive-deps

  // Load this photo, warm up the next one.
  useEffect(() => {
    let dead = false, made = ''
    setSrc(''); setNote(''); setDrag({ x: 0, y: 0 })
    photoBlob(p).then((b) => { if (!dead) { made = URL.createObjectURL(b); setSrc(made) } }).catch(() => { if (!dead) setSrc(url(p.path)) })
    if (photos[at + 1]) photoBlob(photos[at + 1]).catch(() => {})
    if (at >= photos.length - 4) onNearEnd?.()
    return () => { dead = true; if (made) setTimeout(() => URL.revokeObjectURL(made), 500) }
  }, [p.id]) // eslint-disable-line react-hooks/exhaustive-deps

  const download = async () => {
    setBusy(true); setNote('')
    try {
      const how = await savePhoto(p)
      if (how === 'saved') setNote('Saved to your downloads')
    } catch { setNote('Could not download. Check your connection.') }
    setBusy(false)
  }
  const shareIt = async () => {
    try {
      const file = await photoFile(p)
      if (canShareFiles()) await navigator.share({ files: [file] })
      else await navigator.share({ url: url(p.path), title: 'Games for Good' })
    } catch { /* closed the share sheet */ }
  }

  const onTouchStart = (e) => { touch.current = e.touches.length === 1 ? { x: e.touches[0].clientX, y: e.touches[0].clientY } : null }
  const onTouchMove = (e) => {
    if (!touch.current || e.touches.length !== 1) return
    setDrag({ x: e.touches[0].clientX - touch.current.x, y: Math.max(0, e.touches[0].clientY - touch.current.y) })
  }
  const onTouchEnd = () => {
    if (!touch.current) return
    const { x, y } = drag
    touch.current = null; setDrag({ x: 0, y: 0 })
    if (y > 110 && y > Math.abs(x)) close()
    else if (Math.abs(x) > 55 && Math.abs(x) > y) go(x < 0 ? 1 : -1)
  }

  const moving = drag.x || drag.y
  const arrow = 'absolute top-1/2 z-10 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full bg-black/45 text-white backdrop-blur transition hover:bg-black/70 disabled:opacity-0 sm:h-12 sm:w-12'

  return (
    <div role="dialog" aria-modal="true" aria-label="Photo" className="fixed inset-0 z-[200] flex flex-col bg-[#0B0F0E] text-white"
      style={{ height: '100dvh', overscrollBehavior: 'contain' }}>
      <div className="flex shrink-0 items-center justify-between px-4 pb-2" style={{ paddingTop: 'max(12px, env(safe-area-inset-top))' }}>
        <span className="font-sans text-[.92rem] font-semibold tabular-nums text-white/80">{at + 1} of {count}</span>
        <button type="button" onClick={close} aria-label="Close photo"
          className="flex h-11 items-center gap-2 rounded-full bg-white/10 pl-4 pr-3 font-sans text-[.92rem] font-semibold transition hover:bg-white/20">
          Close <Icon d="M6 6l12 12M18 6L6 18" />
        </button>
      </div>

      <div className="relative min-h-0 flex-1 select-none" onTouchStart={onTouchStart} onTouchMove={onTouchMove} onTouchEnd={onTouchEnd} onTouchCancel={onTouchEnd}>
        <img src={url(p.thumb)} alt="" aria-hidden="true" draggable="false"
          className={`absolute inset-0 h-full w-full object-contain blur-[6px] transition-opacity duration-300 ${src ? 'opacity-0' : 'opacity-70'}`} />
        {src && (
          <img src={src} alt="Games for Good photo" draggable="false"
            className="absolute inset-0 h-full w-full object-contain"
            style={{ transform: moving ? `translate(${drag.x}px, ${drag.y}px)` : 'none', opacity: moving ? Math.max(0.35, 1 - drag.y / 400) : 1, transition: moving ? 'none' : 'transform .2s ease, opacity .2s ease' }} />
        )}
        {!src && <span className="absolute left-1/2 top-1/2 h-9 w-9 -translate-x-1/2 -translate-y-1/2 animate-spin rounded-full border-[3px] border-white/25 border-t-white" />}
        <button type="button" aria-label="Previous photo" disabled={at === 0} onClick={() => go(-1)} className={arrow + ' left-2 sm:left-4'}><Icon d="M15 5l-7 7 7 7" /></button>
        <button type="button" aria-label="Next photo" disabled={at >= photos.length - 1} onClick={() => go(1)} className={arrow + ' right-2 sm:right-4'}><Icon d="M9 5l7 7-7 7" /></button>
      </div>

      <div className="shrink-0 px-4 pt-3" style={{ paddingBottom: 'max(14px, env(safe-area-inset-bottom))' }}>
        <div className="mx-auto flex max-w-md gap-2">
          <button type="button" onClick={download} disabled={busy}
            className="flex h-12 flex-1 items-center justify-center gap-2 rounded-full bg-orange font-sans text-[1rem] font-semibold text-white transition hover:bg-orange-deep disabled:opacity-70">
            <Icon d="M12 4v11m0 0l-4.5-4.5M12 15l4.5-4.5M5 20h14" />{busy ? 'Getting photo' : 'Download'}
          </button>
          {share && (
            <button type="button" onClick={shareIt}
              className="flex h-12 items-center justify-center gap-2 rounded-full border border-white/30 px-5 font-sans text-[1rem] font-semibold transition hover:bg-white/10">
              <Icon d="M12 15V4m0 0L8 8m4-4l4 4M5 13v5a2 2 0 002 2h10a2 2 0 002-2v-5" />Share
            </button>
          )}
        </div>
        <p className="mt-2 h-5 text-center font-sans text-[.82rem] text-white/60" aria-live="polite">
          {note || (isIOS ? 'Tap Download, then Save Image' : '')}
        </p>
      </div>
    </div>
  )
}

export default function PhotoViewer({ photos, at, setAt, total, onNearEnd }) {
  if (at == null || !photos[at]) return null
  return createPortal(<Stage photos={photos} at={at} setAt={setAt} total={total} onNearEnd={onNearEnd} />, document.body)
}
