/* Every big Ramsukrut event on one page. ramsukrut.com/activities
   The list itself is in src/content/activities.js. */
import { useEffect } from 'react'
import { useLang } from '../i18n.jsx'
import { ACTIVITIES, ACT_TEXT } from '../content/activities.js'
import PageHero from '../components/PageHero.jsx'
import Reveal from '../components/Reveal.jsx'
import ActivityCard from '../components/ActivityCard.jsx'
import CtaBanner from '../components/CtaBanner.jsx'

export default function Activities() {
  const { lang } = useLang()
  const t = ACT_TEXT[lang]
  useEffect(() => { const p = document.title; document.title = t.docTitle; return () => { document.title = p } }, [t.docTitle])
  const years = [...new Set(ACTIVITIES.map((a) => a.year))]
  return (
    <div className="event-font">
      <PageHero title={t.h1} sub={t.lead} img="/img/events/gg-family.webp" imgM="/img/events/gg-family.webp" pos="50% 66%" />
      <section className="py-16 md:py-24">
        <div className="container-x flex flex-col gap-16 md:gap-24">
          {years.map((y) => {
            const list = ACTIVITIES.filter((a) => a.year === y)
            /* Up to three events: large cards. More than that: the newest stays large, the rest sit two in a row. */
            const big = list.length <= 3 ? list : list.slice(0, list.length % 2 ? 1 : 2)
            const rest = list.slice(big.length)
            return (
              <div key={y}>
                <Reveal><h2 className="font-display text-[3.4rem] font-extrabold leading-none tracking-[-.03em] text-teal-ink sm:text-[4.6rem]">{y}</h2></Reveal>
                <div className="mt-6 flex flex-col gap-6 md:mt-8 md:gap-8">
                  {big.map((a, i) => <ActivityCard key={a.id} a={a} wide flip={i % 2 === 0} />)}
                </div>
                {rest.length > 0 && (
                  <div className="mt-6 grid gap-6 md:mt-8 md:grid-cols-2 md:gap-8">
                    {rest.map((a, i) => <ActivityCard key={a.id} a={a} delay={(i % 2) * 0.08} />)}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </section>
      <CtaBanner title={t.ctaTitle} sub={t.ctaSub} primary={t.ctaBtn} primaryTo="/involved" secondary={t.ctaBtn2} secondaryTo="/contact" />
    </div>
  )
}
