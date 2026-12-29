import { useLang } from '../i18n.jsx'
import { events, SOCIAL } from '../content/events.js'
import Reveal from './Reveal.jsx'
import PressGrid from './PressGrid.jsx'
import { PostCard } from './EventMedia.jsx'
import { Insta, Yt } from './SocialLinks.jsx'
import { Arrow } from './Icons.jsx'
import GfgMark from './GfgMark.jsx'
import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'

/* Two full-screen panels directly under the homepage hero, one strong photo each.
   On large screens the second slides over the first; on phones they follow each other. */
function Photo({ name, alt, pos, posLg, side }) {
  return (
    <div className={`home-photo fade-${side}`}>
      <motion.img src={`/img/events/${name}.webp`} alt={alt} loading="lazy" style={{ '--pos': pos, '--pos-lg': posLg || pos }} className="home-img h-full w-full object-cover"
        initial={{ scale: 1.08 }} whileInView={{ scale: 1 }} viewport={{ once: true, amount: .15 }} transition={{ duration: 1.5, ease: [0.22, 1, 0.36, 1] }} />
    </div>
  )
}

export default function EventPanels() {
  const { lang } = useLang()
  const { melava: m, gfg: g } = events[lang].home
  return (
    <div className="event-panels event-font">
      <section className="event-panel home-split home-split-r bg-[linear-gradient(115deg,#FC7F26_0%,#F7660F_48%,#DE5106_100%)] text-ink">
        <Photo name="rm-home" alt={m.alt} pos="88% 20%" side="right" />
        <div className="home-copy">
          <p className="text-[1.05rem] font-semibold">{m.meta}</p>
          <h2>
            <span className="event-num mt-2 block font-extrabold text-white">{m.num}</span>
            <span className="event-sub mt-6 block max-w-[17ch] font-bold">{m.title}</span>
          </h2>
          <p className="mt-5 max-w-[44ch] text-[1.08rem] font-medium leading-relaxed">{m.body}</p>
          <a href="/rojgarmelava" className="btn mt-8 bg-ink text-white hover:bg-white hover:text-ink">{m.btn} <Arrow size={18} /></a>
        </div>
      </section>

      <section className="event-panel home-split home-split-l bg-[linear-gradient(115deg,#07211F_0%,#0B3A38_55%,#125B56_100%)] text-white">
        <Photo name="gg-home" alt={g.alt} pos="50% 0%" posLg="62% 0%" side="left" />
        <div className="home-copy">
          <p><GfgMark light className="text-[2.1rem] sm:text-[2.5rem]" /></p>
          <h2 className="wall-title mt-3 font-extrabold">{g.title.map((t) => <span key={t} className="block">{t}</span>)}</h2>
          <p className="mt-6 max-w-[44ch] text-[1.08rem] font-medium leading-relaxed">{g.body}</p>
          <a href="/gamesforgood" className="btn mt-8 bg-orange text-ink hover:bg-white">{g.btn} <Arrow size={18} /></a>
        </div>
      </section>
    </div>
  )
}

/* Homepage: newspapers, then the latest posts and one video. */
export function HomeFeed() {
  const { lang } = useLang()
  const e = events[lang]
  const feed = [e.gfg.posts[0], e.melava.posts[1], e.gfg.posts[1], e.melava.posts[0], e.gfg.posts[4], e.melava.posts[2]]
  return (
    <div className="event-font">
      <section className="bg-white py-20 md:py-28">
        <div className="container-x">
          <Reveal className="mb-10 flex flex-wrap items-end justify-between gap-5">
            <h2 className="display text-[2.1rem] text-ink sm:text-[2.8rem] md:text-[3.4rem]">{e.ui.newsTitle}</h2>
            <Link to="/media" className="link-arrow !text-[1rem] text-orange-deep">{e.ui.newsAll} <Arrow size={16} /></Link>
          </Reveal>
          <PressGrid items={e.melava.news.slice(0, 3)} label={e.ui.readNews} />
        </div>
      </section>
      <section className="section-tint py-20 md:py-28">
        <div className="container-x">
          <Reveal className="mb-10 flex flex-wrap items-end justify-between gap-6">
            <div>
              <h2 className="display text-[2.1rem] text-ink sm:text-[2.8rem] md:text-[3.4rem]">{e.ui.feedTitle}</h2>
              <p className="mt-4 text-[1.08rem] text-ink-2">{e.ui.feedSub}</p>
            </div>
            <div className="flex flex-wrap gap-3">
              <a href={SOCIAL.instagram} target="_blank" rel="noopener noreferrer" className="btn-primary"><Insta size={18} /> {e.ui.follow}</a>
              <a href={SOCIAL.youtube} target="_blank" rel="noopener noreferrer" className="btn-outline"><Yt size={20} /> {e.ui.youtube}</a>
            </div>
          </Reveal>
          <div className="event-row" style={{ '--n': 6 }}>{feed.map((p) => <PostCard key={p.id} p={p} label={e.ui.openPost} />)}</div>
        </div>
      </section>
    </div>
  )
}
