import { useState, useEffect } from "react";
import HabitDurationList from "../components/HabitDurationList";
import "../components/HabitTracker.css";

const API_URL =
    import.meta.env.VITE_API_URL || "http://localhost:5000/api";

function HabitTracker({ habits = [], token = null }) {
    const [durationEntries, setDurationEntries] = useState([]);
    const [selectedHabitDate, setSelectedHabitDate] = useState(null);

    // API request status
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    // Convert backend data into the existing frontend format
    function formatEntry(log) {
        return {
            id: log._id,
            habitId: log.habit,
            duration: log.durationMins,
            notes: log.note || "",
            date: log.loggedAt.slice(0, 10),
        };
    }

    // UC-04: Retrieve saved habit durations
    useEffect(() => {
        if (!token) return;

        const controller = new AbortController();

        async function loadDurationEntries() {
            setLoading(true);
            setError("");

            try {
                const results = await Promise.all(
                    habits.map(async (habit) => {
                        const response = await fetch(
                            `${API_URL}/habits/${habit.id}/logs`,
                            {
                                headers: {
                                    Authorization: `Bearer ${token}`,
                                },
                                signal: controller.signal,
                            }
                        );

                        const data = await response.json();

                        if (!response.ok) {
                            throw new Error(
                                data.message || "Failed to load durations."
                            );
                        }

                        return data.logs.map(formatEntry);
                    })
                );

                if (!controller.signal.aborted) {
                    setDurationEntries(results.flat());
                }
            } catch (err) {
                if (!controller.signal.aborted) {
                    setError(err.message);
                }
            } finally {
                if (!controller.signal.aborted) {
                    setLoading(false);
                }
            }
        }

        loadDurationEntries();

        return () => controller.abort();
    }, [habits, token]);

    // UC-03: Record a new habit duration
    async function handleAddDuration(newEntry) {
        setError("");

        // Temporary local preview mode
        if (!token) {
            const entry = {
                ...newEntry,
                id: crypto.randomUUID(),
            };

            setDurationEntries((previousEntries) => [
                ...previousEntries,
                entry,
            ]);

            return true;
        }

        // Save duration to the backend
        try {
            const response = await fetch(
                `${API_URL}/habits/${newEntry.habitId}/logs`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`,
                    },
                    body: JSON.stringify({
                        durationMins: newEntry.duration,
                        note: newEntry.notes,
                        loggedAt: `${newEntry.date}T00:00:00.000Z`,
                    }),
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.message || "Failed to save duration."
                );
            }

            const entry = formatEntry(data.log);

            setDurationEntries((previousEntries) => [
                ...previousEntries,
                entry,
            ]);

            return true;

        } catch (err) {
            setError(err.message);
            return false;
        }
    }

    function handleSelectDate(habitId, date) {
        setSelectedHabitDate({
            habitId,
            date,
        });
    }

    function handleCloseForm() {
        setSelectedHabitDate(null);
    }

    return (
        <section className="habit-tracker">
            <h1>Record Habit Duration</h1>

            <p>
                Select a date on a habit calendar to record
                or view your activity.
            </p>

            {loading && <p>Loading saved durations...</p>}

            {error && <p role="alert">{error}</p>}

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