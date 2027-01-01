import { Link, useLocation, useOutlet } from 'react-router'
import { AnimatePresence, MotionConfig, motion } from 'motion/react'
import CosmicBackground from './CosmicBackground'
import Button from './Button'
import { getToken, setToken } from '../services/api'
import { page } from '../animations/variants'

export default function Layout() {
  const { pathname } = useLocation()
  const outlet = useOutlet()
  return (
    <MotionConfig reducedMotion="user">
      <CosmicBackground />
      <header className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-4 px-6 py-6">
        <Link to="/" className="font-display text-2xl">DearTomorrow</Link>
        <nav className="flex flex-wrap items-center gap-5 text-sm text-muted">
          <Link to="/#how" className="hover:text-ink"
            onClick={() => document.getElementById('how')?.scrollIntoView()}>How it works</Link>
          <Link to="/dashboard" className="hover:text-ink">Archive</Link>
          {getToken()
            ? <button type="button" className="hover:text-ink" onClick={() => { setToken(null); location.assign('/') }}>Sign out</button>
            : <>
                <Link to="/account?mode=signin" className="hover:text-ink">Sign in</Link>
                <Button to="/account" variant="secondary" className="!py-2">Create account</Button>
              </>}
        </nav>
      </header>
      <AnimatePresence mode="wait" onExitComplete={() => window.scrollTo({ top: 0, behavior: 'instant' })}>
        <motion.main key={pathname} variants={page} initial="hidden" animate="show" exit="exit"
          className="mx-auto max-w-5xl px-6 pb-24">
          {outlet}
        </motion.main>
      </AnimatePresence>
    </MotionConfig>
  )
}
