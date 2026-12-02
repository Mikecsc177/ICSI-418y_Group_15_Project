import { useState } from 'react'
import HabitsPage from './HabitsPage'
import studyRabbitLogo from './assets/study-rabbit-logo.webp'

export default function App() {
  const [message, setMessage] = useState('')
  const [showHabits, setShowHabits] = useState(false)

  function handleLogin(event) {
    event.preventDefault()
    setMessage('Login is waiting for the backend connection.')
  }

  if (showHabits) {
    return <HabitsPage />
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

        <button type="submit">Log in</button>
        <p role="status">{message}</p>
      </form>

      <button type="button" onClick={() => setShowHabits(true)}>
        Preview My Habits
      </button>
    </main>
  )
}