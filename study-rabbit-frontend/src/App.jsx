import { useState } from 'react'
import HabitsPage from './HabitsPage'
import Studytimer from './Studytimer'
import RegisterPage from './RegisterPage'

export default function App() {
  const [message, setMessage] = useState('')
  const [page, setPage] = useState('login')

  function handleLogin(event) {
    event.preventDefault()
    setMessage('Login is waiting for the backend connection.')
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
    return <HabitsPage />
  }

  if (page === 'timer') {
    return <Studytimer />
  }

  return (
    <main>
      <h1>Study Rabbit</h1>
      <h2>Log in</h2>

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
    </main>
  )
}