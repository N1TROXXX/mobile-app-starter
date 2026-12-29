import { useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  Plus,
  CalendarDays,
  ShoppingBasket,
  Mail,
  Utensils,
  ArrowRight,
  SlidersHorizontal,
  ChevronUp,
  ChevronDown,
  X,
  ListChecks,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { useHousehold, listName } from "@/lib/household/store";
import { useLifestyle } from "@/lib/lifestyle/store";
import { phrase } from "@/lib/lifestyle/i18n";
import { operation } from "@/lib/household/api";
import { defaultPreferences } from "@/lib/lifestyle/schema";
import { today, addDays, occursOn, nextYearly, diffDays } from "@/lib/household/time";
import { formatDayLong, formatDay } from "@/lib/household/i18n";
import { HouseholdForm, type FormSpec } from "@/components/household-form";
import { editor } from "../household/editor";
import hero from "@/assets/ourhome-home.jpg.asset.json";
export function HomeScreen() {
  const h = useHousehold();
  const { snap, lang, t } = h;
  const l = useLifestyle();
  const [edit, setEdit] = useState(false),
    [spec, setSpec] = useState<FormSpec | null>(null);
  if (!snap) return null;
  const p = l.data?.preferences ?? defaultPreferences;
  const day = today();
  const me = snap.members.find((m) => m.userId === snap.me);
  const hour = Number(
    new Intl.DateTimeFormat("en-GB", {
      timeZone: "Europe/Stockholm",
      hour: "2-digit",
      hourCycle: "h23",
    }).format(new Date()),
  );
  const events = snap.events
    .filter((e) =>
      Array.from({ length: 7 }, (_, i) => addDays(day, i)).some((d) =>
        occursOn(e.onDate, e.recurrence, e.recurUntil, d),
      ),
    )
    .slice(0, 4);
  const saveWidgets = async (w: typeof p.widgets) => {
    await operation("savePreferences", { ...p, widgets: w });
    await l.refresh();
  };
  return (
    <>
      <div className="mb-5 flex items-center justify-between gap-4">
        <div>
          <p className="text-xs font-medium uppercase tracking-[.18em] text-muted-foreground">
            {formatDayLong(lang, day)}
          </p>
          <h1 className="mt-2 font-display text-3xl">
            {t(hour < 12 ? "goodMorning" : hour < 18 ? "goodDay" : "goodEvening")}
            {me?.displayName ? `, ${me.displayName}` : ""}
          </h1>
        </div>
        <Button variant="ghost" className="rounded-full" onClick={() => setEdit(true)}>
          <SlidersHorizontal size={16} />
          <span className="hidden sm:block">{phrase(lang, "customize")}</span>
        </Button>
      </div>
      <section className="relative isolate mb-7 min-h-[290px] overflow-hidden rounded-3xl bg-primary text-hero-ink sm:min-h-[335px]">
        <img
          src={hero.url}
          alt=""
          fetchPriority="high"
          width={1792}
          height={1008}
          className="absolute inset-0 -z-10 h-full w-full object-cover"
        />
        <div className="absolute inset-0 -z-10 bg-linear-to-r from-hero-scrim/75 via-hero-scrim/20 to-transparent" />
        <div className="max-w-lg px-7 py-12 sm:px-10">
          <p className="mb-5 text-[11px] uppercase tracking-[.25em]">OUR HOME, OUR EVERYDAY</p>
          <h2 className="max-w-sm font-display text-[38px] leading-[1.15]">
            {phrase(lang, "ourDay")}
          </h2>
          <p className="mt-4 max-w-xs text-sm leading-6 text-hero-ink/90">
            {phrase(lang, "homeNote")}
          </p>
          <Link
            to="/calendar"
            className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-full border border-hero-ink/40 bg-hero-scrim/20 px-5 text-sm"
          >
            {phrase(lang, "upNext")}
            <ArrowRight size={15} />
          </Link>
        </div>
      </section>
      <div className="mb-8 grid grid-cols-2 gap-3 md:grid-cols-4">
        {(
          [
            { key: "item", icon: ShoppingBasket, kind: "ShoppingItem" },
            { key: "event", icon: CalendarDays, kind: "Event" },
            { key: "task", icon: ListChecks, kind: "Task" },
          ] as const
        ).map((q) => (
          <button
            key={q.key}
            onClick={() => setSpec(editor({ ...h, snap }, q.kind))}
            className="flex min-h-14 items-center justify-center gap-2 rounded-2xl bg-card text-sm font-medium shadow-xs hover:bg-secondary"
          >
            <q.icon size={17} className="text-primary" />
            <Plus size={12} />
            {t(q.key)}
          </button>
        ))}
        <Link
          to="/kitchen"
          className="flex min-h-14 items-center justify-center gap-2 rounded-2xl bg-card text-sm font-medium shadow-xs hover:bg-secondary"
        >
          <Utensils size={17} />
          {phrase(lang, "planMeal")}
        </Link>
      </div>
      <div className="grid items-start gap-5 md:grid-cols-2 xl:grid-cols-3">
        {p.widgets.map((key) => (
          <section
            key={key}
            className={
              "overflow-hidden rounded-2xl " +
              (key === "letters"
                ? "bg-rose/20"
                : key === "meals"
                  ? "bg-sage/25"
                  : key === "dates"
                    ? "bg-sand/35"
                    : "bg-card")
            }
          >
            <header className="flex items-center justify-between px-6 pb-4 pt-5">
              <h3 className="font-display text-xl">
                {key === "calendar"
                  ? phrase(lang, "upNext")
                  : key === "shopping"
                    ? t("shopping")
                    : key === "tasks"
                      ? t("tasks")
                      : key === "dates"
                        ? t("importantDates")
                        : phrase(lang, key)}
              </h3>
              <Link
                to={
                  key === "calendar"
                    ? "/calendar"
                    : key === "shopping"
                      ? "/shopping"
                      : key === "tasks"
                        ? "/tasks"
                        : key === "dates"
                          ? "/family"
                          : key === "letters"
                            ? "/letters"
                            : "/kitchen"
                }
                aria-label={t("seeAll")}
                className="flex min-h-11 min-w-11 items-center justify-center rounded-full hover:bg-background/40"
              >
                <ArrowRight size={17} />
              </Link>
            </header>
            <div className="px-6 pb-6">
              {key === "calendar" ? (
                events.length ? (
                  events.map((e) => (
                    <Link key={e.id} to="/calendar" className="mb-3 flex gap-3">
                      <span className="flex min-w-10 flex-col items-center rounded-lg bg-secondary px-2 py-2 text-xs">
                        <span>{formatDay(lang, e.onDate)}</span>
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium">{e.title}</p>
                        <p className="mt-1 text-xs text-muted-foreground">
                          {e.startTime ?? t("allDay")}
                        </p>
                      </div>
                    </Link>
                  ))
                ) : (
                  <p className="text-sm leading-6 text-muted-foreground">{t("nothingPlanned")}</p>
                )
              ) : null}
              {key === "shopping"
                ? snap.lists
                    .filter((a) => !a.archived)
                    .slice(0, 3)
                    .map((a) => (
                      <Link
                        to="/shopping"
                        key={a.id}
                        className="mb-3 flex justify-between gap-2 text-sm"
                      >
                        <span>{listName(t, a)}</span>
                        <span className="text-muted-foreground">
                          {snap.items.filter((i) => i.listId === a.id && !i.checkedAt).length}
                        </span>
                      </Link>
                    ))
                : null}
              {key === "tasks"
                ? snap.tasks
                    .filter((a) => !a.doneAt)
                    .slice(0, 3)
                    .map((a) => (
                      <Link to="/tasks" key={a.id} className="mb-3 block text-sm">
                        {a.title}
                      </Link>
                    ))
                : null}
              {key === "tasks" && !snap.tasks.some((a) => !a.doneAt) ? (
                <p className="text-sm text-muted-foreground">{t("nothingToDo")}</p>
              ) : null}
              {key === "meals" ? (
                l.data?.meals.filter((a) => a.onDate === day).length ? (
                  l.data.meals
                    .filter((a) => a.onDate === day)
                    .map((a) => (
                      <p key={a.id} className="mb-3 text-sm">
                        {a.title || phrase(lang, a.slot)}
                      </p>
                    ))
                ) : (
                  <>
                    <Utensils size={25} className="mb-4 text-primary" />
                    <p className="text-sm leading-6 text-muted-foreground">
                      {phrase(lang, "noMeal")}
                    </p>
                  </>
                )
              ) : null}
              {key === "letters" ? (
                <>
                  <Mail size={27} className="mb-4 text-primary" />
                  <p className="text-sm leading-6 text-muted-foreground">
                    {l.data?.letters.filter((a) => a.recipientId === snap.me && !a.openedAt)
                      .length || phrase(lang, "emptyLetters")}
                  </p>
                  <Link
                    to="/letters"
                    className="mt-4 inline-flex min-h-11 items-center text-sm font-medium"
                  >
                    {phrase(lang, "write")}
                    <ArrowRight size={14} className="ml-2" />
                  </Link>
                </>
              ) : null}
              {key === "dates" ? (
                snap.dates.length ? (
                  snap.dates.slice(0, 3).map((a) => (
                    <div key={a.id} className="mb-3 flex justify-between text-sm">
                      <span>{a.title}</span>
                      <span>
                        {diffDays(day, a.yearly ? nextYearly(a.onDate, day) : a.onDate)}{" "}
                        {lang === "sv" ? "dagar" : lang === "ka" ? "დღე" : "days"}
                      </span>
                    </div>
                  ))
                ) : (
                  <p className="text-sm text-muted-foreground">{t("noDates")}</p>
                )
              ) : null}
            </div>
          </section>
        ))}
      </div>
      {spec ? <HouseholdForm spec={spec} close={() => setSpec(null)} /> : null}
      <Dialog open={edit} onOpenChange={setEdit}>
        <DialogContent>
          <DialogTitle>{phrase(lang, "customize")}</DialogTitle>
          <DialogDescription>{phrase(lang, "homeNote")}</DialogDescription>
          {p.widgets.map((w, i) => (
            <div key={w} className="flex items-center gap-2">
              <span className="flex-1 capitalize">
                {w === "calendar"
                  ? t("calendar")
                  : w === "shopping"
                    ? t("shopping")
                    : w === "tasks"
                      ? t("tasks")
                      : w === "dates"
                        ? t("importantDates")
                        : phrase(lang, w)}
              </span>
              <Button
                variant="ghost"
                size="icon"
                disabled={!i}
                aria-label="Move up"
                onClick={() => {
                  const a = [...p.widgets];
                  [a[i - 1], a[i]] = [a[i]!, a[i - 1]!];
                  void saveWidgets(a);
                }}
              >
                <ChevronUp size={16} />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                disabled={i === p.widgets.length - 1}
                aria-label="Move down"
                onClick={() => {
                  const a = [...p.widgets];
                  [a[i + 1], a[i]] = [a[i]!, a[i + 1]!];
                  void saveWidgets(a);
                }}
              >
                <ChevronDown size={16} />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                aria-label="Hide widget"
                onClick={() => void saveWidgets(p.widgets.filter((a) => a !== w))}
              >
                <X size={16} />
              </Button>
            </div>
          ))}
          <Button variant="secondary" onClick={() => void saveWidgets(defaultPreferences.widgets)}>
            {phrase(lang, "restore")}
          </Button>
        </DialogContent>
      </Dialog>
    </>
  );
}
