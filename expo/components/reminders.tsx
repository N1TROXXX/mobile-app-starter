// Local reminders stay on this phone. They are scheduled only after the person enables them in Settings.
import { useMemo } from "react";
import { defineNotifications, useNotificationPermission } from "@/lib/os/notifications";
import { useHome } from "@/lib/store";
import { agendaBetween } from "@/lib/agenda";

const reminders = defineNotifications({ household: { label: "OurHome", hiddenPreview: "OurHome reminder", interruption: "active", thread: "ourhome", whileOpen: "silent" } });

// Turn a Stockholm wall-clock date/time into an instant, regardless of where the phone is.
export function stockholmInstant(day: string, clock = "09:00"): Date {
  const wall = new Date(`${day}T${clock}:00Z`);
  const f = new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Stockholm", timeZoneName: "shortOffset" });
  const zone = f.formatToParts(wall).find((p) => p.type === "timeZoneName")?.value ?? "GMT+1";
  const match = /GMT([+-])(\d{1,2})(?::(\d{2}))?/.exec(zone);
  const minutes = match ? (match[1] === "-" ? -1 : 1) * (Number(match[2]) * 60 + Number(match[3] ?? 0)) : 60;
  return new Date(wall.getTime() - minutes * 60000);
}

export function ReminderSchedules() {
  const { snap, today, t } = useHome();
  const { state: permission } = useNotificationPermission();
  const plans = useMemo(() => {
    if (permission !== "granted" && permission !== "provisional") return [];
    const now = Date.now();
    const out: { id: string; kind: "household"; title: string; at: Date }[] = [];
    for (const b of snap.bills) if (!b.paidOn && b.dueOn >= today) out.push({ id: `bill:${b.id}`, kind: "household", title: `${t("bill")}: ${b.name}`, at: stockholmInstant(b.dueOn) });
    for (const k of snap.tasks) if (!k.doneAt && k.dueOn && k.dueOn >= today) out.push({ id: `task:${k.id}`, kind: "household", title: `${t("task")}: ${k.title}`, at: stockholmInstant(k.dueOn) });
    for (const a of agendaBetween(snap, today, 30, t)) out.push({ id: `event:${a.id}`, kind: "household", title: a.title, at: new Date(stockholmInstant(a.day, a.startTime ?? "09:00").getTime() - (a.startTime ? 30 * 60000 : 0)) });
    return out.filter((p) => p.at.getTime() > now).sort((a,b) => a.at.getTime()-b.at.getTime()).slice(0,60);
  }, [snap, today, t, permission]);
  reminders.useSchedule(plans);
  return null;
}
