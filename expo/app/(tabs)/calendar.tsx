import { useState } from "react";
import { Pressable, Text, View } from "react-native";

import { Display, Dot, IconButton, Muted, Page, Row, Section, Sheet } from "@/components/app";
import { useForm } from "@/components/form";
import { SegmentedControl } from "@/components/native";
import { agendaOn, type AgendaItem } from "@/lib/agenda";
import { EVENT_COLORS, eventForm } from "@/lib/forms";
import { formatDayLong, formatMonth, formatWeekday } from "@/lib/i18n";
import { translate_key, useHome } from "@/lib/store";
import { useThemeColors } from "@/lib/theme";
import { addDays, addMonths, isoWeek, monthGrid, monthOf, startOfWeek } from "@/lib/time";
import { cn } from "@/lib/utils";

type View3 = "month" | "week" | "day";

export default function Calendar() {
  const home = useHome();
  const { t, lang, snap, today, nameOf } = home;
  const c = useThemeColors();
  const form = useForm();
  const [view, setView] = useState<View3>("month");
  const [day, setDay] = useState(today);
  const month = monthOf(day);
  const weekStart = startOfWeek(day);
  const week = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));
  const step = (n: number) => setDay(view === "month" ? addMonths(day, n) : addDays(day, view === "week" ? 7 * n : n));
  const heading = view === "month" ? formatMonth(lang, month) : view === "week" ? `${t("week")} ${isoWeek(day)} · ${formatMonth(lang, monthOf(weekStart))}` : formatDayLong(lang, day);

  const rows = (items: AgendaItem[]) =>
    items.map((a, i) => (
      <Row
        key={a.id}
        title={a.title}
        detail={[a.startTime ? `${a.startTime}${a.endTime ? `–${a.endTime}` : ""}` : t("allDay"), translate_key(t, `e_${a.category}`), a.ownerUserId ? nameOf(a.ownerUserId) : null, a.event?.location || null].filter(Boolean).join(" · ")}
        lead={<Dot color={EVENT_COLORS[a.category] ?? "#7d857c"} />}
        onPress={a.event ? () => eventForm(home, form.open, a.event ?? undefined) : undefined}
        last={i === items.length - 1}
      />
    ));
  const dayItems = agendaOn(snap, day, t);

  return (
    <>
      <Page title={t("calendar")} actions={<IconButton tone="filled" name="plus" label={t("newEvent")} onPress={() => eventForm(home, form.open, undefined, day)} />}>
        <SegmentedControl value={view} onChange={setView} options={[{ value: "month", label: t("month") }, { value: "week", label: t("weekView") }, { value: "day", label: t("day") }]} />
        <View className="my-inset flex-row items-center">
          <IconButton name="chevron.left" label="−1" onPress={() => step(-1)} />
          <Pressable accessibilityRole="button" accessibilityLabel={t("today")} onPress={() => setDay(today)} className="min-h-[44px] flex-1 items-center justify-center active:opacity-60">
            <Text className="text-center text-[17px] font-semibold capitalize text-foreground">{heading}</Text>
          </Pressable>
          <IconButton name="chevron.right" label="+1" onPress={() => step(1)} />
        </View>

        {view === "month" ? (
          <>
            <View className="flex-row">
              {week.map((d) => (
                <Text key={d} className="flex-1 text-center text-[13px] font-medium uppercase text-muted-foreground">{formatWeekday(lang, d).slice(0, 2)}</Text>
              ))}
            </View>
            {monthGrid(month).map((w) => (
              <View key={w[0]} className="flex-row">
                {w.map((d) => {
                  const items = agendaOn(snap, d, t);
                  const selected = d === day;
                  return (
                    <Pressable key={d} accessibilityRole="button" accessibilityState={{ selected }} accessibilityLabel={`${formatDayLong(lang, d)}, ${items.length}`} onPress={() => setDay(d)} className="min-h-[52px] flex-1 items-center justify-center active:opacity-60">
                      <View className={cn("h-[36px] w-[36px] items-center justify-center rounded-full", selected && "bg-primary")} style={!selected && d === today ? { borderWidth: 1.5, borderColor: c.primary } : undefined}>
                        <Text className={cn("text-[17px]", selected ? "font-semibold text-primary-foreground" : monthOf(d) === month ? "text-foreground" : "text-muted-foreground")} style={{ fontVariant: ["tabular-nums"], opacity: monthOf(d) === month || selected ? 1 : 0.5 }}>{Number(d.slice(8))}</Text>
                      </View>
                      <View className="mt-[3px] h-[6px] flex-row gap-[3px]">
                        {items.slice(0, 3).map((a) => (
                          <Dot key={a.id} size={5} color={EVENT_COLORS[a.category] ?? "#7d857c"} />
                        ))}
                      </View>
                    </Pressable>
                  );
                })}
              </View>
            ))}
            <Section title={formatDayLong(lang, day)} className="mt-margin">
              <Sheet>{dayItems.length ? rows(dayItems) : <Row title={t("noEvents")} last />}</Sheet>
            </Section>
          </>
        ) : null}

        {view === "week"
          ? week.map((d) => {
              const items = agendaOn(snap, d, t);
              return (
                <View key={d} className="mb-inset flex-row gap-item">
                  <Pressable accessibilityRole="button" onPress={() => { setDay(d); setView("day"); }} className="min-h-[52px] w-[52px] items-center justify-center rounded-control active:opacity-60" style={d === today ? { backgroundColor: c.primary } : { backgroundColor: c.secondary }}>
                    <Text className={cn("text-[11px] font-medium uppercase", d === today ? "text-primary-foreground" : "text-muted-foreground")}>{formatWeekday(lang, d).slice(0, 3)}</Text>
                    <Text className={cn("text-[20px] font-semibold", d === today ? "text-primary-foreground" : "text-foreground")}>{Number(d.slice(8))}</Text>
                  </Pressable>
                  <View className="flex-1">{items.length ? <Sheet>{rows(items)}</Sheet> : <View className="min-h-[52px] justify-center"><Muted>—</Muted></View>}</View>
                </View>
              );
            })
          : null}

        {view === "day" ? (
          dayItems.length ? (
            <Sheet>{rows(dayItems)}</Sheet>
          ) : (
            <View className="items-center py-pause">
              <Display size={22}>{t("noEvents")}</Display>
              <Pressable accessibilityRole="button" onPress={() => eventForm(home, form.open, undefined, day)} className="mt-inset min-h-[48px] justify-center rounded-full bg-primary px-margin active:opacity-80">
                <Text className="text-[17px] font-semibold text-primary-foreground">{t("newEvent")}</Text>
              </Pressable>
            </View>
          )
        ) : null}
      </Page>
      {form.element}
    </>
  );
}
