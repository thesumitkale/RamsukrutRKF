/* Rojgar Melava, 29 September 2026: what happened. ramsukrut.com/rojgarmelava
   Words and numbers: src/content/events.js */
import { useEffect } from 'react'
import { motion } from 'framer-motion'
import { useLang } from '../i18n.jsx'
import { events } from '../content/events.js'
import Reveal from '../components/Reveal.jsx'
import EventMedia from '../components/EventMedia.jsx'
import EventCta from '../components/EventCta.jsx'

export default function RojgarMelava() {
  const { lang } = useLang()
  const e = events[lang].melava
  useEffect(() => { const p = document.title; document.title = e.docTitle; return () => { document.title = p } }, [e.docTitle])
  return (
    <div className="event-font">
      <section className="relative flex min-h-[100svh] items-end overflow-hidden bg-[#231505] text-white">
        <picture>
          <source media="(max-width: 767px)" srcSet="/img/events/rm-stage-m.webp" />
          <img src="/img/events/rm-stage.webp" alt={e.heroAlt} fetchpriority="high" className="hall-photo absolute inset-x-0 top-0 w-full object-cover" />
        </picture>
        <span aria-hidden="true" className="hall-shade absolute inset-0" />
        <div className="container-x relative pb-14 pt-[50vh] md:pb-20">
          <motion.h1 initial={{ y: 24 }} animate={{ y: 0 }} transition={{ duration: .8, ease: [0.22, 1, 0.36, 1] }}
            className="display max-w-[19ch] text-[2.9rem] !leading-[1.02] sm:text-[4.2rem] lg:text-[5.6rem]">{e.h1}</motion.h1>
          <p className="mt-5 max-w-3xl text-[1.1rem] leading-relaxed text-white/90 md:text-[1.25rem]">{e.lead}</p>
        </div>
      </section>

      <section className="bg-white py-20 md:py-32">
        <div className="container-x">
          <Reveal className="grid gap-6 lg:grid-cols-[1.1fr_.9fr] lg:items-end">
            <h2 className="display max-w-[14ch] text-[2.3rem] text-[#231505] sm:text-[3.2rem] md:text-[4rem]">{e.dayTitle}</h2>
            <p className="max-w-xl text-[1.12rem] leading-relaxed text-ink-2">{e.daySub}</p>
          </Reveal>
          <ol className="mt-14 md:mt-20">
            {e.steps.map(([n, l, w], i) => (
              <li key={l} className="mt-10 first:mt-0">
                <div className="flex flex-wrap items-baseline gap-x-5 gap-y-1">
                  <span className={`font-display font-extrabold leading-none tracking-[-.04em] ${i === 2 ? 'text-[5.4rem] text-orange sm:text-[8rem] lg:text-[10rem]' : 'text-[3.2rem] text-[#231505] sm:text-[4.6rem]'}`}>{n}</span>
                  <span className="text-[1.15rem] font-medium text-ink md:text-[1.4rem]">{l}</span>
                </div>
                <div className="mt-4 h-4 bg-paper2 md:h-5">
                  <motion.div initial={{ scaleX: 0 }} whileInView={{ scaleX: 1 }} viewport={{ once: true, amount: .6 }} transition={{ duration: 1.1, delay: .1, ease: [0.22, 1, 0.36, 1] }}
                    className={`h-full origin-left ${i === 2 ? 'bg-orange' : 'bg-[#231505]'}`} style={{ width: `${w}%` }} />
                </div>
              </li>
            ))}
          </ol>
          <p className="mt-8 text-[1.02rem] text-ink-2">{e.stepsNote}</p>
        </div>
      </section>

      <section className="bg-[#231505] py-20 text-white md:py-32">
        <div className="container-x">
          <Reveal>
            <h2 className="display max-w-[17ch] text-[2.3rem] sm:text-[3.2rem] md:text-[4rem]">{e.deskTitle}</h2>
            <p className="mt-5 text-[1.12rem] text-white/85">{e.deskSub}</p>
          </Reveal>
          <ul className="mt-12 grid grid-cols-2 gap-x-3 gap-y-7 md:gap-x-5 md:gap-y-10 lg:grid-cols-4">
            {e.desks.map((d) => (
              <li key={d.img}>
                <img src={d.img} alt={e.deskAlt + d.name} loading="lazy" decoding="async" className="aspect-[5/4] w-full rounded-[8px] object-cover" />
                <p className="mt-3 font-display text-[1rem] font-semibold leading-snug md:text-[1.12rem]">{d.name}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="bg-paper2">
        <img src="/img/events/rm-team.webp" alt={e.teamAlt} loading="lazy" decoding="async" className="aspect-[4/3] w-full object-cover object-[50%_35%] md:aspect-[21/9]" />
        <div className="container-x grid gap-8 py-16 md:py-24 lg:grid-cols-[1.1fr_.9fr] lg:items-start">
          <Reveal><h2 className="display max-w-[14ch] text-[2.3rem] text-[#231505] sm:text-[3.2rem] md:text-[4rem]">{e.teamTitle}</h2></Reveal>
          <Reveal><p className="max-w-xl text-[1.12rem] leading-relaxed text-ink-2">{e.teamBody}</p></Reveal>
        </div>
      </section>

      <EventMedia title={e.mediaTitle} posts={e.posts} videos={e.videos} news={e.news} />
      <EventCta e={e} />
    </div>
  )
}
