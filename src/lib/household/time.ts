// OurHome keeps one clock: Europe/Stockholm. Days are YYYY-MM-DD strings, weeks start on Monday.
const stockholm = new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Stockholm", year: "numeric", month: "2-digit", day: "2-digit" });
const stockholmClock = new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Stockholm", hour: "2-digit", minute: "2-digit", hour12: false });

export function today(now: Date = new Date()): string {
  const parts = stockholm.formatToParts(now);
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? "01";
  return `${get("year")}-${get("month")}-${get("day")}`;
}
export function nowClock(now: Date = new Date()): string {
  return stockholmClock.format(now).slice(0, 5);
}

const parts = (day: string): [number, number, number] => {
  const [y = 1970, m = 1, d = 1] = day.split("-").map(Number);
  return [y, m, d];
};
const fmt = (date: Date) => date.toISOString().slice(0, 10);

export const toDate = (day: string) => {
  const [y, m, d] = parts(day);
  return new Date(y, m - 1, d, 12);
};
export const fromDate = (date: Date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;

export function addDays(day: string, n: number): string {
  const [y, m, d] = parts(day);
  return fmt(new Date(Date.UTC(y, m - 1, d + n)));
}
export function addMonths(day: string, n: number): string {
  const [y, m, d] = parts(day);
  const last = new Date(Date.UTC(y, m - 1 + n + 1, 0)).getUTCDate();
  return fmt(new Date(Date.UTC(y, m - 1 + n, Math.min(d, last))));
}
export function diffDays(a: string, b: string): number {
  const [ay, am, ad] = parts(a);
  const [by, bm, bd] = parts(b);
  return Math.round((Date.UTC(by, bm - 1, bd) - Date.UTC(ay, am - 1, ad)) / 86400000);
}
// 0 = Monday … 6 = Sunday.
export function weekdayIndex(day: string): number {
  const [y, m, d] = parts(day);
  return (new Date(Date.UTC(y, m - 1, d)).getUTCDay() + 6) % 7;
}
export const startOfWeek = (day: string) => addDays(day, -weekdayIndex(day));
export const monthOf = (day: string) => day.slice(0, 7);
export const startOfMonth = (day: string) => `${day.slice(0, 7)}-01`;
export function daysInMonth(month: string): number {
  const [y, m] = parts(`${month}-01`);
  return new Date(Date.UTC(y, m, 0)).getUTCDate();
}
export function isoWeek(day: string): number {
  const [y, m, d] = parts(day);
  const date = new Date(Date.UTC(y, m - 1, d));
  date.setUTCDate(date.getUTCDate() + 3 - ((date.getUTCDay() + 6) % 7));
  const firstThursday = new Date(Date.UTC(date.getUTCFullYear(), 0, 4));
  return 1 + Math.round(((date.getTime() - firstThursday.getTime()) / 86400000 - 3 + ((firstThursday.getUTCDay() + 6) % 7)) / 7);
}
// The six-week (or fewer) Monday-first grid for a month, as weeks of days.
export function monthGrid(month: string): string[][] {
  const first = `${month}-01`;
  const start = startOfWeek(first);
  const weeks: string[][] = [];
  for (let w = 0; w < 6; w++) {
    const week = Array.from({ length: 7 }, (_, i) => addDays(start, w * 7 + i));
    if (w > 3 && monthOf(week[0] ?? "") !== month) break;
    weeks.push(week);
  }
  return weeks;
}

export type Repeat = "none" | "daily" | "weekly" | "monthly" | "yearly";
export function step(day: string, repeat: string): string {
  if (repeat === "daily") return addDays(day, 1);
  if (repeat === "weekly") return addDays(day, 7);
  if (repeat === "yearly") return addMonths(day, 12);
  return addMonths(day, 1);
}

// Does something that starts on `start` and repeats fall on `day`?
export function occursOn(start: string, repeat: string, until: string | null, day: string): boolean {
  if (day < start) return false;
  if (repeat === "none") return day === start;
  if (until && day > until) return false;
  if (repeat === "daily") return true;
  if (repeat === "weekly") return diffDays(start, day) % 7 === 0;
  const [sy, sm, sd] = parts(start);
  const [y, m, d] = parts(day);
  const last = daysInMonth(day.slice(0, 7));
  const dayMatches = d === Math.min(sd, last);
  if (repeat === "monthly") return dayMatches;
  return dayMatches && m === sm && y >= sy;
}

// The next time a yearly date (a birthday) comes round, today included.
export function nextYearly(date: string, from: string): string {
  const year = Number(from.slice(0, 4));
  const candidate = addMonths(`${date.slice(0, 4)}-${date.slice(5)}`, (year - Number(date.slice(0, 4))) * 12);
  return candidate >= from ? candidate : addMonths(candidate, 12);
}
export function ageOn(birth: string, day: string): number {
  let age = Number(day.slice(0, 4)) - Number(birth.slice(0, 4));
  if (day.slice(5) < birth.slice(5)) age -= 1;
  return age;
}

// Pregnancy: 40 weeks end on the due date.
export function pregnancyWeek(dueOn: string, day: string): { week: number; dayOfWeek: number; daysLeft: number } | null {
  const elapsed = 280 - diffDays(day, dueOn);
  if (elapsed < 0 || elapsed > 300) return null;
  return { week: Math.floor(elapsed / 7), dayOfWeek: elapsed % 7, daysLeft: Math.max(0, diffDays(day, dueOn)) };
}
