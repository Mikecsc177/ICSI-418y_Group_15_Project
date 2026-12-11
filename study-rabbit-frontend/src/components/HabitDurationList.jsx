import HabitDurationForm from "./HabitDurationForm";
import HabitHeatmap from "./HabitHeatmap";

function HabitDurationList({ 
    habits, 
    durationEntries, 
    selectedHabitDate, 
    onSelectDate, 
    onCloseForm, 
    onAddDuration,
    loading = false
   }) {

  // Convert total minutes into hours and minutes
  function formatDuration(totalMinutes) {
    const hours = Math.floor(totalMinutes / 60);
    const minutes = totalMinutes % 60;

    if (hours === 0) {
      return `${minutes} min`;
    }

    if (minutes === 0) {
      return `${hours} hr`;
    }

    return `${hours} hr ${minutes} min`;
  }

  return (
    <section className="habit-duration-list">
      {habits.length === 0 && (
        <p>No habits available. Add a habit to get started.</p>
      )}

      {habits.map((habit) => {

        // Retrieve entries belonging to this habit
        const habitEntries = durationEntries.filter(
          (entry) => entry.habitId === habit.id
        );

        // Calculate total recorded duration
        const totalDuration = habitEntries.reduce(
          (total, entry) => total + entry.duration,
          0
        );

        // Check whether this habit is currently selected
        const isSelected = selectedHabitDate?.habitId === habit.id;

        // Retrieve the selected date for this habit
        const selectedDate = isSelected
            ? selectedHabitDate.date
            : null;

        // Retrieve duration entries for the selected date
        const selectedDateEntries = habitEntries.filter(
            (entry) => entry.date === selectedDate
        );

        return (
          <article className="habit-card" key={habit.id}>
            <h3>{habit.name}</h3>

            <HabitHeatmap
                startMonth={habit.startMonth}
                endMonth={habit.endMonth}
                color={habit.color}
                durationEntries={habitEntries}
                selectedDate={selectedDate}
                onSelectDate={(date) => {
                  if (!loading) {
                    onSelectDate(habit.id, date);
                  }
                }}
            />

            {isSelected && !loading && (
                <div className="habit-selected-form">

                    {/* Display previously recorded sessions */}
                    <div className="selected-date-entries">
                        <h4>{selectedDate}</h4>
                        <p className="selected-date-total">
                            Total recorded:{" "}
                            {formatDuration(
                                selectedDateEntries.reduce(
                                    (total, entry) => total + entry.duration,
                                    0
                                )
                            )}
                        </p>

                        {selectedDateEntries.length === 0 ? (
                            <p className="no-recorded-sessions">No recorded sessions yet.</p>
                        ) : (
                            selectedDateEntries.map((entry) => (
                                <div
                                    className="selected-duration-entry"
                                    key={entry.id}
                                >
                                    <p>Duration: {formatDuration(entry.duration)}</p>

                                    {entry.notes && (
                                        <p>Notes: {entry.notes}</p>
                                    )}
                                </div>
                            ))
                        )}
                    </div>

                    {/* Form for recording additional durations */}
                    <HabitDurationForm
                        key={`${habit.id}-${selectedDate}`}
                        habits={[habit]}
                        selectedHabit={habit}
                        selectedDate={selectedDate}
                        onAddDuration={onAddDuration}
                        onCloseForm={onCloseForm}
                        loading={loading}
                    />
                </div>
            )}

            {loading ? (
                <p>Loading recorded durations...</p>
            ) : (
                <>
                    <p>
                        Total time spent: {formatDuration(totalDuration)}
                    </p>

                    <p>Recorded entries: {habitEntries.length}</p>
                </>
            )}
          </article>
        );
      })}
    </section>
  );
}

export default HabitDurationList;
