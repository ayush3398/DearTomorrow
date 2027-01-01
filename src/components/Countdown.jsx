import useNow from '../hooks/useNow'

export default function Countdown({ to }) {
  const s = Math.max(0, Math.floor((Date.parse(to) - useNow()) / 1000))
  const parts = { Days: Math.floor(s / 86400), Hours: Math.floor(s / 3600) % 24, Minutes: Math.floor(s / 60) % 60, Seconds: s % 60 }
  if (!s) return <p className="text-gold">The moment has arrived. Refresh to open it.</p>
  return (
    <div role="timer" className="flex justify-center gap-6">
      {Object.entries(parts).map(([label, n]) => (
        <p key={label} className="text-center text-xs text-muted"><span className="block font-mono text-3xl text-ink">{String(n).padStart(2, '0')}</span>{label}</p>
      ))}
    </div>
  )
}
