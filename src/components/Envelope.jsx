import { motion } from 'motion/react'

export default function Envelope() {
  return (
    <motion.div whileHover={{ scale: 1.04, rotate: 2 }} className="relative mx-auto w-full max-w-sm"
      animate={{ y: [0, -10, 0] }} transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}>
      <div className="absolute -inset-16 bg-[radial-gradient(closest-side,rgb(197_164_109/.22),transparent)]" />
      <svg aria-hidden viewBox="0 0 320 220" className="relative w-full -rotate-3 drop-shadow-2xl">
        <rect x="1" y="1" width="318" height="218" rx="3" fill="#191D28" stroke="#C5A46D" strokeOpacity=".5" />
        <path d="M1 219 130 108M319 219 190 108" stroke="#292D38" fill="none" />
        <path d="M1 1 160 134 319 1" fill="#11141D" stroke="#C5A46D" strokeOpacity=".5" />
        <circle cx="160" cy="134" r="22" fill="#C5A46D" />
        <text x="160" y="142" textAnchor="middle" fontSize="24" fill="#090B12" fontFamily="Cormorant Garamond, serif">DT</text>
      </svg>
      {[[8, 10], [90, 4], [96, 70], [2, 80], [55, 104]].map(([x, y], i) => (
        <motion.span key={i} className="absolute size-1 rounded-full bg-gold" style={{ left: `${x}%`, top: `${y}%` }}
          animate={{ y: [0, -18, 0], opacity: [0.1, 0.8, 0.1] }} transition={{ duration: 7 + i, repeat: Infinity, delay: i }} />
      ))}
    </motion.div>
  )
}
