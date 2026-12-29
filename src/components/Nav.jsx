import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { useLang } from '../i18n.jsx'
import { events } from '../content/events.js'
import SocialLinks from './SocialLinks.jsx'
import { Phone, Mail, MapPin } from './Icons.jsx'

export default function Nav() {
  const { t, lang, toggle } = useLang()
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)
  const { pathname } = useLocation()

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 24)
    on(); window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [])
  useEffect(() => { setOpen(false) }, [pathname])
  useEffect(() => { document.body.style.overflow = open ? 'hidden' : '' }, [open])

  /* The Games for Good page opens on a light background, so its menu starts dark on light. */
  const onLight = pathname === '/games-for-good' || (pathname === '/' && typeof window !== 'undefined' && window.location.pathname.replace(/\/+$/, '') === '/gamesforgood')
  const glass = !scrolled && !open && !onLight

  const links = [
    ['/', t.nav.home], ['/about', t.nav.about], ['/work', t.nav.work],
    ['/impact', t.nav.impact], ['/media', t.nav.media], ['/involved', t.nav.involved],
    ['/rojgar-melava', events[lang].ui.nav], ['/games-for-good', 'Games for Good'],
  ]
  /* The two event pages open their real addresses (ramsukrut.com/gamesforgood), so a link copied
     from the address bar shows the Games for Good preview card. On short-link pages
     (/gamesforgood, /gfgteams), the other items do a full load back to the main site. */
  const path = typeof window !== 'undefined' ? window.location.pathname.replace(/\/+$/, '') : ''
  const onShort = path !== ''
  const EVENT = { '/games-for-good': '/gamesforgood', '/rojgar-melava': '/rojgarmelava' }
  const realHref = (to) => EVENT[to] || (onShort ? '/#' + to : null)
  const isOn = (to) => EVENT[to]
    ? (path === EVENT[to] && pathname === '/') || pathname.startsWith(to)
    : !onShort && pathname === to
  const langLabel = lang === 'en' ? 'मराठी' : 'EN'

  return (
    <header className="event-font fixed inset-x-0 top-0 z-[100]">
      <div className={`transition-all duration-300 ${scrolled ? 'bg-paper/95 shadow-soft backdrop-blur-md' : glass ? 'bg-transparent' : 'bg-paper'}`}>
        <div className="container-x flex items-center justify-between" style={{ height: scrolled ? 68 : 80 }}>
          <a href={onShort ? '/' : '#/'} className="shrink-0" aria-label="Ramsukrut Kalyan Foundation, Home">
            <img src={glass ? '/img/logo-light.png' : '/img/logo.png'} alt="Ramsukrut Kalyan Foundation"
              className={`w-auto transition-all duration-300 ${scrolled ? 'h-11' : 'h-12 md:h-[52px]'}`} />
          </a>

          <nav className="hidden items-center gap-5 xl:flex 2xl:gap-6">
            {links.map(([to, label]) => {
              const cls = (isActive) => `navlink ${glass ? 'text-white' : 'text-ink'} ${isActive ? (glass ? 'active' : 'active !text-orange') : glass ? 'hover:!text-yellow' : 'hover:!text-orange'}`
              return realHref(to)
                ? <a key={to} href={realHref(to)} className={cls(isOn(to))}>{label}</a>
                : <NavLink key={to} to={to} end={to === '/'} className={({ isActive }) => cls(isActive)}>{label}</NavLink>
            })}
            <span className={`h-4 w-px ${glass ? 'bg-white/30' : 'bg-sand'}`} />
            <button onClick={toggle} className={`font-sans text-[.82rem] font-semibold uppercase tracking-wider transition-colors ${glass ? 'text-white hover:text-yellow' : 'text-ink hover:text-orange'}`}
              aria-label={lang === 'en' ? 'Marathi version' : 'English version'}>
              {langLabel}
            </button>
            <Link to="/contact" className={glass ? 'liquid-glass btn text-white !py-2.5 !px-6 !text-[.85rem] hover:bg-white/10' : 'btn-primary !py-2.5 !px-6 !text-[.85rem]'}>{t.nav.cta}</Link>
          </nav>

          <button onClick={() => setOpen(!open)} aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open}
            className="relative z-[110] flex h-11 w-11 flex-col items-center justify-center gap-[6px] xl:hidden">
            {[0, 1, 2].map((i) => (
              <span key={i} className={`block h-[2.5px] w-6 rounded transition-all duration-300 ${glass && !open ? 'bg-white' : 'bg-ink'}
                ${open && i === 0 ? 'translate-y-[8.5px] rotate-45' : ''} ${open && i === 1 ? 'opacity-0' : ''} ${open && i === 2 ? '-translate-y-[8.5px] -rotate-45' : ''}`} />
            ))}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {open && (
          <motion.nav initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: .25 }}
            className="fixed inset-0 z-[105] flex flex-col items-center justify-center gap-0 overflow-y-auto bg-paper py-20 xl:hidden">
            {links.map(([to, label], i) => (
              <motion.div key={to} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .05 * i }}>
                {realHref(to)
                  ? <a href={realHref(to)} className={`font-display text-[1.4rem] font-semibold px-6 py-1.5 sm:text-[1.7rem] ${isOn(to) ? 'text-orange' : 'text-ink'}`}>{label}</a>
                  : <NavLink to={to} end={to === '/'}
                      className={({ isActive }) => `font-display text-[1.4rem] font-semibold px-6 py-1.5 sm:text-[1.7rem] ${isActive ? 'text-orange' : 'text-ink'}`}>
                      {label}
                    </NavLink>}
              </motion.div>
            ))}
            <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .34 }} className="mt-6 flex flex-col items-center gap-4">
              <button onClick={toggle} className="font-sans text-[1rem] font-semibold uppercase tracking-wider text-ink-2">
                {lang === 'en' ? 'मराठीत वाचा' : 'Read in English'}
              </button>
              <Link to="/contact" className="btn-primary">{t.nav.cta}</Link>
              <SocialLinks className="mt-2" />
            </motion.div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  )
}
