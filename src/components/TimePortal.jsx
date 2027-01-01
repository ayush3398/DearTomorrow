import { Link } from 'react-router'
import { formatDate, today } from '../data/store'

const tone = (l) => (l.status === 'draft' ? 'draft' : l.locked ? 'locked' : 'open')
const rings = [['locked', 47, '110s'], ['open', 39, '80s'], ['draft', 31, '95s']]

function CelestialBody({ letter: l, x, y }) {
  return (
    <Link to={`/letter/${l.id}`} className="marker" style={{ left: `${x}%`, top: `${y}%` }} aria-label={l.title}>
      <span className={`planet ${tone(l)}`} />
      <span className="tip">
        <b className="block break-words font-display text-lg font-medium">{l.title}</b>
        <span className="font-mono text-[11px] text-muted">{formatDate(l.deliverOn)}<br />{{ locked: 'Locked', open: 'Delivered', draft: 'Draft' }[tone(l)]}</span>
      </span>
    </Link>
  )
}

export default function TimePortal({ letters, onCore }) {
  return (
    <div className="portal">
      <div aria-hidden className="vista"><div className="walkway" /></div>
      <div aria-hidden className="hull" />
      <div aria-hidden className="lights" />
      <svg aria-hidden viewBox="0 0 200 200" className="plasma">
        <filter id="arc" x="-20%" y="-20%" width="140%" height="140%">
          <feTurbulence baseFrequency=".07" numOctaves="3" />
          <feDisplacementMap in="SourceGraphic" scale="22" />
        </filter>
        <circle cx="100" cy="100" r="86" fill="none" stroke="#657DAD" strokeWidth="9" filter="url(#arc)" />
        <circle cx="100" cy="100" r="89" fill="none" stroke="#F2EBDD" strokeWidth="1.5" filter="url(#arc)" />
      </svg>
      <div aria-hidden className="gate" />
      {rings.map(([kind, r, speed], n) => {
        const bodies = letters.filter((l) => tone(l) === kind).slice(0, 8)
        return (
          <div key={kind} className="orbit" style={{ inset: `${50 - r}%`, '--speed': speed }}>
            <svg aria-hidden viewBox="0 0 100 100" className="absolute inset-0 overflow-visible">
              <circle cx="50" cy="50" r="50" fill="none" stroke={n ? '#C5A46D' : '#657DAD'} strokeWidth="1" strokeLinecap="round" strokeDasharray=".1 13" />
            </svg>
            {bodies.map((l, i) => {
              const a = (i / bodies.length) * 2 * Math.PI + n * 2
              return <CelestialBody key={l.id} letter={l} x={50 + 50 * Math.cos(a)} y={50 + 50 * Math.sin(a)} />
            })}
          </div>
        )
      })}
      <button type="button" onClick={onCore} className="core">
        <span className="font-mono text-xs">{formatDate(today())}</span>
        <span className="font-display text-xl text-gold">{letters.length ? 'Open timeline' : 'Your orbit is empty'}</span>
      </button>
    </div>
  )
}
