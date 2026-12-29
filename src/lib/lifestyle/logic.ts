import type { z } from "zod/v4";
import type { IngredientLine, RecipeType, Timer } from "./schema";
type Line = z.infer<typeof IngredientLine>;
const conversions: Record<string, { base: string; factor: number }> = {
  g: { base: "g", factor: 1 },
  kg: { base: "g", factor: 1000 },
  ml: { base: "ml", factor: 1 },
  l: { base: "ml", factor: 1000 },
  tsp: { base: "ml", factor: 5 },
  tbsp: { base: "ml", factor: 15 },
};
export function scaleIngredients(
  recipe: Pick<RecipeType, "ingredients" | "servings">,
  servings: number,
): Line[] {
  if (!Number.isFinite(servings) || servings <= 0 || recipe.servings <= 0)
    throw new Error("Invalid servings");
  return recipe.ingredients.map((i) => ({
    ...i,
    quantity: Number((i.quantity * (i.scalable ? servings / recipe.servings : 1)).toFixed(3)),
  }));
}
export function aggregateIngredients(lines: Line[]) {
  const result = new Map<string, Line>();
  for (const i of lines) {
    if (i.optional) continue;
    const c = conversions[i.unit.toLowerCase()];
    const unit = c?.base ?? i.unit;
    const key = i.name.trim().toLocaleLowerCase() + "|" + unit;
    const q = i.quantity * (c?.factor ?? 1);
    const old = result.get(key);
    result.set(key, { ...i, unit, quantity: Number(((old?.quantity ?? 0) + q).toFixed(3)) });
  }
  return [...result.values()];
}
export function remainingTimer(t: z.infer<typeof Timer>, now = Date.now()) {
  return t.endsAt === null ? t.remaining : Math.max(0, Math.ceil((t.endsAt - now) / 1000));
}
export function letterReadable(
  l: { senderId: string; recipientId: string; status: string; deliverAt: string | null },
  userId: string,
  now: number,
) {
  return (
    l.senderId === userId ||
    (l.recipientId === userId &&
      l.status === "sent" &&
      l.deliverAt !== null &&
      Date.parse(l.deliverAt) <= now)
  );
}
export function csvEscape(s: unknown) {
  const v = String(s ?? "");
  return '"' + v.replaceAll('"', '""') + '"';
}
export function icsEscape(s: string) {
  return s
    .replaceAll("\\", "\\\\")
    .replaceAll("\n", "\\n")
    .replaceAll(",", "\\,")
    .replaceAll(";", "\\;");
}
export function eventICS(
  events: {
    id: string;
    title: string;
    onDate: string;
    startTime: string | null;
    endTime: string | null;
    location: string;
    notes: string;
    recurrence: string;
    recurUntil: string | null;
  }[],
) {
  const freq: Record<string, string> = {
    daily: "DAILY",
    weekly: "WEEKLY",
    monthly: "MONTHLY",
    yearly: "YEARLY",
  };
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//OurHome//Private Calendar//EN",
    "CALSCALE:GREGORIAN",
  ];
  for (const e of events) {
    lines.push(
      "BEGIN:VEVENT",
      "UID:" + e.id + "@ourhome",
      "DTSTAMP:" +
        new Date()
          .toISOString()
          .replace(/[-:]/g, "")
          .replace(/\.\d+Z/, "Z"),
      "SUMMARY:" + icsEscape(e.title),
    );
    const d = e.onDate.replaceAll("-", "");
    lines.push(
      e.startTime
        ? "DTSTART;TZID=Europe/Stockholm:" + d + "T" + e.startTime.replace(":", "") + "00"
        : "DTSTART;VALUE=DATE:" + d,
    );
    if (e.endTime)
      lines.push("DTEND;TZID=Europe/Stockholm:" + d + "T" + e.endTime.replace(":", "") + "00");
    if (freq[e.recurrence])
      lines.push(
        "RRULE:FREQ=" +
          freq[e.recurrence] +
          (e.recurUntil ? ";UNTIL=" + e.recurUntil.replaceAll("-", "") + "T235959Z" : ""),
      );
    lines.push(
      "LOCATION:" + icsEscape(e.location),
      "DESCRIPTION:" + icsEscape(e.notes),
      "END:VEVENT",
    );
  }
  lines.push("END:VCALENDAR");
  return lines.join("\r\n") + "\r\n";
}
