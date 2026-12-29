// Calendar-day arithmetic on YYYY-MM-DD strings (no clock, no timezone).
export type Repeat = "none" | "daily" | "weekly" | "monthly" | "yearly";

const parts = (day: string): [number, number, number] => {
  const [y = 1970, m = 1, d = 1] = day.split("-").map(Number);
  return [y, m, d];
};
const fmt = (date: Date) => date.toISOString().slice(0, 10);

export function addDays(day: string, n: number): string {
  const [y, m, d] = parts(day);
  return fmt(new Date(Date.UTC(y, m - 1, d + n)));
}

// Adds months and keeps the day of month where the month is long enough (31 Jan + 1 month = 28/29 Feb).
export function addMonths(day: string, n: number): string {
  const [y, m, d] = parts(day);
  const last = new Date(Date.UTC(y, m - 1 + n + 1, 0)).getUTCDate();
  return fmt(new Date(Date.UTC(y, m - 1 + n, Math.min(d, last))));
}

export function step(day: string, repeat: string): string {
  if (repeat === "daily") return addDays(day, 1);
  if (repeat === "weekly") return addDays(day, 7);
  if (repeat === "yearly") return addMonths(day, 12);
  return addMonths(day, 1);
}

// The next occurrence after `from` that is not in the past.
export function nextOccurrence(from: string, repeat: string, today: string): string {
  let next = step(from, repeat);
  for (let i = 0; next < today && i < 5000; i++) next = step(next, repeat);
  return next;
}
