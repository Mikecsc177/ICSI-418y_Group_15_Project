import { useState } from 'react'
import HabitsPage from './HabitsPage'
import studyRabbitLogo from './assets/study-rabbit-logo.webp'
import Navbar from './components/Navbar'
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
    return (
      <>
        <Navbar />
        <HabitsPage />
      </>
    )
  }

  if (page === 'timer') {
    return (
      <>
      <Navbar />
      <Studytimer />
      </>
    );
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
    </main>
  )
}