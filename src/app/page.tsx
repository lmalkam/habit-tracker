"use client";

import { useState, useEffect } from "react";

type Completions = Record<string, Record<string, boolean>>;

function getDaysInMonth(year: number, month: number) {
  const first = new Date(year, month, 1);
  const last = new Date(year, month + 1, 0);
  const days: Date[] = [];
  for (let d = new Date(first); d <= last; d.setDate(d.getDate() + 1)) {
    days.push(new Date(d));
  }
  return days;
}

function getDateKey(date: Date) {
  return date.toISOString().slice(0, 10);
}


const STORAGE_KEY = "habit-tracker-data";

export default function Home() {
  const [habits, setHabits] = useState<string[]>([]);
  const [completions, setCompletions] = useState<Completions>({});
  const [newHabit, setNewHabit] = useState("");
  const [currentDate, setCurrentDate] = useState(() => new Date());

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  const monthName = currentDate.toLocaleString("default", { month: "long" });
  const daysInMonth = getDaysInMonth(year, month);

  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const { habits: h, completions: c } = JSON.parse(stored);
        setHabits(h || []);
        setCompletions(c || {});
      }
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    if (habits.length === 0 && Object.keys(completions).length === 0) return;
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ habits, completions })
    );
  }, [habits, completions]);

  const addHabit = () => {
    const name = newHabit.trim();
    if (!name) return;
    setHabits((prev) => [...prev, name]);
    setNewHabit("");
  };

  const removeHabit = (index: number) => {
    const name = habits[index];
    setHabits((prev) => prev.filter((_, i) => i !== index));
    setCompletions((prev) => {
      const next = { ...prev };
      delete next[name];
      return next;
    });
  };

  const toggleCompletion = (habitIndex: number, dateKey: string) => {
    const habitName = habits[habitIndex];
    setCompletions((prev) => ({
      ...prev,
      [habitName]: {
        ...(prev[habitName] || {}),
        [dateKey]: !prev[habitName]?.[dateKey],
      },
    }));
  };

  const prevMonth = () => {
    setCurrentDate((d) => new Date(d.getFullYear(), d.getMonth() - 1));
  };

  const nextMonth = () => {
    setCurrentDate((d) => new Date(d.getFullYear(), d.getMonth() + 1));
  };

  const goToToday = () => {
    setCurrentDate(new Date());
  };

  const isToday = (date: Date | null) =>
    date &&
    date.getDate() === new Date().getDate() &&
    date.getMonth() === new Date().getMonth() &&
    date.getFullYear() === new Date().getFullYear();

  return (
    <div className="min-h-screen bg-[#f5f0ff] text-[#2d2640]">
      <main className="mx-auto w-full max-w-[min(100%,1400px)] px-3 py-6 sm:px-4">
        <h1 className="mb-8 text-3xl font-semibold tracking-tight text-[#4a3478]">
          Habit Tracker
        </h1>

        <div className="mb-6 flex flex-wrap items-center gap-2">
          <input
            type="text"
            value={newHabit}
            onChange={(e) => setNewHabit(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && addHabit()}
            placeholder="Add a habit..."
            className="rounded-xl border-2 border-[#e8e0f5] bg-white px-4 py-2.5 text-[#2d2640] placeholder-[#9b7ec9]/60 focus:border-[#9b7ec9] focus:outline-none focus:ring-2 focus:ring-[#9b7ec9]/20"
          />
          <button
            onClick={addHabit}
            className="rounded-xl bg-[#7d5db3] px-5 py-2.5 font-medium text-white transition hover:bg-[#5f4399] focus:outline-none focus:ring-2 focus:ring-[#9b7ec9] focus:ring-offset-2"
          >
            Add
          </button>
        </div>

        <div className="overflow-hidden rounded-2xl border-2 border-[#e8e0f5] bg-white shadow-lg shadow-[#d4c5eb]/30">
          <div className="flex items-center justify-between border-b-2 border-[#e8e0f5] bg-[#faf8fc] px-4 py-3">
            <button
              onClick={prevMonth}
              className="rounded-lg p-2 text-[#5f4399] transition hover:bg-[#e8e0f5]"
              aria-label="Previous month"
            >
              <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
            </button>
            <div className="flex items-center gap-2">
              <h2 className="text-xl font-semibold text-[#4a3478]">
                {monthName} {year}
              </h2>
              <button
                onClick={goToToday}
                className="rounded-lg px-3 py-1 text-sm font-medium text-[#7d5db3] transition hover:bg-[#e8e0f5]"
              >
                Today
              </button>
            </div>
            <button
              onClick={nextMonth}
              className="rounded-lg p-2 text-[#5f4399] transition hover:bg-[#e8e0f5]"
              aria-label="Next month"
            >
              <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </button>
          </div>

          <div className="overflow-visible">
            <table className="w-full table-fixed border-collapse" style={{ tableLayout: "fixed" }}>
              <thead>
                <tr>
                  <th
                    className="border-b-2 border-r-2 border-[#e8e0f5] bg-[#faf8fc] px-2 py-2 text-left text-xs font-semibold text-[#4a3478]"
                    style={{ width: "10%" }}
                  >
                    Habit
                  </th>
                  {daysInMonth.map((date) => (
                    <th
                      key={getDateKey(date)}
                      className="min-w-0 border-b border-r border-[#e8e0f5] px-0 py-1 text-center last:border-r-0 bg-[#faf8fc]"
                      style={{ width: `${90 / Math.max(daysInMonth.length, 1)}%` }}
                    >
                      <span
                        className={`block text-[11px] font-semibold tabular-nums leading-none ${
                          isToday(date)
                            ? "rounded bg-[#7d5db3] px-0.5 py-px text-white"
                            : "text-[#5f4399]"
                        }`}
                      >
                        {date.getDate()}
                      </span>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {habits.length === 0 ? (
                  <tr>
                    <td
                      colSpan={1 + daysInMonth.length}
                      className="py-12 text-center text-[#9b7ec9]"
                    >
                      Add a habit above to get started
                    </td>
                  </tr>
                ) : (
                  habits.map((habit, habitIndex) => (
                    <tr
                      key={habitIndex}
                      className="group border-b border-[#e8e0f5] transition hover:bg-[#faf8fc]"
                    >
                      <td className="border-r-2 border-[#e8e0f5] px-2 py-1.5" style={{ width: "10%" }}>
                        <div className="flex items-center justify-between gap-1">
                          <span className="truncate text-sm font-medium text-[#2d2640]">
                            {habit}
                          </span>
                          <button
                            onClick={() => removeHabit(habitIndex)}
                            className="rounded p-0.5 text-[#9b7ec9] opacity-0 transition hover:bg-[#e8e0f5] hover:text-[#7d5db3] group-hover:opacity-100 shrink-0"
                            aria-label={`Remove ${habit}`}
                          >
                            <svg className="h-3 w-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                          </button>
                        </div>
                      </td>
                      {daysInMonth.map((date) => {
                        const dateKey = getDateKey(date);
                        const checked = !!completions[habit]?.[dateKey];
                        const today = isToday(date);

                        return (
                          <td
                            key={dateKey}
                            className="border-b border-r border-[#e8e0f5] p-0.5 align-middle last:border-r-0 bg-white"
                            style={{ width: `${90 / Math.max(daysInMonth.length, 1)}%` }}
                          >
                            <label className="flex cursor-pointer justify-center">
                              <input
                                type="checkbox"
                                checked={checked}
                                onChange={() =>
                                  toggleCompletion(habitIndex, dateKey)
                                }
                                className="peer sr-only"
                              />
                              <span
                                className={`flex h-6 w-6 min-w-6 items-center justify-center rounded-md border-2 transition peer-checked:border-[#7d5db3] peer-checked:bg-[#7d5db3] peer-checked:text-white peer-focus-visible:ring-2 peer-focus-visible:ring-[#9b7ec9] ${
                                  today
                                    ? "border-[#7d5db3] ring-2 ring-[#7d5db3]/30"
                                    : "border-[#e8e0f5] hover:border-[#d4c5eb]"
                                } ${checked ? "bg-[#7d5db3] text-white border-[#7d5db3]" : ""}`}
                              >
                                {checked && (
                                  <svg
                                    className="h-3 w-3 shrink-0"
                                    fill="none"
                                    stroke="currentColor"
                                    viewBox="0 0 24 24"
                                  >
                                    <path
                                      strokeLinecap="round"
                                      strokeLinejoin="round"
                                      strokeWidth={2.5}
                                      d="M5 13l4 4L19 7"
                                    />
                                  </svg>
                                )}
                              </span>
                            </label>
                          </td>
                        );
                      })}
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

        </div>
      </main>
    </div>
  );
}
