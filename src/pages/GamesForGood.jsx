/* Games for Good 2026: what happened. ramsukrut.com/gamesforgood
   Words, results and photos: src/content/events.js
   The registration page this replaces is in git history (before 28 Dec 2026). */
import { useCallback, useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { useLang } from '../i18n.jsx'
import { events, MATCHES } from '../content/events.js'
import Reveal from '../components/Reveal.jsx'
import SectionHead from '../components/SectionHead.jsx'
import GhostEyebrow from '../components/GhostEyebrow.jsx'
import Counter from '../components/Counter.jsx'
import GfgMark from '../components/GfgMark.jsx'
import { LOOKS } from '../components/cardLooks.js'
import EventMedia from '../components/EventMedia.jsx'
import EventCta from '../components/EventCta.jsx'
import { MoreActivities } from '../components/ActivityCard.jsx'
import { Arrow } from '../components/Icons.jsx'

const EASE = [0.22, 1, 0.36, 1]
const PLACE = ['bg-yellow text-ink', 'bg-teal text-ink', 'bg-orange-soft text-ink']

/* Framed photo with an offset colour plate and a date badge, as on the Work page. */
function Framed({ img, alt, badge, pos, right }) {
  return (
    <div className="relative">
      <span aria-hidden="true" className={`absolute -bottom-4 h-full w-full rounded-[22px] ${right ? '-right-4 bg-orange/15' : '-left-4 bg-teal/20'}`} />
      <div className="relative overflow-hidden rounded-[22px] shadow-lift">
        <img src={img} alt={alt} loading="lazy" decoding="async" style={{ objectPosition: pos }} className="aspect-[4/3] w-full object-cover transition-transform duration-700 hover:scale-[1.04] lg:aspect-[1/1]" />
      </div>
      <span className="absolute -bottom-4 left-6 rounded-full bg-orange-deep px-6 py-2.5 text-[.9rem] font-bold text-white shadow-lift">{badge}</span>
    </div>
  )
}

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
  const ctl = 'grid h-12 w-12 place-items-center rounded-full bg-white text-teal-ink transition-colors hover:bg-orange hover:text-white'
  return (
    <section className="py-16 md:py-24">
      <div className="container-x">
        <SectionHead eyebrow={e.galEyebrow} title={e.galTitle} />
        <div className="mx-auto -mt-4 flex w-fit gap-1 rounded-full bg-paper2 p-1.5">
          {e.filters.map(([k, l]) => (
            <button key={k} aria-pressed={f === k} onClick={() => setF(k)}
              className={`relative min-h-[44px] rounded-full px-4 text-[.98rem] font-semibold transition-colors duration-300 sm:px-7 ${f === k ? 'text-white' : 'text-ink hover:text-orange-deep'}`}>
              {f === k && <motion.span layoutId="gallery-tab" transition={{ type: 'spring', stiffness: 420, damping: 36 }} className="absolute inset-0 rounded-full bg-teal-ink" />}
              <span className="relative">{l}</span>
            </button>
          ))}
        </div>
        <div key={f} className="mt-10 grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">
          {list.map((s, i) => {
            const big = i === 0 && f !== 'b'
            return (
              <Reveal key={s.img} delay={(i % 4) * 0.06} className={big ? 'col-span-2 row-span-2' : ''}>
                <button onClick={() => setOpen(i)} aria-label={s.alt} className="group block h-full w-full overflow-hidden rounded-[14px] bg-sand transition-shadow duration-300 hover:shadow-lift">
                  <img src={s.img} alt="" loading="lazy" decoding="async" className={`h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.06] ${big ? '' : 'aspect-[4/3]'}`} />
                </button>
              </Reveal>
            )
          })}
        </div>
        <Reveal className="mt-10 text-center"><a href="/gfgphotos" className="btn-outline !h-auto text-center">{e.selfie} <Arrow size={16} className="shrink-0" /></a></Reveal>
      </div>
      {open >= 0 && (
        <div role="dialog" aria-modal="true" aria-label={list[open].alt} onClick={() => setOpen(-1)} className="fixed inset-0 z-[200] flex flex-col items-center justify-center gap-5 bg-[#07211F]/95 p-4">
          <img src={list[open].img} alt={list[open].alt} onClick={(ev) => ev.stopPropagation()} className="max-h-[78vh] max-w-full rounded-[6px] object-contain" />
          <div className="flex items-center gap-3" onClick={(ev) => ev.stopPropagation()}>
            <button autoFocus className={ctl} onClick={() => step(-1)} aria-label={ui.prev}><Arrow size={20} style={{ transform: 'rotate(180deg)' }} /></button>
            <button className="min-h-[48px] rounded-full bg-white px-6 font-semibold text-teal-ink hover:bg-orange hover:text-white" onClick={() => setOpen(-1)}>{ui.close}</button>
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
      <section className="gfg-hero relative overflow-hidden text-ink">
        <picture className="gfg-hero-pic fade-left">
          <source media="(max-width: 767px)" srcSet="/img/events/gg-hero-m.webp" />
          <motion.img initial={{ scale: 1.08 }} animate={{ scale: 1 }} transition={{ duration: 2.4, ease: EASE }}
            src="/img/events/gg-hero.webp" alt={e.heroAlt} fetchpriority="high" className="h-full w-full object-cover" />
        </picture>
        <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .9, ease: EASE }} className="gfg-hero-copy">
          <h1><GfgMark className="gfg-hero-title" /></h1>
          <p className="mt-6 max-w-[30ch] text-[1.15rem] font-medium leading-relaxed text-ink-2 md:text-[1.3rem]">{e.lead}</p>
        </motion.div>
      </section>

      {/* Champions */}
      <section className="py-16 md:py-24">
        <div className="container-x">
          <SectionHead eyebrow={e.champEyebrow} title={e.champTitle} sub={e.champSub} />
          <div className="grid gap-6 md:grid-cols-2">
            {e.champs.map((c, i) => (
              <Reveal key={c.sport} delay={i === 2 ? .08 : 0} className={i === 0 ? 'md:col-span-2' : ''}>
                <article className="group h-full overflow-hidden rounded-[22px] bg-white/70 ring-1 ring-teal-ink/10 transition-all duration-300 hover:-translate-y-1.5 hover:shadow-lift">
                  <div className="overflow-hidden bg-beige">
                    <img src={c.img} alt={`${c.name}, ${c.sport}`} loading="lazy" decoding="async" className={`w-full object-cover transition-transform duration-700 group-hover:scale-[1.04] ${i === 0 ? 'aspect-[4/3] object-[50%_60%] md:aspect-[2/1]' : 'aspect-[4/3] object-top'}`} />
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 p-6 sm:p-7">
                    <h3 className={`font-display font-bold leading-tight ${i === 0 ? 'text-[1.7rem] sm:text-[2.2rem]' : 'text-[1.5rem] sm:text-[1.7rem]'}`}>{c.name}</h3>
                    <span className={`rounded-full px-4 py-1.5 text-[.95rem] font-semibold ${PLACE[i]}`}>{c.sport}</span>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Badminton Day */}
      <section className="section-tint overflow-hidden py-16 md:py-24">
        <div className="container-x">
          <div className="grid items-center gap-14 lg:grid-cols-2 lg:gap-20">
            <Reveal x={-36} y={0}><Framed img="/img/events/gg-b-huddle.webp" alt={e.bAlt} badge={e.bMeta} pos="45% 50%" /></Reveal>
            <Reveal x={36} y={0}>
              <GhostEyebrow text={e.bEyebrow} />
              <h2 className="display mt-3 text-[2.2rem] sm:text-[2.8rem] md:text-[3.2rem]">{e.bTitle}</h2>
              <p className="mt-5 text-[1.08rem] font-medium leading-relaxed text-ink-2">{e.bBody}</p>
            </Reveal>
          </div>
          <div className="mt-16 grid gap-6 lg:grid-cols-2">
            {e.podium.map(([title, rows], g) => (
              <Reveal key={title} delay={g * 0.1} className="h-full">
                <div className="h-full rounded-[22px] bg-white/80 p-5 ring-1 ring-teal-ink/10 transition-shadow duration-300 hover:shadow-card sm:p-8">
                  <h3 className="font-display text-[1.4rem] font-bold">{title}</h3>
                  <ol className="mt-5 flex flex-col gap-3">
                    {rows.map(([n, org], i) => (
                      <motion.li key={n} initial={{ opacity: 0, x: -24 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true, amount: .4 }} transition={{ duration: .6, delay: .15 + i * .12, ease: EASE }}
                        className={`flex items-center gap-3 rounded-[16px] p-3 sm:gap-4 sm:p-4 ${i === 0 ? 'bg-gradient-to-br from-teal-ink to-[#072826] text-white' : 'bg-paper'}`}>
                        <span className={`grid h-9 min-w-[54px] shrink-0 place-items-center rounded-full px-3 text-[.92rem] font-bold ${PLACE[i]}`}>{e.place[i]}</span>
                        <span className="min-w-0 grow sm:flex sm:items-center sm:justify-between sm:gap-4">
                          <span className="block font-display text-[1.08rem] font-bold leading-snug sm:text-[1.18rem]">{n}</span>
                          <span className={`block text-[.96rem] ${i === 0 ? 'text-white/90' : 'text-ink-2'}`}>{org}</span>
                        </span>
                      </motion.li>
                    ))}
                  </ol>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Cricket Day */}
      <section className="overflow-hidden py-16 md:py-24">
        <div className="container-x">
          <div className="grid items-center gap-14 lg:grid-cols-2 lg:gap-20">
            <Reveal x={36} y={0} className="lg:order-2"><Framed right img="/img/events/gg-bat.webp" alt={e.cAlt} badge={e.cMeta} pos="60% 50%" /></Reveal>
            <Reveal x={-36} y={0}>
              <GhostEyebrow text={e.cEyebrow} />
              <h2 className="display mt-3 text-[2.2rem] sm:text-[2.8rem] md:text-[3.2rem]">{e.cTitle}</h2>
              <p className="mt-5 text-[1.08rem] font-medium leading-relaxed text-ink-2">{e.cBody}</p>
              <div className="mt-8 rounded-[22px] bg-gradient-to-br from-teal-ink to-[#072826] p-6 text-white shadow-lift sm:p-8">
                <h3 className="font-display text-[1.2rem] font-bold text-yellow">{e.final}</h3>
                {e.finalTeams.map(([n, runs, w], i) => (
                  <div key={n} className="mt-5">
                    <div className="flex items-baseline justify-between gap-4">
                      <span className={`font-display text-[1.15rem] sm:text-[1.35rem] ${i === 0 ? 'font-bold' : 'font-medium text-white/90'}`}>{n}</span>
                      <span className="font-display text-[1.7rem] font-extrabold tabular-nums leading-none sm:text-[2.2rem]"><Counter value={runs} suffix={`/${w}`} /></span>
                    </div>
                    <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-white/10">
                      <motion.div initial={{ scaleX: 0 }} whileInView={{ scaleX: 1 }} viewport={{ once: true }} transition={{ duration: 1.4, delay: .15, ease: EASE }}
                        className={`h-full origin-left rounded-full ${i === 0 ? 'bg-yellow' : 'bg-teal'}`} style={{ width: `${runs / e.finalTeams[0][1] * 100}%` }} />
                    </div>
                  </div>
                ))}
                <p className="mt-6 text-[1.02rem] text-white/95">{e.finalNote}</p>
              </div>
            </Reveal>
          </div>
          <div className="mt-16 grid grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-4">
            {e.figs.map(([n, l], i) => {
              const c = LOOKS[i]
              return (
                <Reveal key={l} delay={i * 0.08} className="h-full">
                  <div className={`h-full rounded-[20px] p-6 text-center transition-all duration-300 hover:-translate-y-1.5 hover:shadow-lift sm:p-8 ${c.bg} ${c.txt}`}>
                    <Counter value={n} className="block font-display text-[2.6rem] font-extrabold leading-none tabular-nums sm:text-[3.6rem]" />
                    <p className="mt-2 text-[1.05rem] font-semibold">{l}</p>
                  </div>
                </Reveal>
              )
            })}
          </div>
          <Reveal className="mt-6">
            <details className="group rounded-[20px] bg-white/70 px-5 ring-1 ring-teal-ink/10 sm:px-8">
              <summary className="flex min-h-[64px] cursor-pointer list-none items-center justify-between gap-4 font-display text-[1.1rem] font-bold [&::-webkit-details-marker]:hidden">
                {e.allResults}
                <span aria-hidden="true" className="grid h-9 w-9 place-items-center rounded-full bg-orange text-white transition-transform duration-300 group-open:rotate-90"><Arrow size={16} /></span>
              </summary>
              <ul className="grid gap-3 pb-6 md:grid-cols-2 lg:grid-cols-3" lang="en">
                {MATCHES.map(([st, a, as, b, bs, w], i) => (
                  <li key={i} className="rounded-[14px] bg-paper p-4 text-[1rem]">
                    <span className="text-[.92rem] font-semibold text-orange-deep">{e.stage[st]}</span>
                    <span className={`mt-1.5 flex justify-between ${w === 0 ? 'font-bold text-ink' : 'text-ink-2'}`}><span>{a}</span><span className="tabular-nums">{as}</span></span>
                    <span className={`mt-0.5 flex justify-between ${w === 1 ? 'font-bold text-ink' : 'text-ink-2'}`}><span>{b}</span><span className="tabular-nums">{bs}</span></span>
                  </li>
                ))}
              </ul>
            </details>
          </Reveal>
          <Reveal className="mt-8 text-center"><a href="/gfgcricket/live/" className="btn-outline">{e.scorecard} <Arrow size={16} /></a></Reveal>
        </div>
      </section>

      {/* Why it mattered */}
      <section className="bg-gradient-to-br from-yellow-soft to-yellow py-16 text-ink md:py-24">
        <div className="container-x grid items-center gap-8 lg:grid-cols-[.8fr_1.2fr] lg:gap-16">
          <Reveal x={-36} y={0}>
            <p className="flex items-baseline gap-4 font-display font-extrabold leading-none lg:block lg:text-center">
              <Counter value={e.whyNum} className="block text-[7rem] tabular-nums tracking-[-.04em] sm:text-[10rem] lg:text-[13rem]" />
              <span className="text-[1.6rem] sm:text-[2.2rem]">{e.whyUnit}</span>
            </p>
          </Reveal>
          <Reveal x={36} y={0}>
            <h2 className="display text-[2.2rem] sm:text-[3rem] md:text-[3.4rem]">{e.whyTitle}</h2>
            <p className="mt-5 max-w-xl text-[1.12rem] font-medium leading-relaxed md:text-[1.2rem]">{e.whyBody}</p>
          </Reveal>
        </div>
      </section>

      <Gallery e={e} ui={ui} />

      {/* Companies */}
      <section className="section-tint py-16 md:py-24">
        <div className="container-x">
          <SectionHead eyebrow={e.partnersEyebrow} title={e.partnersTitle} />
          <div className="grid grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-3">
            {e.partners.map(([name, file, w, r], i) => (
              <Reveal key={name} delay={(i % 3) * 0.08} className="h-full">
                <div className="group grid h-full min-h-[120px] place-items-center rounded-[20px] bg-white px-4 py-6 ring-1 ring-teal-ink/10 transition-all duration-300 hover:-translate-y-1.5 hover:shadow-lift sm:min-h-[170px]">
                  <img src={`/img/logos/${file}.webp`} alt={name} width={w} height={Math.round(w / r)} loading="lazy" decoding="async" style={{ width: `min(82%, ${w}px)` }} className="h-auto transition-transform duration-500 group-hover:scale-[1.05]" />
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <EventMedia eyebrow={e.mediaEyebrow} title={e.mediaTitle} posts={e.posts} videos={e.videos} />
      <MoreActivities except="gfg-2026" />
      <EventCta e={e} />
    </div>
  )
}
