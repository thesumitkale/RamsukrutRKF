import { useState } from 'react'
import { motion } from 'framer-motion'
import { useLang } from '../i18n.jsx'
import { events, SOCIAL } from '../content/events.js'
import PressGrid from './PressGrid.jsx'
import Reveal from './Reveal.jsx'
import SectionHead from './SectionHead.jsx'
import { Insta, Yt } from './SocialLinks.jsx'
import { Play } from './Icons.jsx'

/* Instagram post card. Opens the real post; nothing from Instagram loads on our page. */
export function PostCard({ p, label }) {
  return (
    <a href={p.href} target="_blank" rel="noopener noreferrer" aria-label={`${p.title}. ${label}`} className="group block transition-transform duration-300 hover:-translate-y-1.5">
      <span className="relative block aspect-[9/14] overflow-hidden rounded-[16px] bg-sand transition-shadow duration-300 group-hover:shadow-lift">
        <img src={p.img} alt="" loading="lazy" decoding="async" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.06]" />
        <span className="absolute right-3 top-3 grid h-9 w-9 place-items-center rounded-full bg-white text-ink"><Insta size={18} /></span>
      </span>
      <span className="mt-3 block font-display text-[1rem] font-semibold leading-snug text-ink group-hover:text-orange-deep">{p.title}</span>
    </a>
  )
}

/* YouTube video. The player loads only after a tap, so the page stays light. */
export function VideoCard({ v, label, wide = v.wide }) {
  const [on, setOn] = useState(false)
  return (
    <figure>
      <div className={`relative overflow-hidden rounded-[16px] bg-teal-ink ${wide ? 'aspect-video' : 'aspect-[9/14]'}`}>
        {on ? (
          <iframe className="h-full w-full" src={`https://www.youtube-nocookie.com/embed/${v.id}?autoplay=1&playsinline=1&rel=0`} title={v.title}
            allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture" allowFullScreen referrerPolicy="strict-origin-when-cross-origin" />
        ) : (
          <button type="button" onClick={() => setOn(true)} aria-label={`${label}: ${v.title}`} className="group block h-full w-full">
            <img src={v.img} alt="" loading="lazy" decoding="async" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.06]" />
            <span className="absolute left-1/2 top-1/2 grid h-14 w-14 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-white text-orange-deep shadow-lg transition-transform group-hover:scale-110"><Play size={24} /></span>
          </button>
        )}
      </div>
      <figcaption className="mt-3 font-display text-[1rem] font-semibold leading-snug text-ink">{v.title}</figcaption>
    </figure>
  )
}

/* One row of cards: swipe on phones, an even grid on desktop. Cards arrive one after another. */
const Row = ({ children }) => (
  <div className="event-row" style={{ '--n': children.length }}>
    {children.map((c, i) => <Reveal key={c.key} delay={Math.min(i, 5) * 0.07}>{c}</Reveal>)}
  </div>
)

/* Posts, videos and news for one event, behind three tabs. */
export default function EventMedia({ eyebrow, title, posts, videos, news }) {
  const { lang } = useLang()
  const ui = events[lang].ui
  const tabs = [['posts', ui.posts], ['videos', ui.videos], ...(news ? [['news', ui.news]] : [])]
  const [tab, setTab] = useState('posts')
  return (
    <section className="py-16 md:py-24">
      <div className="container-x">
        <SectionHead eyebrow={eyebrow} title={title} />
        <div role="tablist" aria-label={eyebrow} className="mx-auto -mt-4 flex w-fit gap-1 rounded-full bg-paper2 p-1.5">
          {tabs.map(([k, l]) => (
            <button key={k} role="tab" id={`tab-${k}`} aria-controls="event-media" aria-selected={tab === k} onClick={() => setTab(k)}
              className={`relative min-h-[44px] rounded-full px-5 text-[.98rem] font-semibold transition-colors duration-300 sm:px-7 ${tab === k ? 'text-white' : 'text-ink hover:text-orange-deep'}`}>
              {tab === k && <motion.span layoutId="event-tab" transition={{ type: 'spring', stiffness: 420, damping: 36 }} className="absolute inset-0 rounded-full bg-teal-ink" />}
              <span className="relative">{l}</span>
            </button>
          ))}
        </div>
        <div key={tab} id="event-media" role="tabpanel" aria-labelledby={`tab-${tab}`} className="mt-10 md:mt-12">
          {tab === 'posts' && <Row>{posts.map((p) => <PostCard key={p.id} p={p} label={ui.openPost} />)}</Row>}
          {tab === 'videos' && (videos[0].wide
            ? <div className="grid items-end gap-6 lg:grid-cols-[1.35fr_1.65fr]"><Reveal><VideoCard v={videos[0]} label={ui.play} /></Reveal><Row>{videos.slice(1).map((v) => <VideoCard key={v.id} v={v} label={ui.play} />)}</Row></div>
            : <Row>{videos.map((v) => <VideoCard key={v.id} v={v} label={ui.play} />)}</Row>)}
          {tab === 'news' && <PressGrid items={news} label={ui.readNews} />}
        </div>
        <Reveal className="mt-12 flex flex-wrap justify-center gap-3">
          <a href={SOCIAL.instagram} target="_blank" rel="noopener noreferrer" className="btn-primary"><Insta size={18} /> {ui.follow}</a>
          <a href={SOCIAL.youtube} target="_blank" rel="noopener noreferrer" className="btn-outline"><Yt size={20} /> {ui.youtube}</a>
        </Reveal>
      </div>
    </section>
  )
}
