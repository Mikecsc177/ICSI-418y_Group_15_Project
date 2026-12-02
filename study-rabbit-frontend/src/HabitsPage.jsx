import { useState } from 'react'
import HabitTracker from './pages/HabitTracker'
import './HabitsPage.css'

const defaultColor = '#5275a8'
const monthFormat = new Intl.DateTimeFormat('en-US', { month: 'short', year: 'numeric' })

function formatMonth(value) {
  const [year, month] = value.split('-').map(Number)
  const date = new Date(2000, 0, 1)
  date.setFullYear(year, month - 1, 1)
  return monthFormat.format(date)
}

function HabitForm({ habit, onSave, onCancel }) {
  const [error, setError] = useState('')

  function submit(event) {
    event.preventDefault()
    const form = event.currentTarget
    const fields = new FormData(form)
    const name = fields.get('name').trim()
    const startMonth = fields.get('startMonth')
    const endMonth = fields.get('endMonth')
    const color = fields.get('color')

    if (!name) {
      setError('Enter a habit name.')
      return
    }

    const monthPattern = /^\d{4}-(0[1-9]|1[0-2])$/
    if (![startMonth, endMonth].every(value => monthPattern.test(value))) {
      setError('Enter both months in YYYY-MM format.')
      return
    }
    if (endMonth < startMonth) {
      setError('End month must be the same as or later than start month.')
      return
    }

    setError('')
    onSave({ name, startMonth, endMonth, color })
    if (!habit) form.reset()
  }

return (
    <form className="habit-management-form" onSubmit={submit}>
      <label>Habit name <input name="name" defaultValue={habit?.name ?? ''} placeholder="e.g. Review lecture notes" required autoFocus={Boolean(habit)} /></label>{' '}
      <label>Start month <input type="month" name="startMonth" defaultValue={habit?.startMonth ?? ''} placeholder="YYYY-MM" required /></label>{' '}
      <label>End month <input type="month" name="endMonth" defaultValue={habit?.endMonth ?? ''} placeholder="YYYY-MM" required /></label>{' '}
      <label>Color <input type="color" name="color" defaultValue={habit?.color ?? defaultColor} /></label>{' '}
      <button type="submit">{habit ? 'Save' : 'Add Habit'}</button>
      {habit && <button type="button" onClick={onCancel}>Cancel</button>}
      {error && <p role="alert">{error}</p>}
    </form>
  )
}

export default function HabitsPage() {
  const [habits, setHabits] = useState([])
  const [editingId, setEditingId] = useState(null)

  function addHabit(fields) {
    const habit = { id: crypto.randomUUID(), minutes: 0, ...fields }
    setHabits(previous => [...previous, habit])
  }

  function saveHabit(fields) {
    setHabits(previous => previous.map(habit =>
      habit.id === editingId ? { ...habit, ...fields } : habit
    ))
    setEditingId(null)
  }

  return (
    <main className="habits-page">
      <h1>My Habits</h1>
      <HabitForm onSave={addHabit} />
      {habits.length === 0 ? (
        <p>You haven’t added any habits yet.</p>
      ) : (
        <ul className="habit-management-list">
          {habits.map(habit => (
            <li className = "habit-management-item" key={habit.id}>
              {editingId === habit.id ? (
                <HabitForm habit={habit} onSave={saveHabit} onCancel={() => setEditingId(null)} />
              ) : (
                <>
                  <span
                    role="img"
                    aria-label={`Habit color ${habit.color ?? defaultColor}`}
                    style={{
                      display: 'inline-block', width: '0.9em', height: '0.9em',
                      backgroundColor: habit.color ?? defaultColor,
                      border: '1px solid currentColor', borderRadius: '50%'
                    }}
                  />{' '}
                  <strong>{habit.name}</strong> — {habit.minutes} min{' '}
                  {habit.startMonth && habit.endMonth && (
                    <span>({formatMonth(habit.startMonth)} – {formatMonth(habit.endMonth)}) </span>
                  )}
                  <button type="button" onClick={() => setEditingId(habit.id)}>Edit</button>
                </>
              )}
            </li>
          ))}
        </ul>
      )}

      <HabitTracker habits={habits} />
    </main>
  )
}
