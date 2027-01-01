import { useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import Button from '../components/Button'
import { api, setToken } from '../services/api'

export default function Account() {
  const signin = useSearchParams()[0].get('mode') === 'signin'
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function submit(e) {
    e.preventDefault()
    setBusy(true); setError('')
    try {
      const body = Object.fromEntries(new FormData(e.target))
      const { token } = await api(signin ? '/auth/login' : '/auth/register', { method: 'POST', body })
      setToken(token)
      location.assign('/dashboard')
    } catch (err) { setError(err.message); setBusy(false) }
  }

  return (
    <form onSubmit={submit} className="mx-auto max-w-md space-y-5 pt-8">
      <h1 className="text-5xl">{signin ? 'Sign in' : 'Create account'}</h1>
      {!signin && <label className="block text-sm">Name<input name="name" required maxLength={60} className="field" /></label>}
      <label className="block text-sm">Email<input name="email" type="email" required className="field" /></label>
      <label className="block text-sm">Password<input name="password" type="password" required minLength={8} maxLength={72} className="field" /></label>
      <p role="alert" className="text-sm text-gold">{error}</p>
      <Button type="submit" disabled={busy}>{busy ? 'Please wait' : signin ? 'Sign in' : 'Create account'}</Button>
      <Link className="block text-sm text-muted hover:text-ink" to={signin ? '/account' : '/account?mode=signin'}>
        {signin ? 'New here? Create an account' : 'Already registered? Sign in'}
      </Link>
    </form>
  )
}
