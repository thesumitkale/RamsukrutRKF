import { useLang } from '../i18n.jsx'
import Reveal from './Reveal.jsx'
import GfgMark from './GfgMark.jsx'
import { Arrow } from './Icons.jsx'
import { ACTIVITIES, ACT_TEXT } from '../content/activities.js'

const TONE = {
  teal: { bg: 'bg-[linear-gradient(115deg,#07211F_0%,#0B3A38_55%,#125B56_100%)] text-white', btn: 'bg-orange text-ink group-hover:bg-white' },
  orange: { bg: 'bg-[linear-gradient(115deg,#FC7F26_0%,#F7660F_48%,#DE5106_100%)] text-ink', btn: 'bg-ink text-white group-hover:bg-white group-hover:text-ink' },
  yellow: { bg: 'bg-gradient-to-br from-yellow-soft to-yellow text-ink', btn: 'bg-ink text-white group-hover:bg-white group-hover:text-ink' },
}

/* One event. wide = photo beside the words on large screens; otherwise photo on top. The whole card is the link. */
export default function ActivityCard({ a, wide = false, flip = false, delay = 0 }) {
  const { lang } = useLang()
  const c = a[lang]; const tone = TONE[a.tone]
  return (
    <Reveal delay={delay} className="h-full">
      <a href={a.href} className={`act-card group ${wide ? `act-wide ${flip ? 'act-flip' : ''}` : ''} ${tone.bg}`}>
        <div className={`act-pic ${wide ? (flip ? 'fade-left' : 'fade-right') : 'fade-down'}`}>
          <img src={a.img} alt={c.alt} loading="lazy" decoding="async" style={{ objectPosition: a.pos }} className="h-full w-full object-cover transition-transform duration-1000 group-hover:scale-[1.04]" />
        </div>
        <div className="act-copy">
          <p className="text-[1rem] font-semibold">{c.date}, {c.place}</p>
          <h3 className={`mt-2 font-display font-extrabold leading-[1.05] tracking-[-.025em] ${wide ? 'text-[2.4rem] sm:text-[3rem] xl:text-[3.6rem]' : 'text-[2rem] sm:text-[2.3rem]'}`}>{a.id.startsWith('gfg') ? <GfgMark light className={wide ? 'text-[clamp(2.6rem,13vw,3.4rem)] sm:text-[4.4rem] lg:text-[4rem] xl:text-[5rem]' : 'text-[clamp(2.6rem,13vw,3rem)]'} /> : c.title}</h3>
          <p className="mt-4 max-w-[42ch] text-[1.06rem] font-medium leading-relaxed">{c.line}</p>
          <dl className="mt-7 grid w-fit grid-cols-[auto_auto_auto] gap-x-4 min-[380px]:gap-x-5 sm:gap-x-8 lg:gap-x-6 xl:gap-x-9">
            {c.stats.map(([n, l]) => (
              <div key={l} className="flex flex-col-reverse justify-end">
                <dt className="mt-1 text-[.95rem] font-medium leading-snug">{l}</dt>
                <dd className="font-display text-[1.6rem] font-extrabold leading-none tabular-nums min-[380px]:text-[1.9rem] sm:text-[2.3rem]">{n}</dd>
              </div>
            ))}
          </dl>
          <span className={`btn mt-8 w-fit ${tone.btn}`}>{c.btn} <Arrow size={18} className="transition-transform duration-300 group-hover:translate-x-1" /></span>
        </div>
      </a>
    </Reveal>
  )
}

/* Near the end of an event's own page: the other events, and the way back to all of them. */
export function MoreActivities({ except }) {
  const { lang } = useLang()
  const t = ACT_TEXT[lang]
  const list = ACTIVITIES.filter((a) => a.id !== except).slice(0, 2)
  if (!list.length) return null
  return (
    <section className="section-tint py-16 md:py-24">
      <div className="container-x">
        <Reveal className="mb-8 flex flex-wrap items-center justify-between gap-4 md:mb-10">
          <h2 className="display text-[2rem] sm:text-[2.6rem]">{t.more}</h2>
          <a href="/activities" className="btn-outline">{t.all} <Arrow size={16} /></a>
        </Reveal>
        <div className={`grid gap-6 ${list.length > 1 ? 'md:grid-cols-2' : ''}`}>
          {list.map((a, i) => <ActivityCard key={a.id} a={a} wide={list.length === 1} delay={i * 0.08} />)}
        </div>
      </div>
    </section>
  )
}
