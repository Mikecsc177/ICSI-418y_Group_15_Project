
import { useState } from "react";
import HabitDurationList from "../components/HabitDurationList";
import "../components/HabitTracker.css";

function HabitTracker({habits = [] }) {
  // Store recorded duration entries
  const [durationEntries, setDurationEntries] = useState([]);
  const [selectedHabitDate, setSelectedHabitDate] = useState(null);

  function handleAddDuration(newEntry) {
    const entry = {
      ...newEntry,
      id: crypto.randomUUID(),
    };

    setDurationEntries((previousEntries) => [
      ...previousEntries,
      entry,
    ]);
  }

    function handleSelectDate(habitId, date) {
        setSelectedHabitDate({
            habitId,
            date
        });
    }

    function handleCloseForm() {
        setSelectedHabitDate(null);
    }

  return (
    <section className="habit-tracker">
        <h1>Record Habit Duration</h1>
        <p>Select a date on a habit calender to record or view your activity</p>
        <HabitDurationList
            habits={habits}
            durationEntries={durationEntries}
            selectedHabitDate={selectedHabitDate}
            onSelectDate={handleSelectDate}
            onCloseForm={handleCloseForm}
            onAddDuration={handleAddDuration}
        />
    </section>
  );
}

export default HabitTracker;
