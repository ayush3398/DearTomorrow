import { useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { Link } from 'react-router'
import { formatDate, today } from '../data/store'

export default function TimePortal({ letters }) {
  const [picked, setPicked] = useState(null)
  const orbiting = letters.filter((l) => l.status !== 'draft')
    .sort((a, b) => b.locked - a.locked || Date.parse(a.scheduledAt) - Date.parse(b.scheduledAt)).slice(0, 12)
  return (
    <div>
      <div className="portal relative mx-auto aspect-square w-full max-w-md">
        <div className="sphere" />
        {[false, true].map((locked) => {
          const ring = orbiting.filter((l) => l.locked === locked)
          const radius = locked ? 46 : 31
          return (
            <div key={String(locked)} className="orbit" style={{ inset: `${50 - radius}%`, '--speed': locked ? '90s' : '60s' }}>
              {ring.map((l, i) => {
                const a = (i / ring.length) * 2 * Math.PI
                return (
                  <button key={l.id} type="button" onClick={() => setPicked(l)} aria-label={l.title}
                    className="marker" style={{ left: `${50 + 50 * Math.cos(a)}%`, top: `${50 + 50 * Math.sin(a)}%` }}>
                    <span className={`size-3 rounded-full ${locked ? 'bg-future shadow-[0_0_16px_4px_#657DAD]' : 'bg-gold shadow-[0_0_16px_4px_#C5A46D]'}`} />
                  </button>
                )
              })}
            </div>
          )
        })}
        <p className="pointer-events-none absolute inset-0 grid place-content-center text-center font-mono text-xs">Today<br />{formatDate(today())}</p>
      </div>
      <AnimatePresence mode="wait">
        <motion.div key={picked?.id ?? 'none'} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="mt-4 min-h-20 text-center">
          {picked
            ? <Link to={`/letter/${picked.id}`} className="block"><span className="block break-words font-display text-2xl">{picked.title}</span><span className="font-mono text-xs text-muted">{formatDate(picked.deliverOn)} {picked.deliveryTime}</span></Link>
            : <p className="text-sm text-muted">{orbiting.length ? 'Select a light to reveal its letter.' : 'Schedule a letter to set it in orbit.'}</p>}
        </motion.div>
      </AnimatePresence>
    </div>
  )
}
