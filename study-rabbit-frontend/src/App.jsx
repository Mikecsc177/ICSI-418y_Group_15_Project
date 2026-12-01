import { useState } from 'react'
import HabitsPage from './HabitsPage'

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

        <button type="submit">Log in</button>
        <p role="status">{message}</p>
      </form>

      <button type="button" onClick={() => setShowHabits(true)}>
        Preview My Habits
      </button>
    </main>
  )
}