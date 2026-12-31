import { lazy as reactLazy, Suspense } from 'react'
import { HashRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom'
import { AnimatePresence, MotionConfig, motion } from 'framer-motion'
import { LangProvider } from './i18n.jsx'
import Nav from './components/Nav.jsx'
import Footer from './components/Footer.jsx'
import WaFloat from './components/WaFloat.jsx'
import ScrollTop from './components/ScrollTop.jsx'
import ScrollProgress from './components/ScrollProgress.jsx'
import Home from './pages/Home.jsx'

/* After an update, a tab that was already open asks for page files that no longer exist,
   and the page would stay blank. Reload once to pick up the new version. */
const lazy = (load) => reactLazy(() => load().catch((err) => {
  let last = 0
  try { last = Number(sessionStorage.getItem('rkf-reload')) || 0 } catch { /* storage blocked */ }
  if (Date.now() - last < 15000) throw err
  try { sessionStorage.setItem('rkf-reload', String(Date.now())) } catch { throw err }
  window.location.reload()
  return new Promise(() => {})
}))

const About = lazy(() => import('./pages/About.jsx'))
const Work = lazy(() => import('./pages/Work.jsx'))
const Impact = lazy(() => import('./pages/Impact.jsx'))
const Media = lazy(() => import('./pages/Media.jsx'))
const Involved = lazy(() => import('./pages/Involved.jsx'))
const Contact = lazy(() => import('./pages/Contact.jsx'))
// Job fair page hidden after the event. Restore the import and route below to bring it back.
// const JobFair = lazy(() => import('./pages/JobFair.jsx'))
const MyOptions = lazy(() => import('./pages/MyOptions.jsx'))
const Desk = lazy(() => import('./pages/Desk.jsx'))
const Feedback = lazy(() => import('./pages/Feedback.jsx'))
const GamesForGood = lazy(() => import('./pages/GamesForGood.jsx'))
const RojgarMelava = lazy(() => import('./pages/RojgarMelava.jsx'))
const Activities = lazy(() => import('./pages/Activities.jsx'))
const GfgDesk = lazy(() => import('./pages/GfgDesk.jsx'))
const TeamSheet = lazy(() => import('./pages/TeamSheet.jsx'))
const GfgPhotos = lazy(() => import('./pages/GfgPhotos.jsx'))
const GfgPhotoDesk = lazy(() => import('./pages/GfgPhotoDesk.jsx'))
const NotFound = lazy(() => import('./pages/NotFound.jsx'))

const Loader = () => (
  <div className="grid min-h-[60vh] place-items-center">
    <span className="h-11 w-11 animate-spin rounded-full border-[3px] border-beigedeep border-t-orange" />
  </div>
)

function AnimatedRoutes() {
  const location = useLocation()
  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.div
        key={location.pathname}
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -12 }}
        transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
      >
        <Suspense fallback={<Loader />}>
          {/* ramsukrut.com/jobfairfeedback serves this same app; with no hash route it opens the feedback form. */}
          {typeof window !== 'undefined' && window.location.pathname.replace(/\/+$/, '') === '/jobfairfeedback' && location.pathname === '/' ? <Feedback /> :
          /* ramsukrut.com/gamesforgood is a short link for posters and LinkedIn. */
          typeof window !== 'undefined' && window.location.pathname.replace(/\/+$/, '') === '/gamesforgood' && location.pathname === '/' ? <GamesForGood /> :
          /* ramsukrut.com/rojgarmelava tells the story of the 2026 job fair. */
          typeof window !== 'undefined' && window.location.pathname.replace(/\/+$/, '') === '/rojgarmelava' && location.pathname === '/' ? <RojgarMelava /> :
          /* ramsukrut.com/activities lists every big event. */
          typeof window !== 'undefined' && window.location.pathname.replace(/\/+$/, '') === '/activities' && location.pathname === '/' ? <Activities /> :
          /* ramsukrut.com/gfgteams is the short link for the team sheet. */
          typeof window !== 'undefined' && window.location.pathname.replace(/\/+$/, '') === '/gfgteams' && location.pathname === '/' ? <TeamSheet /> :
          /* ramsukrut.com/gfgphotos is the short link for the photo finder. */
          typeof window !== 'undefined' && window.location.pathname.replace(/\/+$/, '') === '/gfgphotos' && location.pathname === '/' ? <GfgPhotos /> :
          /* ramsukrut.com/gfgupload lets anyone add event photos, no login. */
          typeof window !== 'undefined' && window.location.pathname.replace(/\/+$/, '') === '/gfgupload' && location.pathname === '/' ? <GfgPhotoDesk guest /> :
          <Routes location={location}>
            <Route path="/" element={<Home />} />
            <Route path="/about" element={<About />} />
            <Route path="/work" element={<Work />} />
            <Route path="/impact" element={<Impact />} />
            <Route path="/media" element={<Media />} />
            <Route path="/involved" element={<Involved />} />
            <Route path="/contact" element={<Contact />} />
            {/* Old registration page: its links now open the 2026 story. */}
            <Route path="/job-fair" element={<Navigate to="/rojgar-melava" replace />} />
            {/* Candidate facing match check. Public, keyed on the mobile they registered with. */}
            <Route path="/my-options" element={<MyOptions />} />
            {/* Anything that does not match a real page lands here instead of a blank screen. */}
            <Route path="/desk" element={<Desk />} />
            <Route path="/feedback" element={<Feedback />} />
            {/* Ramsukrut Games for Good, 5 and 12 December 2026. */}
            <Route path="/games-for-good" element={<GamesForGood />} />
            <Route path="/rojgar-melava" element={<RojgarMelava />} />
            {/* All events in one place. New ones: src/content/activities.js */}
            <Route path="/activities" element={<Activities />} />
            {/* Team sheet: players and cricket captains. */}
            <Route path="/games-for-good/team-sheet" element={<TeamSheet />} />
            {/* Private desk for Games for Good registrations. Passcode checked on the server. */}
            <Route path="/gfg-desk" element={<GfgDesk />} />
            <Route path="/games-for-good/photos" element={<GfgPhotos />} />
            <Route path="/gfg-photo-desk" element={<GfgPhotoDesk />} />
            <Route path="/games-for-good/upload" element={<GfgPhotoDesk guest />} />
            <Route path="*" element={<NotFound />} />
          </Routes>}
        </Suspense>
      </motion.div>
    </AnimatePresence>
  )
}

export default function App() {
  return (
    <LangProvider>
      <MotionConfig reducedMotion="user">
        <HashRouter>
          <ScrollTop />
          <ScrollProgress />
          {/* Lets keyboard and screen reader users jump straight past the menu.
              Invisible until it receives keyboard focus. */}
          <a href="#main" className="skip-link">Skip to content</a>
          <Nav />
          <main id="main"><AnimatedRoutes /></main>
          <Footer />
          <WaFloat />
        </HashRouter>
      </MotionConfig>
    </LangProvider>
  )
}
