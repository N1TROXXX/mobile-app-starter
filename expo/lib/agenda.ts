// What is on a given day: events (repeating ones expanded), birthdays and yearly family dates.
import type { Key } from "./i18n";
import type { Snapshot } from "./store";
import { addDays, occursOn } from "./time";

export type AgendaItem = { id: string; title: string; category: string; day: string; startTime: string | null; endTime: string | null; event: Snapshot["events"][number] | null; ownerUserId: string | null };
type T = (key: Key, vars?: Record<string, string | number>) => string;

export function agendaOn(snap: Snapshot, day: string, t: T): AgendaItem[] {
  const out: AgendaItem[] = [];
  for (const e of snap.events) {
    if (occursOn(e.onDate, e.recurrence, e.recurUntil, day)) out.push({ id: `${e.id}:${day}`, title: e.title, category: e.category, day, startTime: e.startTime, endTime: e.endTime, event: e, ownerUserId: e.scope === "personal" ? e.ownerUserId : null });
  }
  for (const m of snap.family) {
    if (m.birthOn && day > m.birthOn && occursOn(m.birthOn, "yearly", null, day)) out.push({ id: `b:${m.id}:${day}`, title: t("birthdayOf", { n: m.name }), category: "birthday", day, startTime: null, endTime: null, event: null, ownerUserId: null });
  }
  for (const d of snap.dates) {
    if (occursOn(d.onDate, d.yearly ? "yearly" : "none", null, day)) out.push({ id: `d:${d.id}:${day}`, title: d.title, category: d.kind === "milestone" ? "family" : "reminder", day, startTime: null, endTime: null, event: null, ownerUserId: null });
  }
  return out.sort((a, b) => (a.startTime ?? "").localeCompare(b.startTime ?? ""));
}

export function agendaBetween(snap: Snapshot, from: string, days: number, t: T): AgendaItem[] {
  const out: AgendaItem[] = [];
  for (let i = 0; i < days; i++) out.push(...agendaOn(snap, addDays(from, i), t));
  return out;
}
