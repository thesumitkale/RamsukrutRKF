import { useLang } from '../i18n.jsx'
import { events } from '../content/events.js'
import { Wa } from './Icons.jsx'

/* Closing band on both event pages: two WhatsApp messages and a share link. */
export default function EventCta({ e }) {
  const { lang } = useLang()
  return (
    <section className="bg-orange-deep py-20 text-white md:py-28">
      <div className="container-x">
        <h2 className="display max-w-[15ch] text-[2.5rem] sm:text-[3.6rem] md:text-[4.6rem]">{e.ctaTitle}</h2>
        <p className="mt-6 max-w-xl text-[1.15rem] leading-relaxed">{e.ctaSub}</p>
        <div className="mt-9 flex flex-wrap gap-3">
          <a href={e.cta1Href} target="_blank" rel="noopener noreferrer" className="btn bg-white text-[#231505] hover:bg-[#231505] hover:text-white"><Wa size={18} /> {e.cta1}</a>
          <a href={e.cta2Href} target="_blank" rel="noopener noreferrer" className="btn border-2 border-white/70 text-white hover:bg-white hover:text-[#231505]">{e.cta2}</a>
        </div>
        <a href={e.share} target="_blank" rel="noopener noreferrer" className="mt-10 inline-flex min-h-[44px] items-center gap-2 text-[1rem] font-semibold underline underline-offset-4">{events[lang].ui.shareWa}</a>
      </div>
    </section>
  )
}
