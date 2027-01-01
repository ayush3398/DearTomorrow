import { useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router'
import { useReducedMotion } from 'motion/react'
import Button from '../components/Button'
import Envelope from '../components/Envelope'
import useApi from '../hooks/useApi'
import { api } from '../services/api'

const zones = ['Asia/Kolkata', ...Intl.supportedValuesOf('timeZone').filter((z) => z !== 'Asia/Kolkata')]

export default function Write() {
  const id = useSearchParams()[0].get('id')
  const { data, loading, error } = useApi(id && `/letters/${id}`)
  if (loading) return <p className="pt-8 text-muted">Opening your draft</p>
  if (error) return <p className="pt-8 text-gold">{error}</p>
  return <Editor key={id} id={id} initial={data} />
}

function Editor({ id, initial }) {
  const navigate = useNavigate()
  const [form, setForm] = useState({
    title: initial?.title ?? '', body: initial?.body ?? '',
    deliverOn: initial?.deliverOn ?? '', deliveryTime: initial?.deliveryTime || '09:00',
    timezone: initial?.timezone || 'Asia/Kolkata', recipientEmail: initial?.recipientEmail ?? '', category: initial?.category ?? '',
  })
  const [error, setError] = useState('')
  const [preview, setPreview] = useState(false)
  const [busy, setBusy] = useState(false)
  const [sealing, setSealing] = useState(false)
  const reduce = useReducedMotion()
  const bind = (name) => ({ name, value: form[name], onChange: (e) => setForm({ ...form, [name]: e.target.value }) })

  async function save(status) {
    if (status === 'scheduled' && !window.confirm(`Send to ${form.recipientEmail} on ${form.deliverOn} at ${form.deliveryTime} (${form.timezone})? You cannot edit or read it before then.`)) return
    setBusy(true); setError('')
    try {
      await api(id ? `/letters/${id}` : '/letters', { method: id ? 'PUT' : 'POST', body: { ...form, status } })
      if (status === 'scheduled' && !reduce) {
        setSealing(true)
        await new Promise((r) => setTimeout(r, 2400))
      }
      navigate('/dashboard', { state: status === 'draft' ? 'Draft saved.' : 'Letter scheduled.' })
    } catch (e) { setError(e.message); setBusy(false) }
  }

  return (
    <form onSubmit={(e) => { e.preventDefault(); save('scheduled') }} noValidate className="mx-auto max-w-2xl space-y-6 pt-8">
      {sealing && <div role="status" className="fixed inset-0 z-50 grid place-content-center gap-8 bg-bg/95 px-8 text-center"><div className="w-72"><Envelope phase="seal" /></div><p className="font-display text-3xl italic">Sealed. Travelling through time.</p></div>}
      <h1 className="text-5xl">Write to tomorrow</h1>
      <label className="block text-sm">Title
        <input {...bind('title')} maxLength={100} placeholder="Give this moment a name..." className="field font-display text-3xl" />
      </label>
      <label className="block text-sm">Your letter
        <textarea {...bind('body')} maxLength={20000} rows={10} className="field font-display text-xl leading-8" />
      </label>
      <label className="block text-sm">Recipient email
        <input type="email" {...bind('recipientEmail')} placeholder="you@example.com" className="field" />
      </label>
      <div className="grid gap-6 sm:grid-cols-2">
        <label className="block text-sm">Delivery time
          <input type="time" {...bind('deliveryTime')} className="field font-mono" />
        </label>
        <label className="block text-sm">Timezone
          <select {...bind('timezone')} className="field">{[...new Set([form.timezone, ...zones])].map((z) => <option key={z}>{z}</option>)}</select>
        </label>
        <label className="block text-sm">Delivery date
          <input type="date" {...bind('deliverOn')} className="field font-mono" />
        </label>
        <label className="block text-sm">Category (optional)
          <input {...bind('category')} maxLength={30} className="field" />
        </label>
      </div>
      {preview && (
        <article className="border-l-2 border-gold bg-surface p-6">
          <h2 className="break-words text-3xl">{form.title || 'Untitled'}</h2>
          <p className="mt-4 whitespace-pre-wrap break-words font-display text-xl">{form.body}</p>
        </article>
      )}
      <p role="alert" className="text-sm text-gold">{error}</p>
      <div className="flex flex-wrap gap-3">
        <Button type="submit" disabled={busy}>{busy ? 'Saving' : 'Schedule letter'}</Button>
        <Button variant="secondary" disabled={busy} onClick={() => save('draft')}>Save draft</Button>
        <Button variant="quiet" onClick={() => setPreview(!preview)}>{preview ? 'Hide preview' : 'Preview'}</Button>
      </div>
    </form>
  )
}
