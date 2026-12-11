
import { useState } from "react";

function HabitDurationForm({ 
    habits, 
    onAddDuration,
    selectedHabit = null,
    selectedDate = null,
    onCloseForm 
}) {
  const [habitId, setHabitId] = useState(selectedHabit?.id || "");
  const [date, setDate] = useState(selectedDate || "");
  const [duration, setDuration] = useState("");
  const [notes, setNotes] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [saving, setSaving] = useState(false);
  const now = new Date();
  const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;

  async function handleSubmit(event) {
    event.preventDefault();

    if (saving) return; 

    setError("");
    setSuccess("");
    
    //Prevent recording durations in the future
    if (date > today) {
      setError("You cannot record a duration for a future date.");
      return;
    }

    // Validate required fields
    if (!habitId || !date || !duration) {
      setError("Please complete all required fields.");
      return;
    }

    // Validate duration
    if (!Number.isInteger(Number(duration)) || Number(duration) <= 0) {
      setError("Please enter a valid positive duration.");
      return;
    }

    // Create a duration entry
    const newEntry = {
      habitId,
      date,
      duration: Number(duration),
      notes: notes.trim(),
    };

    setSaving(true);

    try {
        const saved = await onAddDuration(newEntry);

        if (!saved) {
            setError("Unable to save duration. Please try again.");
            return;
        }
    } catch (err) {
        setError(err.message || "Failed to record duration.");
        return;
    } finally {
        setSaving(false);
    }

    if (onCloseForm) {
      onCloseForm();
      return;
    }

    setSuccess("Habit duration recorded successfully!");

    // Reset form fields
    setHabitId("");
    setDate("");
    setDuration("");
    setNotes("");
  }

    return (
    <section className="habit-duration-form">

      <h4>Record Habit Duration</h4>

      <form
        onSubmit={handleSubmit}
        onChange={() => {
          setSuccess("");
          setError("");
        }}
      >

        {/* Only display habit selection if no habit is selected */}
        {!selectedHabit && (
          <div>
            <label htmlFor="habit">Select Habit</label>
            <select
              id="habit"
              value={habitId}
              onChange={(event) => setHabitId(event.target.value)}
              disabled={saving}
              required
            >
              <option value="">Select a habit</option>

              {habits.map((habit) => (
                <option key={habit.id} value={habit.id}>
                  {habit.name}
                </option>
              ))}
            </select>
          </div>
        )}

        {/* Only display date selection if no date is selected */}
        {!selectedDate && (
          <div>
            <label htmlFor="date">Date</label>
            <input
              id="date"
              type="date"
              value={date}
              max={today}
              onChange={(event) => setDate(event.target.value)}
              disabled={saving}
              required
            />
          </div>
        )}

        {/* Compact duration and notes fields */}
        <div className="duration-form-fields">

          <div className="duration-input-field">
            <label htmlFor="duration">Duration (minutes)</label>
            <input
              id="duration"
              type="number"
              min="1"
              step="1"
              placeholder="Enter minutes"
              value={duration}
              onChange={(event) => setDuration(event.target.value)}
              disabled={saving}
              required
            />
          </div>

          <div className="duration-notes-field">
            <label htmlFor="notes">Notes (optional)</label>
            <textarea
              id="notes"
              rows="2"
              placeholder="Add a note..."
              value={notes}
              onChange={(event) => setNotes(event.target.value)}
              disabled={saving}
            />
          </div>

        </div>

        {/* Form buttons */}
        <div className="duration-form-actions">

          <button type="submit" disabled={saving}>
            {saving ? "Saving..." : "Record Duration"}
          </button>

          {onCloseForm && (
            <button
              type="button"
              onClick={onCloseForm}
              disabled={saving}
            >
              Cancel
            </button>
          )}

        </div>

        {error && <p role="alert">{error}</p>}
        {success && <p role="status">{success}</p>}

      </form>
    </section>
  );
}

export default HabitDurationForm;