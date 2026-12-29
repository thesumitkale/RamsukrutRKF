import { useLang } from '../i18n.jsx'
import { events } from '../content/events.js'
import Reveal from './Reveal.jsx'
import { Wa } from './Icons.jsx'

/* Closing band on both event pages. Same look as CtaBanner, but the buttons open WhatsApp. */
export default function EventCta({ e }) {
  const { lang } = useLang()
  return (
    <section className="bg-clay text-paper">
      <div className="container-x py-20 md:py-28">
        <Reveal className="mx-auto max-w-3xl text-center">
          <h2 className="display text-[2.2rem] leading-[1.08] sm:text-[3rem] md:text-[3.4rem]">{e.ctaTitle}</h2>
          <p className="mx-auto mt-6 max-w-2xl text-[1.08rem] font-medium leading-relaxed text-white">{e.ctaSub}</p>
          <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
            <a href={e.cta1Href} target="_blank" rel="noopener noreferrer" className="btn bg-paper text-clay-deep hover:-translate-y-0.5 hover:bg-ink hover:text-paper"><Wa size={18} /> {e.cta1}</a>
            <a href={e.cta2Href} target="_blank" rel="noopener noreferrer" className="btn-ghost">{e.cta2}</a>
          </div>
          <a href={e.share} target="_blank" rel="noopener noreferrer" className="mt-8 inline-flex min-h-[44px] items-center text-[1rem] font-semibold underline underline-offset-4 hover:no-underline">{events[lang].ui.shareWa}</a>
        </Reveal>
      </div>
    </section>
  )
}
