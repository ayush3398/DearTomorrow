import { motion } from 'motion/react'
import { Link } from 'react-router'
import { formatDate } from '../data/store'

export default function UniverseTimeline({ letters }) {
  const dated = letters.filter((l) => l.scheduledAt).map((l) => ({ ...l, at: Date.parse(l.scheduledAt) }))
  const items = [...dated, { id: 'now', at: Date.now() }].sort((a, b) => a.at - b.at)
  return (
    <ol className="border-l border-gold/40">
      {items.map((l) => (
        <motion.li key={l.id} initial={{ opacity: 0, x: -20 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} className="relative py-3 pl-6">
          <span className={`absolute -left-[5px] top-5 size-2.5 rounded-full ${l.id === 'now' ? 'bg-ink' : l.locked ? 'bg-future' : 'bg-gold'}`} />
          {l.id === 'now'
            ? <p className="font-mono text-xs text-ink">Now</p>
            : <Link to={`/letter/${l.id}`} className="block hover:text-gold">
                <span className="break-words font-display text-2xl">{l.title}</span>
                <span className="block font-mono text-xs text-muted">{formatDate(l.deliverOn)} {l.deliveryTime}, {l.status === 'draft' ? 'draft' : l.locked ? 'locked' : 'delivered'}</span>
              </Link>}
        </motion.li>
      ))}
    </ol>
  )
}
