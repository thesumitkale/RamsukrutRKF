import Reveal from './Reveal.jsx'
import { Ico } from './iconMap.jsx'
import { LOOKS } from './cardLooks.js'

/* The site's coloured icon cards (same look as Impact and About). */
export default function IconCards({ items, className = 'sm:grid-cols-2 lg:grid-cols-3' }) {
  return (
    <div className={`grid gap-6 ${className}`}>
      {items.map((a, i) => {
        const c = LOOKS[i % LOOKS.length]
        return (
          <Reveal key={a.title} delay={i * 0.08} className="h-full">
            <article className={`group relative flex h-full flex-col overflow-hidden rounded-[20px] p-7 transition-all duration-300 hover:-translate-y-1.5 hover:shadow-lift ${c.bg} ${c.txt}`}>
              <span className="pointer-events-none absolute -bottom-7 -right-5 opacity-[.13] transition-transform duration-500 group-hover:rotate-6 group-hover:scale-110"><Ico name={a.icon} size={150} /></span>
              <span className={`ico-tile relative grid h-14 w-14 place-items-center rounded-2xl p-3.5 ${c.tile}`}><Ico name={a.icon} size={24} /></span>
              <h3 className={`relative mt-5 font-display text-[1.25rem] font-bold leading-snug ${c.txt}`}>{a.title}</h3>
              <p className={`relative mt-2.5 text-[1rem] leading-relaxed ${c.sub}`}>{a.text}</p>
            </article>
          </Reveal>
        )
      })}
    </div>
  )
}
