/* Rojgar Melava, 29 September 2026: what happened. ramsukrut.com/rojgarmelava
   Words and numbers: src/content/events.js. Built from the same pieces as About, Work and Impact. */
import { useEffect } from 'react'
import { useLang } from '../i18n.jsx'
import { events } from '../content/events.js'
import Reveal from '../components/Reveal.jsx'
import PageHero from '../components/PageHero.jsx'
import SectionHead from '../components/SectionHead.jsx'
import Counter from '../components/Counter.jsx'
import WorkBlock from '../components/WorkBlock.jsx'
import IconCards from '../components/IconCards.jsx'
import EventMedia from '../components/EventMedia.jsx'
import EventCta from '../components/EventCta.jsx'
import { MoreActivities } from '../components/ActivityCard.jsx'

export default function RojgarMelava() {
  const { lang } = useLang()
  const e = events[lang].melava
  useEffect(() => { const p = document.title; document.title = e.docTitle; return () => { document.title = p } }, [e.docTitle])
  return (
    <div className="event-font">
      <PageHero title={e.h1} sub={e.lead} img="/img/events/rm-stage.webp" imgM="/img/events/rm-stage-m.webp" />

      {/* Numbers */}
      <section className="bg-grad-dark py-16 md:py-24">
        <div className="container-x">
          <SectionHead light eyebrow={e.numEyebrow} title={e.numTitle} />
          <div className="grid grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-4">
            {e.nums.map(([n, suf, l], i) => (
              <Reveal key={l} delay={i * 0.1} className="h-full">
                <div className={`h-full rounded-[20px] px-3 py-8 text-center transition-transform duration-300 hover:-translate-y-1.5 sm:px-6 sm:py-10 ${i === 3 ? 'bg-gradient-to-br from-yellow-soft to-yellow text-ink' : 'bg-white/[.06] text-paper ring-1 ring-white/10'}`}>
                  <Counter value={n} suffix={suf} className={`block font-display text-[2.3rem] font-extrabold leading-none tabular-nums sm:text-[3.2rem] ${i === 3 ? '' : 'text-orange-soft'}`} />
                  <p className="mt-3 text-[.98rem] font-medium leading-snug sm:text-[1.05rem]">{l}</p>
                </div>
              </Reveal>
            ))}
          </div>
          <Reveal delay={.25}><p className="mt-10 text-center text-[1.02rem] text-paper/90">{e.numNote}</p></Reveal>
        </div>
      </section>

      {/* Story */}
      <WorkBlock data={e.story} />

      {/* Interview desks */}
      <section className="section-tint py-16 md:py-24">
        <div className="container-x">
          <SectionHead eyebrow={e.deskEyebrow} title={e.deskTitle} sub={e.deskSub} />
          <div className="grid grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-4">
            {e.desks.map((d, i) => (
              <Reveal key={d.img} delay={(i % 4) * 0.08} className="h-full">
                <article className="group h-full overflow-hidden rounded-[18px] bg-white/70 ring-1 ring-teal-ink/10 transition-all duration-300 hover:-translate-y-1.5 hover:shadow-lift">
                  <div className="aspect-[5/4] overflow-hidden bg-beige">
                    <img src={d.img} alt={e.deskAlt + d.name} loading="lazy" decoding="async" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.06]" />
                  </div>
                  <h3 className="p-4 font-display text-[1rem] font-bold leading-snug sm:p-5 sm:text-[1.1rem]">{d.name}</h3>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Team */}
      <section className="py-16 md:py-24">
        <div className="container-x">
          <SectionHead eyebrow={e.teamEyebrow} title={e.teamTitle} />
          <Reveal>
            <div className="group overflow-hidden rounded-[22px] shadow-lift">
              <img src="/img/events/rm-team.webp" alt={e.teamAlt} loading="lazy" decoding="async" className="aspect-[4/3] w-full object-cover object-[50%_35%] transition-transform duration-1000 group-hover:scale-[1.03] md:aspect-[2/1]" />
            </div>
          </Reveal>
          <div className="mt-6"><IconCards items={e.teamCards} className="md:grid-cols-3" /></div>
        </div>
      </section>

      <EventMedia eyebrow={e.mediaEyebrow} title={e.mediaTitle} posts={e.posts} videos={e.videos} news={e.news} />
      <MoreActivities except="rojgar-2026" />
      <EventCta e={e} />
    </div>
  )
}
