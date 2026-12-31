import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react'

// Deterministic star positions: no re-shuffle on re-render
const dots = (n, seed, size) =>
  Array.from({ length: n }, (_, i) => {
    const x = (i * 137.5 + seed) % 100
    const y = (i * i * 29.3 + seed * 7) % 100
    return `radial-gradient(${size}px ${size}px at ${x}% ${y}%, #F2EBDD, transparent)`
  }).join(',')

const far = dots(45, 11, 1)
const near = dots(14, 53, 1.6)

export default function Atmosphere() {
  const reduce = useReducedMotion()
  const { scrollY } = useScroll()
  const y = useTransform(scrollY, [0, 1200], [0, reduce ? 0 : -70])
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <div className="glow" />
      <div className="stars" style={{ backgroundImage: far }} />
      <motion.div className="absolute inset-x-0 top-0 h-[120%]" style={{ y }}>
      <div className="stars" style={{ backgroundImage: near, animationDelay: '-4s' }} />
      </motion.div>
      <div className="horizon" />
      <div className="grain" />
    </div>
  )
}
