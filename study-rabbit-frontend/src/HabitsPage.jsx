import { useState } from 'react'

export default function HabitsPage() {
  const [habits, setHabits] = useState([])
  const [habitName, setHabitName] = useState('')
  const [addError, setAddError] = useState('')

  const [editingId, setEditingId] = useState(null)
  const [editedName, setEditedName] = useState('')
  const [editError, setEditError] = useState('')

  function handleAddHabit(event) {
    event.preventDefault()
    const name = habitName.trim()

    if (name === '') {
      setAddError('Enter a habit name.')
      return
    }

    const newHabit = {
      id: crypto.randomUUID(),
      name,
      minutes: 0
    }

    setHabits(previousHabits => [...previousHabits, newHabit])
    setHabitName('')
    setAddError('')
  }

  function startEditing(habit) {
    setEditingId(habit.id)
    setEditedName(habit.name)
    setEditError('')
  }

  function handleSaveEdit(event) {
    event.preventDefault()
    const name = editedName.trim()

    if (name === '') {
      setEditError('Enter a habit name.')
      return
    }

    setHabits(previousHabits =>
      previousHabits.map(habit => {
        if (habit.id === editingId) {
          return { ...habit, name }
        }
        return habit
      })
    )

    setEditingId(null)
  }

  return (
    <main>
      <h1>My Habits</h1>

      <form onSubmit={handleAddHabit}>
        <label htmlFor="habit-name">Habit name </label>
        <input
          id="habit-name"
          type="text"
          placeholder="e.g. Review lecture notes"
          value={habitName}
          onChange={event => setHabitName(event.target.value)}
        />
        <button type="submit">Add Habit</button>
        {addError && <p role="alert">{addError}</p>}
      </form>

      {habits.length === 0 ? (
        <p>You haven’t added any habits yet.</p>
      ) : (
        <ul>
          {habits.map(habit => (
            <li key={habit.id}>
              {editingId === habit.id ? (
                <form onSubmit={handleSaveEdit}>
                  <label htmlFor="edit-name">New habit name </label>
                  <input
                    id="edit-name"
                    type="text"
                    value={editedName}
                    onChange={event => setEditedName(event.target.value)}
                    autoFocus
                  />
                  <button type="submit">Save</button>
                  <button type="button" onClick={() => setEditingId(null)}>
                    Cancel
                  </button>
                  {editError && <p role="alert">{editError}</p>}
                </form>
              ) : (
                <>
                  <span>{habit.name} — {habit.minutes} min </span>
                  <button type="button" onClick={() => startEditing(habit)}>
                    Edit
                  </button>
                </>
              )}
            </li>
          ))}
        </ul>
      )}
    </main>
  )
}