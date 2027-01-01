import { useEffect, useRef } from 'react'

function Starfield() {
  const ref = useRef(null)
  useEffect(() => {
    const canvas = ref.current, ctx = canvas.getContext('2d')
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches
    const low = innerWidth < 640 || (navigator.hardwareConcurrency || 8) <= 4
    const stars = Array.from({ length: low ? 90 : 240 }, (_, i) => ({
      x: Math.random(), y: Math.random(), z: 0.2 + (i % 3) * 0.4, p: Math.random() * 6,
    }))
    let w, h, frame, last = 0
    const draw = (t) => {
      ctx.clearRect(0, 0, w, h)
      for (const s of stars) {
        const x = (s.x * w + t * 0.004 * s.z) % w
        const y = ((s.y * h - scrollY * s.z * 0.12) % h + h) % h
        ctx.globalAlpha = 0.35 + 0.35 * Math.sin(t / 1400 + s.p)
        ctx.fillStyle = s.p > 5 ? '#C5A46D' : '#F2EBDD'
        ctx.beginPath(); ctx.arc(x, y, s.z * 1.2, 0, 7); ctx.fill()
      }
    }
    const loop = (t) => {
      frame = requestAnimationFrame(loop)
      if (t - last > 32) { last = t; draw(t) } // about 30fps
    }
    const resize = () => {
      const dpr = Math.min(devicePixelRatio, 1.5)
      w = innerWidth; h = innerHeight
      canvas.width = w * dpr; canvas.height = h * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      draw(last)
    }
    const visibility = () => {
      cancelAnimationFrame(frame)
      if (!document.hidden && !still) frame = requestAnimationFrame(loop)
    }
    resize(); visibility()
    addEventListener('resize', resize)
    document.addEventListener('visibilitychange', visibility)
    return () => { cancelAnimationFrame(frame); removeEventListener('resize', resize); document.removeEventListener('visibilitychange', visibility) }
  }, [])
  return <canvas ref={ref} className="absolute inset-0 size-full" />
}

export default function CosmicBackground() {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <div className="nebula" />
      <Starfield />
      <div className="moon right-[6%] top-[12%] size-24" />
      <div className="moon left-[4%] top-[45%] size-8" />
      <div className="horizon" />
      <div className="grain" />
    </div>
  )
}
