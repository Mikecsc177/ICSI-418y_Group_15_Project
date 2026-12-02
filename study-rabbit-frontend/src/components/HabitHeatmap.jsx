import { useState } from "react";
import "./HabitHeatmap.css";

function HabitHeatmap({ 
    startMonth, 
    endMonth, 
    color = "#2ea44f", 
    durationEntries = [],
    selectedDate,
    onSelectDate
 }) {

    const weekdays = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"];

    const today = formatDate(new Date());

    // Convert a date into YYYY-MM-DD format
    function formatDate(date) {
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, "0");
        const day = String(date.getDate()).padStart(2, "0");

        return `${year}-${month}-${day}`;
    }

    function getDailyDuration(day) {
        return durationEntries
            .filter(entry => entry.date === day)
            .reduce((total, entry) => total + entry.duration, 0);
    }

    function getDayColor(day) {
        const total = getDailyDuration(day);

        if (total === 0) return undefined;
        if (total < 30) return `${color}40`;
        if (total < 60) return `${color}80`;
        if (total < 120) return `${color}BF`;

        return color;
    }

    // Generate calendar data for the selected months
    function generateMonths() {
        const months = [];

        const [startYear, startNumber] = startMonth.split("-").map(Number);
        const [endYear, endNumber] = endMonth.split("-").map(Number);

        const current = new Date(startYear, startNumber - 1, 1);
        const end = new Date(endYear, endNumber - 1, 1);

        while (current <= end) {
        const year = current.getFullYear();
        const month = current.getMonth();

        const firstDay = new Date(year, month, 1).getDay();
        const daysInMonth = new Date(year, month + 1, 0).getDate();

        const days = [];

        // Empty spaces before the first day of the month
        for (let i = 0; i < firstDay; i++) {
            days.push(null);
        }

        // Generate every date in the month
        for (let day = 1; day <= daysInMonth; day++) {
            days.push(formatDate(new Date(year, month, day)));
        }

        // Complete the final week with empty spaces
        while (days.length % 7 !== 0) {
            days.push(null);
        }

        months.push({
            id: `${year}-${month + 1}`,
            name: current.toLocaleString("en-US", {
            month: "long",
            }),
            year,
            days,
        });

        current.setMonth(current.getMonth() + 1);
        }

        return months;
  }

  const months = generateMonths();

  return (
    <section className="habit-heatmap">
    <h4>Daily Habit Activity</h4>

    <div className="heatmap-scroll">
      <div className="heatmap-container">

        <div className="heatmap-weekdays">
          {weekdays.map((day, index) => (
            <span key={index}>{day}</span>
          ))}
        </div>

        {months.map((month) => (
          <div className="heatmap-month" key={month.id}>

            <div className="heatmap-month-label">
              {month.name} {month.year}
            </div>

            <div className="heatmap-grid">
              {month.days.map((day, index) =>
                day ? (
                  <button
                    key={day}
                    type="button"
                    className={`heatmap-day 
                        ${day > today ? "heatmap-future" : ""} 
                        ${selectedDate === day ? "heatmap-selected" : ""}`}

                    style={{
                        backgroundColor: getDayColor(day),
                    }}

                    onClick={() => onSelectDate(day)}
                    aria-pressed={selectedDate === day}
                    disabled={day > today}

                    title={`${day} - ${
                        day > today
                            ? "Future date"
                            : `${getDailyDuration(day)} minutes recorded`
                    }`}
                    aria-label={`${day}: ${getDailyDuration(day)} minutes recorded`}
                  />
                ) : (
                  <span
                    key={`empty-${index}`}
                    className="heatmap-empty"
                  />
                )
              )}
            </div>

          </div>
        ))}
        </div>
    </div>

    <div className="heatmap-legend">
        <span>Less</span>

        <span
            className="heatmap-legend-square"
            title="0 minutes"
        />

        <span
            className="heatmap-legend-square"
            style={{ backgroundColor: `${color}40` }}
            title="1–29 minutes"
        />

        <span
            className="heatmap-legend-square"
            style={{ backgroundColor: `${color}80` }}
            title="30–59 minutes"
        />

        <span
            className="heatmap-legend-square"
            style={{ backgroundColor: `${color}BF` }}
            title="60–119 minutes"
        />

        <span
            className="heatmap-legend-square"
            style={{ backgroundColor: color }}
            title="120+ minutes"
        />

        <span>More</span>
    </div>

    {selectedDate && (
        <div className="heatmap-selected-date">
            <h4>Selected Date: {selectedDate}</h4>
            <p>
                Total time recorded: {getDailyDuration(selectedDate)} minutes
            </p>
        </div>
    )}

  </section>
  );
}

export default HabitHeatmap;
