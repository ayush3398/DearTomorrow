import { useState } from 'react'
import Archive from '../components/Archive'
import Button from '../components/Button'
import Countdown from '../components/Countdown'
import Envelope from '../components/Envelope'
import TimePortal from '../components/TimePortal'
import UniverseTimeline from '../components/UniverseTimeline'
import { useLocation } from 'react-router'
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
  const [preview, setPreview] = useState(null)
  const upcoming = letters.filter((l) => l.locked).sort((a, b) => Date.parse(a.scheduledAt) - Date.parse(b.scheduledAt)).slice(0, 3)
  const next = upcoming.find((l) => l.status === 'scheduled')
  const shown = letters.filter((l) => (filter === 'all' || state(l) === filter)
    && `${l.title} ${l.category}`.toLowerCase().includes(query.toLowerCase()))

  return (
    <section className="pt-8">
      <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-5xl">{user ? `Welcome, ${user.name}` : 'Your archive'}</h1>
          <p className="mt-2 font-mono text-xs text-muted">{formatDate(today())}</p>
        </div>
        <Button to="/write">Create a time capsule</Button>
      </div>
      <p role="status" className="mb-4 text-sm text-gold">{notice}</p>
      <TimePortal letters={letters} onCore={() => document.getElementById('timeline').scrollIntoView()} />
      {next
        ? <div className="mb-16 mt-4 space-y-3 text-center">
            <p className="break-words font-display text-3xl italic">{next.title}</p>
            <Countdown to={next.scheduledAt} />
          </div>
        : !loading && !error && <p className="mb-16 mt-4 text-center text-muted">No delivery is waiting. Create a time capsule to start the clock.</p>}
      <dl className="mb-16 grid grid-cols-2 gap-px bg-line md:grid-cols-4">
        {[['Total', letters.length], ['Sealed', letters.filter((l) => l.locked).length], ['Delivered', letters.filter((l) => l.status !== 'draft' && !l.locked).length], ['Drafts', count('draft')]].map(([label, n]) => (
          <div key={label} className="bg-surface p-5"><dt className="text-xs text-muted">{label}</dt><dd className="font-display text-4xl">{n}</dd></div>
        ))}
      </dl>
      {upcoming.length > 0 && (
        <div className="mb-16 grid gap-10 sm:grid-cols-3">
          {upcoming.map((l) => (
            <button key={l.id} type="button" onClick={() => setPreview(l)} className="text-center">
              <Envelope />
              <span className="mt-4 block break-words font-display text-xl">{l.title}</span>
            </button>
          ))}
        </div>
      )}
      {preview && (
        <div role="status" className="mb-16 border-l-2 border-future bg-surface p-6">
          <h2 className="break-words text-3xl">{preview.title}</h2>
          <p className="my-3 font-mono text-xs text-muted">Sealed until {formatDate(preview.deliverOn)} {preview.deliveryTime} {preview.timezone}</p>
          <Button to={`/letter/${preview.id}`} variant="secondary">View details</Button>
        </div>
      )}
      <div id="timeline" className="mb-16 scroll-mt-8">
        <h2 className="mb-4 text-4xl">Your timeline</h2>
        <UniverseTimeline letters={letters} />
      </div>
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
