
import { useState } from "react";
import HabitDurationList from "../components/HabitDurationList";

function HabitTracker() {
  // Temporary habits for testing
  const [habits] = useState([
        {
            id: "1",
            name: "Reading",
            startMonth: "2026-10",
            endMonth: "2026-12",
            color: "#2ea44f",
        },
        {
            id: "2",
            name: "Programming",
            startMonth: "2026-11",
            endMonth: "2027-02",
            color: "#3b82f6",
        },
        {
            id: "3",
            name: "Review Lecture Notes",
            startMonth: "2026-12",
            endMonth: "2027-01",
            color: "#a855f7",
        },
    ]);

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
    <main className="habit-tracker">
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
    </main>
  );
}

export default HabitTracker;
