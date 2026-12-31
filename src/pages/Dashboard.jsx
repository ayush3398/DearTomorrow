import { useState } from 'react'
import Archive from '../components/Archive'
import Button from '../components/Button'
import Countdown from '../components/Countdown'
import Envelope from '../components/Envelope'
import TimePortal from '../components/TimePortal'
import { Link, useLocation } from 'react-router'
import useApi from '../hooks/useApi'
import { formatDate, today } from '../data/store'

export default function Dashboard() {
  const { data: letters = [], loading, error } = useApi('/letters')
  const { data: user } = useApi('/auth/me')
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState('all')
  const state = (l) => l.status
  const { state: notice } = useLocation()
  const count = (s) => letters.filter((l) => state(l) === s).length
  const next = letters.filter((l) => l.locked).sort((a, b) => Date.parse(a.scheduledAt) - Date.parse(b.scheduledAt))[0]
  const shown = letters.filter((l) => (filter === 'all' || state(l) === filter)
    && `${l.title} ${l.category}`.toLowerCase().includes(query.toLowerCase()))

  return (
    <section className="pt-8">
      <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-5xl">{user ? `Welcome, ${user.name}` : 'Your archive'}</h1>
          <p className="mt-2 font-mono text-xs text-muted">{formatDate(today())}</p>
        </div>
        <Button to="/write">Write a letter</Button>
      </div>
      <p role="status" className="mb-4 text-sm text-gold">{notice}</p>
      <div className="mb-10 grid items-center gap-10 md:grid-cols-2">
        <TimePortal letters={letters} />
        {next && (
          <div className="space-y-8 text-center">
            <Link to={`/letter/${next.id}`} aria-label={`Details of ${next.title}`} className="block px-8"><Envelope /></Link>
            <p className="break-words font-display text-3xl italic">{next.title}</p>
            <Countdown to={next.scheduledAt} />
          </div>
        )}
      </div>
      <p className="mb-6 text-sm text-muted">{letters.length} letters: {count('scheduled')} scheduled, {count('sent')} sent, {count('failed')} failed, {count('draft')} drafts</p>
      <div className="mb-10 grid gap-3 sm:grid-cols-[1fr_12rem]">
        <input aria-label="Search letters" placeholder="Search by title or category" value={query} onChange={(e) => setQuery(e.target.value)} className="field" />
        <select aria-label="Filter letters" value={filter} onChange={(e) => setFilter(e.target.value)} className="field">
          <option value="all">All letters</option><option value="draft">Drafts</option>
          <option value="scheduled">Scheduled</option><option value="sent">Sent</option><option value="failed">Failed</option>
        </select>
      </div>
      {loading ? <p className="text-muted">Loading your archive</p>
        : error ? <p className="text-gold">{error}</p>
        : shown.length ? <Archive letters={shown} />
        : <p className="text-muted">{letters.length ? 'No letters match.' : 'No letters yet. Write one and it will appear here.'}</p>}
    </section>
  )
}
