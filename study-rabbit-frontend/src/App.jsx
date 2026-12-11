import { useState } from 'react'
import HabitsPage from './HabitsPage'
import studyRabbitLogo from './assets/study-rabbit-logo.webp'
import Navbar from './components/Navbar'
import Studytimer from './Studytimer'
import RegisterPage from './RegisterPage'
import StudyTips from './pages/StudyTips'

export default function App() {
  const [message, setMessage] = useState('')
  const [page, setPage] = useState('login')
  const [saving, setSaving] = useState(false)

  async function handleLogin(event) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    setSaving(true)
    setMessage('')
    try {
      const response = await fetch('http://localhost:5000/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: form.get('email').trim(),
          password: form.get('password'),
      }),
    })
    const data = await response.json().catch(() => ({}))
    if (!response.ok) {
        setMessage(typeof data?.error === 'string' ? data.error : 'Login failed. Please try again.')
        return
    }
    localStorage.setItem('token', data.token)
    setPage('habits')
    } catch {
      setMessage('Could not reach the Study Rabbit server. Please try again later.')
    } finally {
      setSaving(false)
    }
  }

  if (page === 'register') {
    return (
      <RegisterPage
        onBack={() => setPage('login')}
        onRegistered={() => {
          setMessage('Account created. You can now log in.')
          setPage('login')
        }}
      />
    )
  }

  if (page === 'habits') {
    return (
      <>
        <Navbar currentPage={page} onNavigate={setPage} />
        <HabitsPage />
      </>
    )
  }

  if (page === 'timer') {
    return (
      <>
      <Navbar currentPage={page} onNavigate={setPage} />
      <Studytimer />
      </>
    );
  }

  if (page === 'tips') {
    return (
      <>
        <Navbar currentPage={page} onNavigate={setPage} />
        <StudyTips />
      </>
    )
  }

  return (
    <main className="login-page">
      <img 
        src={studyRabbitLogo}
        alt="Study Rabbit Logo"
        className="study-rabbit-logo"
      />

      <h1>Log in</h1>

      <form onSubmit={handleLogin}>
        <p>
          <label htmlFor="email">Email</label>
          <br />
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="username"
            required
          />
        </p>

        <p>
          <label htmlFor="password">Password</label>
          <br />
          <input
            id="password"
            name="password"
            type="password"
            autoComplete="current-password"
            required
          />
        </p>

        <button type="submit">Log In</button>
        <p role="status">{message}</p>
      </form>

      <button type="button" onClick={() => {
        setMessage('')
        setPage('register')
      }}>
        Create an Account
      </button>

      <button type="button" onClick={() => setPage('habits')}>
        Preview My Habits
      </button>

      <button type="button" onClick={() => setPage('timer')}>
        Preview Study Timer
      </button>

      <button type="button" onClick={() => setPage('tips')}>
        Preview Study Tips
      </button>
    </main>
  )
}