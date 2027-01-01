import { motion } from 'motion/react'

// phase: "idle" floats, "open" lifts the flap, "seal" closes it and stamps the wax
export default function Envelope({ phase = 'idle' }) {
  const open = phase === 'open', seal = phase === 'seal'
  return (
    <motion.div className="capsule relative mx-auto w-full max-w-sm" whileHover={{ scale: 1.04, rotateY: 14, rotateX: -6 }} style={{ transformPerspective: 900 }}
      animate={{ y: [0, -12, 0], rotate: [-2, 2, -2] }} transition={{ duration: 9, repeat: Infinity, ease: 'easeInOut' }}>
      <div aria-hidden className="halo" />
      <svg aria-hidden viewBox="0 0 320 220" className="relative w-full overflow-visible drop-shadow-2xl">
        <defs>
          <linearGradient id="paper" x2="1" y2="1"><stop stopColor="#292D38" /><stop offset=".5" stopColor="#191D28" /><stop offset="1" stopColor="#11141D" /></linearGradient>
        </defs>
        <rect width="320" height="220" rx="4" fill="url(#paper)" stroke="#C5A46D" strokeOpacity=".6" />
        <path d="M0 220 130 108M320 220 190 108" stroke="#C5A46D" strokeOpacity=".25" />
        <motion.path d="M0 0 160 134 320 0Z" fill="url(#paper)" stroke="#C5A46D" strokeOpacity=".6" style={{ originY: 0 }}
          initial={{ scaleY: seal ? -0.8 : 1 }} animate={{ scaleY: open ? -0.8 : 1 }} transition={{ duration: 1.1 }} />
        <motion.g initial={seal ? { scale: 2.5, opacity: 0 } : false} animate={{ scale: open ? 0 : 1, opacity: open ? 0 : 1 }} transition={{ delay: seal ? 1.2 : 0 }}>
          <circle cx="160" cy="134" r="24" fill="#C5A46D" stroke="#F2EBDD" strokeOpacity=".4" strokeWidth="3" />
          <text x="160" y="142" textAnchor="middle" fontSize="24" fill="#090B12" fontFamily="Cormorant Garamond, serif">DT</text>
        </motion.g>
      </svg>
    </motion.div>
  )
}
