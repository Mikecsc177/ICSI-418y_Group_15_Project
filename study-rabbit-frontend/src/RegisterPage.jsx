import { useState } from 'react'

export default function RegisterPage({ onBack, onRegistered }) {
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  async function handleRegister(event) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const email = form.get('email').trim()
    const password = form.get('password')

    if (password !== form.get('confirmation')) {
      setError('The passwords must match.')
      return
    }

    setSaving(true)
    setError('')
    try {
      const response = await fetch('http://localhost:5000/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      })
      if (!response.ok) {
        const data = await response.json().catch(() => ({}))
        setError(typeof data?.message === 'string' ? data.message : 'Registration failed. Please try again.')
        return
      }
      onRegistered()
    } catch {
      setError('Could not reach the Study Rabbit server. Please try again later.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <main>
      <h1>Study Rabbit</h1>
      <h2>Create an account</h2>
      <form onSubmit={handleRegister}>
        <p>
          <label htmlFor="email">Email</label><br />
          <input id="email" name="email" type="email" autoComplete="username" required />
        </p>
        <p>
          <label htmlFor="password">Password</label><br />
          <input id="password" name="password" type="password" autoComplete="new-password" required />
        </p>
        <p>
          <label htmlFor="confirmation">Confirm password</label><br />
          <input id="confirmation" name="confirmation" type="password" autoComplete="new-password" required />
        </p>
        <button type="submit" disabled={saving}>
          {saving ? 'Creating account…' : 'Create account'}
        </button>
        {error && <p role="alert">{error}</p>}
      </form>
      <button type="button" onClick={onBack} disabled={saving}>Back to login</button>
    </main>
  )
}
