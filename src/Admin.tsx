import { useEffect, useState, type FormEvent } from 'react'
import { Icon } from './Icon'
import './admin.css'
import { Editor } from './Editor'

type Action = 'session' | 'login' | 'logout'

async function request(action: Action, body?: string) {
  const response = await fetch('/api/admin/' + action, {
    method: action === 'session' ? 'GET' : 'POST',
    headers: { 'X-Portfolio-Request': '1', 'Content-Type': 'application/json' },
    credentials: 'same-origin', cache: 'no-store', body,
  })
  if (response.status === 401) return { until: 0, message: action === 'login' ? 'Invalid username or password.' : '' }
  if (response.status === 429) return { until: 0, message: 'Too many attempts. Try again in 10 minutes.' }
  if (!response.ok) throw new Error()
  const data = await response.json()
  return { until: Number(data.until) || 0, message: '' }
}

export function Admin() {
  const [busy, setBusy] = useState(true)
  const [until, setUntil] = useState(0)
  const [message, setMessage] = useState('')
  useEffect(() => {
    document.title = 'Administrator · Aman Portfolio'
    let active = true
    request('session').then(result => {
      if (active) setUntil(result.until)
    }).catch(() => {
      if (active) setMessage('Administrator access is unavailable.')
    }).finally(() => { if (active) setBusy(false) })
    return () => { active = false }
  }, [])
  useEffect(() => {
    if (!until) return
    const timer = window.setTimeout(() => {
      setUntil(0)
      setMessage('Session expired. Please sign in again.')
    }, Math.max(0, until - Date.now()))
    return () => clearTimeout(timer)
  }, [until])

  async function submit(event?: FormEvent<HTMLFormElement>) {
    event?.preventDefault()
    if (busy) return
    const form = event?.currentTarget
    const body = !form ? undefined : JSON.stringify(Object.fromEntries(new FormData(form)))
    form?.reset()
    setBusy(true)
    try {
      const result = await request(until ? 'logout' : 'login', body)
      setUntil(result.until)
      setMessage(result.message)
    } catch {
      setMessage(until ? 'Sign out failed. Please retry.' : 'Unable to sign in. Please try again.')
    } finally {
      setBusy(false)
    }
  }

  if (until) return <>
    <div className="desktop-editor">
      <Editor signOut={() => submit()} renew={setUntil} />
      {message && <p role="alert">{message}</p>}
    </div>
    <main className="admin mobile-only"><section className="card">
      <p>Use a desktop to access the administrator area.</p>
      <button onClick={() => submit()}>Sign out</button>
      <a href="/">Return to portfolio</a>
    </section></main>
  </>
  return <main className="admin">
    <section className="card">
      <small>Portfolio / Administrator</small>
      <h1>Sign in</h1>
      <p className="mobile-note">Use a desktop to access the administrator area.</p>
      <form onSubmit={submit} className="login">

          <label>Username<input name="username" autoComplete="username" required maxLength={100} /></label>
          <label>Password<input type="password" name="password" autoComplete="current-password" required maxLength={256} /></label>

        <button disabled={busy}><Icon name="Profile" />{busy ? 'Please wait…' : 'Sign in'}</button>
      </form>
      <p role="status">{message}</p>
      <a href="/">Return to portfolio</a>
    </section>
  </main>
}
