import { useState } from 'react'
import { Navigate, useNavigate, useParams } from 'react-router'
import { motion } from 'motion/react'
import Button from '../components/Button'
import Envelope from '../components/Envelope'
import useApi from '../hooks/useApi'
import { api, getToken } from '../services/api'
import { sampleLetters } from '../data/letters'
import { formatDate, isLocked } from '../data/store'

export default function Letter() {
  const { id } = useParams()
  const sample = sampleLetters.find((l) => l.id === id)
  const { data, error } = useApi(!sample && getToken() ? `/letters/${id}` : null)
  const letter = sample || data
  if (!sample && !getToken()) return <Navigate to="/account?mode=signin" replace />
  if (!letter) return <p className="pt-8 text-muted">{error || 'Fetching your letter'}</p>
  return <Reading key={id} letter={letter} />
}

function Reading({ letter }) {
  const navigate = useNavigate()
  const [reflection, setReflection] = useState(letter.reflection ?? '')
  const [message, setMessage] = useState('')
  const [opened, setOpened] = useState(false)
  const draft = letter.status === 'draft'
  const locked = !draft && isLocked(letter)
  const run = (promise, done) => promise.then(done, (e) => setMessage(e.message))

  return (
    <article className="mx-auto max-w-2xl pt-8">
      <h1 className="break-words text-5xl">{letter.title}</h1>
      <p className="mt-4 font-mono text-xs text-muted">Written {formatDate(letter.createdOn)}<br />{draft ? 'Draft, planned for' : locked ? 'Opens' : 'Delivered'} {formatDate(letter.deliverOn)}</p>
      {locked
        ? <p className="mt-12 font-display text-3xl italic text-future">Still sealed. These words are on their way.</p>
        : !draft && !opened
        ? <div className="mt-16 text-center"><Envelope /><Button className="mt-10" onClick={() => setOpened(true)}>Open letter</Button></div>
        : <>
          {!draft && <motion.div initial={{ opacity: 1, height: 'auto' }} animate={{ opacity: 0, height: 0 }} transition={{ delay: 1.6 }} className="mt-16 overflow-hidden pt-24"><Envelope phase="open" /></motion.div>}
          <motion.p initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: draft ? 0.2 : 2, duration: 1 }}
            className="mt-12 whitespace-pre-wrap break-words font-display text-2xl leading-10">{letter.body}</motion.p>
        </>}
      {opened && !locked && !draft && !letter.sample && (
        <label className="mt-12 block text-sm">Your reflection
          <textarea value={reflection} onChange={(e) => setReflection(e.target.value)} maxLength={5000} rows={4} className="field" />
          <Button className="mt-3" onClick={() => run(api(`/letters/${letter.id}/reflection`, { method: 'PATCH', body: { reflection } }), () => setMessage('Reflection saved.'))}>Save reflection</Button>
        </label>
      )}
      <p role="status" className="mt-4 text-sm text-gold">{message}</p>
      <div className="mt-8 flex flex-wrap gap-3">
        <Button to="/dashboard" variant="secondary">Back to archive</Button>
        {draft && <Button to={`/write?id=${letter.id}`}>Edit draft</Button>}
        {letter.status === 'failed' && <Button onClick={() => run(api(`/letters/${letter.id}/retry`, { method: 'POST' }), () => navigate('/dashboard'))}>Retry email</Button>}
        {!letter.sample && <Button variant="quiet" onClick={() => window.confirm('Delete this letter permanently?') && run(api(`/letters/${letter.id}`, { method: 'DELETE' }), () => navigate('/dashboard'))}>Delete letter</Button>}
      </div>
    </article>
  )
}
