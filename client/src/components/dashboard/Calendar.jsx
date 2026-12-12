import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

const weekdays = [
  "Mon",
  "Tue",
  "Wed",
  "Thu",
  "Fri",
  "Sat",
  "Sun",
];

export default function Calendar() {
  const [today] = useState(() => new Date());

  const [currentMonth, setCurrentMonth] = useState(
    () => new Date(today.getFullYear(), today.getMonth(), 1)
  );

  const year = currentMonth.getFullYear();
  const month = currentMonth.getMonth();

  const monthName = currentMonth.toLocaleString("en-US", {
    month: "long",
  });

  const firstDay =
    (new Date(year, month, 1).getDay() + 6) % 7;

  const daysInMonth = new Date(
    year,
    month + 1,
    0
  ).getDate();

  const totalCells =
    Math.ceil((firstDay + daysInMonth) / 7) * 7;

  const dates = Array.from(
    { length: totalCells },
    (_, index) =>
      new Date(year, month, index - firstDay + 1)
  );

  const changeMonth = (direction) => {
    setCurrentMonth(
      (previous) =>
        new Date(
          previous.getFullYear(),
          previous.getMonth() + direction,
          1
        )
    );
  };

  return (
    <section className="w-full select-none text-heading">
      <div className="mb-4 flex items-center justify-between">
        <button
          type="button"
          onClick={() => changeMonth(-1)}
          aria-label="Previous month"
          className="rounded p-1 text-muted hover:bg-hover"
        >
          <ChevronLeft size={14} />
        </button>

        <span className="text-xs font-medium text-heading">
          {monthName}
        </span>

        <span className="text-[10px] text-muted">
          {year}
        </span>

        <button
          type="button"
          onClick={() => changeMonth(1)}
          aria-label="Next month"
          className="rounded p-1 text-muted hover:bg-hover"
        >
          <ChevronRight size={14} />
        </button>
      </div>

      <div className="grid grid-cols-7 gap-y-2 text-center">
        {weekdays.map((day) => (
          <span
            key={day}
            className="text-[9px] text-muted"
          >
            {day}
          </span>
        ))}

        {dates.map((date) => {
          const isCurrentMonth =
            date.getMonth() === month;

          const isToday =
            date.toDateString() === today.toDateString();

          return (
            <div
              key={date.toISOString()}
              className="flex justify-center"
            >
              <span
                aria-current={isToday ? "date" : undefined}
                className={`flex h-6 w-6 items-center justify-center rounded-full text-[10px] ${
                  isToday
                    ? "bg-[#baf3c7] font-medium text-green-900 dark:bg-green-900/60 dark:text-green-300"
                    : isCurrentMonth
                      ? "text-heading"
                      : "text-gray-300 dark:text-slate-600"
                }`}
              >
                {date.getDate()}
              </span>
            </div>
          );
        })}
      </div>
    </section>
  );
}