import { motion } from 'motion/react'
import { Link } from 'react-router'
import { Lock, MailOpen } from 'lucide-react'
import { formatDate, isLocked } from '../data/store'

export default function LetterCard({ id, title, category, deliverOn, sample, status, locked: sealed, deliveryTime, timezone }) {
  const locked = status !== 'draft' && isLocked({ deliverOn, locked: sealed })
  const Icon = locked ? Lock : MailOpen
  const tone = locked ? 'text-future' : 'text-gold'
  return (
    <motion.li initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-40px' }} transition={{ duration: 0.6 }}
      className="relative pl-8 md:grid md:grid-cols-[9rem_1fr] md:gap-8">
      <span className={`absolute -left-[5px] top-8 size-2.5 rounded-full ${locked ? 'bg-future' : 'bg-gold'}`} />
      <p className="mb-2 font-mono text-xs text-muted md:mb-0 md:pt-8">{formatDate(deliverOn)}{deliveryTime && <span className="block">{deliveryTime} {timezone}</span>}</p>
      <motion.div whileHover={{ y: -4 }} whileTap={{ scale: 0.99 }}>
        <Link to={`/letter/${id}`}
          className={`group block border-l-2 bg-surface p-6 transition-colors hover:bg-raised ${locked ? 'border-future' : 'border-gold'}`}>
          <h3 className="break-words text-2xl md:text-3xl">{title}</h3>
          <p className={`mt-3 flex items-center gap-2 text-xs ${tone}`}>
            <Icon size={14} /> {{ draft: 'Draft', scheduled: 'Scheduled', sent: 'Sent', failed: 'Failed' }[status] ?? (locked ? 'Sealed' : 'Ready to open')}
            {category && <span className="text-muted">in {category}</span>}
            {sample && <span className="text-muted">(example)</span>}
          </p>
        </Link>
      </motion.div>
    </motion.li>
  )
}
