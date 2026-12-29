/* Games for Good 2026: what happened. ramsukrut.com/gamesforgood
   Words, results and photos: src/content/events.js
   The registration page this replaces is in git history (before 28 Dec 2026). */
import { useCallback, useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { useLang } from '../i18n.jsx'
import { events, MATCHES } from '../content/events.js'
import Reveal from '../components/Reveal.jsx'
import EventMedia from '../components/EventMedia.jsx'
import EventCta from '../components/EventCta.jsx'
import { Arrow } from '../components/Icons.jsx'

const H = 'display text-[2.3rem] sm:text-[3.2rem] md:text-[4rem]'

function Gallery({ e, ui }) {
  const [f, setF] = useState('')
  const [open, setOpen] = useState(-1)
  const list = e.shots.filter((s) => !f || s.s === f)
  const step = useCallback((d) => setOpen((i) => (i + d + list.length) % list.length), [list.length])
  useEffect(() => {
    if (open < 0) return
    const k = (ev) => { if (ev.key === 'Escape') setOpen(-1); if (ev.key === 'ArrowRight') step(1); if (ev.key === 'ArrowLeft') step(-1) }
    window.addEventListener('keydown', k); document.body.style.overflow = 'hidden'
    return () => { window.removeEventListener('keydown', k); document.body.style.overflow = '' }
  }, [open, step])
  const ctl = 'grid h-12 w-12 place-items-center rounded-full bg-white text-[#231505] transition-colors hover:bg-orange hover:text-white'
  return (
    <section className="bg-white py-20 md:py-28">
      <div className="container-x">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <h2 className={`${H} text-[#231505]`}>{e.galTitle}</h2>
          <div className="flex gap-2">
            {e.filters.map(([k, l]) => (
              <button key={k} aria-pressed={f === k} onClick={() => setF(k)}
                className={`min-h-[44px] rounded-full px-5 text-[.98rem] font-semibold transition-colors ${f === k ? 'bg-[#231505] text-white' : 'bg-paper2 text-ink hover:bg-sand'}`}>{l}</button>
            ))}
          </div>
        </div>
        <div className="mt-10 grid grid-cols-2 gap-2 md:grid-cols-4 md:gap-3">
          {list.map((s, i) => (
            <button key={s.img} onClick={() => setOpen(i)} aria-label={s.alt} className={`group overflow-hidden rounded-[6px] bg-sand ${i === 0 && f !== 'b' ? 'col-span-2 row-span-2' : ''}`}>
              <img src={s.img} alt="" loading="lazy" decoding="async" className={`h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.04] ${i === 0 && f !== 'b' ? '' : 'aspect-[4/3]'}`} />
            </button>
          ))}
        </div>
        <a href="/gfgphotos" className="link-arrow mt-8 min-h-[44px] !text-[1.05rem] text-orange-deep">{e.selfie} <Arrow size={18} /></a>
      </div>
      {open >= 0 && (
        <div role="dialog" aria-modal="true" aria-label={list[open].alt} onClick={() => setOpen(-1)} className="fixed inset-0 z-[200] flex flex-col items-center justify-center gap-5 bg-[#160c03]/95 p-4">
          <img src={list[open].img} alt={list[open].alt} onClick={(ev) => ev.stopPropagation()} className="max-h-[78vh] max-w-full rounded-[6px] object-contain" />
          <div className="flex items-center gap-3" onClick={(ev) => ev.stopPropagation()}>
            <button autoFocus className={ctl} onClick={() => step(-1)} aria-label={ui.prev}><Arrow size={20} style={{ transform: 'rotate(180deg)' }} /></button>
            <button className="min-h-[48px] rounded-full bg-white px-6 font-semibold text-[#231505] hover:bg-orange hover:text-white" onClick={() => setOpen(-1)}>{ui.close}</button>
            <button className={ctl} onClick={() => step(1)} aria-label={ui.next}><Arrow size={20} /></button>
          </div>
        </div>
      )}
    </section>
  )
}

export default function GamesForGood() {
  const { lang } = useLang()
  const { gfg: e, ui } = events[lang]
  useEffect(() => { const p = document.title; document.title = e.docTitle; return () => { document.title = p } }, [e.docTitle])
  return (
    <div className="event-font">
      <section className="gfg-hero bg-[#231505] text-white">
        <picture className="gfg-hero-pic">
          <source media="(max-width: 767px)" srcSet="/img/events/gg-hero-m.webp" />
          <img src="/img/events/gg-hero.webp" alt={e.heroAlt} fetchpriority="high" className="h-full w-full object-cover" />
        </picture>
        <div className="gfg-hero-copy">
          <motion.h1 initial={{ y: 24 }} animate={{ y: 0 }} transition={{ duration: .8, ease: [0.22, 1, 0.36, 1] }}
            className="gfg-hero-title font-extrabold"><span className="block">Games for</span> <span className="block">Good 2026</span></motion.h1>
          <p className="mt-6 max-w-[30ch] text-[1.2rem] leading-relaxed text-white/90 md:text-[1.35rem]">{e.lead}</p>
        </div>
      </section>

      <section className="bg-[#231505] pb-20 pt-10 text-white md:pb-32 md:pt-16">
        <div className="container-x">
          <Reveal>
            <h2 className={H}>{e.champTitle}</h2>
            <p className="mt-5 max-w-2xl text-[1.15rem] leading-relaxed text-white/90">{e.champSub}</p>
          </Reveal>
          <ul className="mt-12 grid gap-x-5 gap-y-10 lg:grid-cols-2">
            {e.champs.map((c, i) => (
              <li key={c.sport} className={i === 0 ? 'lg:col-span-2' : ''}>
                <img src={c.img} alt={`${c.name}, ${c.sport}`} loading="lazy" decoding="async" className={`w-full rounded-[8px] object-cover ${i === 0 ? 'aspect-[4/3] object-[50%_60%] md:aspect-[2/1]' : 'aspect-[4/3] object-top'}`} />
                <div className="mt-4 flex flex-wrap items-baseline justify-between gap-x-6">
                  <p className={`font-display font-bold leading-tight ${i === 0 ? 'text-[2rem] sm:text-[2.8rem]' : 'text-[1.8rem] sm:text-[2.1rem]'}`}>{c.name}</p>
                  <p className="text-[1.05rem] text-orange-soft">{c.sport}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="bg-[#0B4A45] text-white">
        <div className="grid lg:grid-cols-2">
          <img src="/img/events/gg-b-huddle.webp" alt={e.bAlt} loading="lazy" decoding="async" className="aspect-[4/3] h-full w-full object-cover object-[45%_50%] lg:aspect-auto lg:min-h-[760px]" />
          <div className="px-5 py-16 sm:px-8 md:py-24 lg:pl-16 lg:pr-[max(2rem,calc((100vw-1220px)/2+2rem))]">
            <h2 className={H}>{e.bTitle}</h2>
            <p className="mt-3 text-[1.1rem] font-semibold text-yellow">{e.bMeta}</p>
            <p className="mt-5 max-w-xl text-[1.1rem] leading-relaxed text-white/90">{e.bBody}</p>
            {e.podium.map(([title, rows]) => (
              <div key={title} className="mt-10">
                <h3 className="font-display text-[1.35rem] font-bold">{title}</h3>
                <ol className="mt-3 border-t border-white/30">
                  {rows.map(([n, org], i) => (
                    <li key={n} className="flex items-baseline gap-4 border-b border-white/30 py-3.5">
                      <span className={`w-12 shrink-0 text-[1rem] font-bold ${i === 0 ? 'text-yellow' : 'text-white/85'}`}>{e.place[i]}</span>
                      <span className={`grow font-display leading-snug ${i === 0 ? 'text-[1.3rem] font-bold' : 'text-[1.1rem] font-medium'}`}>{n}</span>
                      <span className="text-right text-[.98rem] text-white/85">{org}</span>
                    </li>
                  ))}
                </ol>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-paper">
        <div className="grid lg:grid-cols-2">
          <img src="/img/events/gg-bat.webp" alt={e.cAlt} loading="lazy" decoding="async" className="aspect-[4/3] h-full w-full object-cover object-[60%_50%] lg:order-2 lg:aspect-auto lg:min-h-[760px]" />
          <div className="px-5 py-16 sm:px-8 md:py-24 lg:pl-[max(2rem,calc((100vw-1220px)/2+2rem))] lg:pr-16">
            <h2 className={`${H} text-[#231505]`}>{e.cTitle}</h2>
            <p className="mt-3 text-[1.1rem] font-semibold text-orange-deep">{e.cMeta}</p>
            <p className="mt-5 max-w-xl text-[1.1rem] leading-relaxed text-ink-2">{e.cBody}</p>
            <h3 className="mt-10 font-display text-[1.35rem] font-bold text-ink">{e.final}</h3>
            <div className="mt-3 border-t border-ink/25">
              {e.finalTeams.map(([n, s], i) => (
                <div key={n} className="flex items-baseline justify-between gap-4 border-b border-ink/25 py-3">
                  <span className={`font-display text-[1.25rem] sm:text-[1.5rem] ${i === 0 ? 'font-bold text-ink' : 'font-medium text-ink-2'}`}>{n}</span>
                  <span className={`font-display text-[2rem] font-extrabold tabular-nums tracking-tight sm:text-[2.7rem] ${i === 0 ? 'text-orange-deep' : 'text-ink-2'}`}>{s}</span>
                </div>
              ))}
            </div>
            <p className="mt-3 text-[1.02rem] text-ink-2">{e.finalNote}</p>
            <dl className="mt-10 grid grid-cols-4 gap-3">
              {e.figs.map(([n, l]) => (
                <div key={l} className="flex flex-col-reverse"><dt className="mt-1 text-[1rem] text-ink-2">{l}</dt><dd className="font-display text-[2rem] font-extrabold leading-none tracking-tight text-ink sm:text-[3rem]">{n}</dd></div>
              ))}
            </dl>
            <details className="mt-10 border-t border-ink/25 pt-4">
              <summary className="min-h-[44px] cursor-pointer py-2 font-display text-[1.1rem] font-semibold text-ink">{e.allResults}</summary>
              <ul className="mt-2 divide-y divide-ink/15" lang="en">
                {MATCHES.map(([st, a, as, b, bs, w], i) => (
                  <li key={i} className="py-3 text-[1rem]">
                    <span className="text-[.92rem] text-ink-2">{e.stage[st]}</span>
                    <span className={`mt-0.5 flex justify-between ${w === 0 ? 'font-bold text-ink' : 'text-ink-2'}`}><span>{a}</span><span className="tabular-nums">{as}</span></span>
                    <span className={`flex justify-between ${w === 1 ? 'font-bold text-ink' : 'text-ink-2'}`}><span>{b}</span><span className="tabular-nums">{bs}</span></span>
                  </li>
                ))}
              </ul>
            </details>
            <a href="/gfgcricket/live/" className="link-arrow mt-6 min-h-[44px] !text-[1.05rem] text-orange-deep">{e.scorecard} <Arrow size={18} /></a>
          </div>
        </div>
      </section>

      <section className="bg-orange-deep py-24 text-white md:py-36">
        <div className="container-x">
          <Reveal>
            <h2 className="display max-w-[17ch] text-[2.7rem] sm:text-[4.2rem] lg:text-[5.6rem]">{e.whyTitle}</h2>
            <p className="mt-7 max-w-2xl text-[1.2rem] leading-relaxed md:text-[1.4rem]">{e.whyBody}</p>
          </Reveal>
        </div>
      </section>

      <Gallery e={e} ui={ui} />

      <section className="bg-paper2 py-20 md:py-24">
        <div className="container-x">
          <h2 className="display text-[2rem] text-[#231505] sm:text-[2.6rem]">{e.partnersTitle}</h2>
          <ul className="mt-8 grid grid-cols-2 gap-x-6 gap-y-5 md:grid-cols-3">
            {e.partners.map((p) => <li key={p} lang="en" className="font-display text-[1.5rem] font-bold text-[#231505] sm:text-[2.2rem]">{p}</li>)}
          </ul>
        </div>
      </section>

      <EventMedia title={e.mediaTitle} posts={e.posts} videos={e.videos} />
      <EventCta e={e} />
    </div>
  )
}
