import { router } from "expo-router";
import { Pressable, Text, View } from "react-native";

import { Bar, Check, Display, Dot, Icon, IconButton, Muted, Page, Row, Section, Sheet } from "@/components/app";
import { useForm } from "@/components/form";
import { agendaBetween } from "@/lib/agenda";
import { setBillPaid, setTaskDone, updateShoppingItem } from "@/lib/api.gen";
import { formatSEK, monthRange, totals } from "@/lib/finance";
import { EVENT_COLORS, eventForm, itemForm, taskForm, transactionForm } from "@/lib/forms";
import { formatDay, formatDayLong } from "@/lib/i18n";
import { listName, useHome } from "@/lib/store";
import { useThemeColors } from "@/lib/theme";
import { addDays, diffDays, monthOf, nowClock } from "@/lib/time";

export default function Home() {
  const home = useHome();
  const { t, lang, snap, txs, today, run, patch, nameOf } = home;
  const c = useThemeColors();
  const form = useForm();
  const [from, to] = monthRange(monthOf(today));
  const month = totals(txs, from, to);
  const hour = Number(nowClock().slice(0, 2));
  const me = snap.members.find((m) => m.userId === snap.me);
  const greeting = t(hour < 10 ? "goodMorning" : hour < 18 ? "goodDay" : "goodEvening");

  const bills = snap.bills.filter((b) => !b.paidOn && b.dueOn <= addDays(today, 30)).sort((a, b) => a.dueOn.localeCompare(b.dueOn));
  const agenda = agendaBetween(snap, today, 7, t).slice(0, 5);
  const open = snap.items.filter((i) => !i.checkedAt);
  const tasks = snap.tasks
    .filter((k) => !k.doneAt)
    .sort((a, b) => (a.dueOn ?? "9999").localeCompare(b.dueOn ?? "9999"))
    .slice(0, 4);
  const firstList = snap.lists[0];
  const relDay = (day: string) => (day === today ? t("today") : day === addDays(today, 1) ? t("tomorrow") : formatDay(lang, day));

  const quick: { label: string; icon: "creditcard" | "checklist" | "calendar" | "cart"; onPress: () => void }[] = [
    { label: t("expense"), icon: "creditcard", onPress: () => transactionForm(home, form.open) },
    { label: t("item"), icon: "cart", onPress: () => firstList && itemForm(home, form.open, firstList.id) },
    { label: t("task"), icon: "checklist", onPress: () => taskForm(home, form.open) },
    { label: t("event"), icon: "calendar", onPress: () => eventForm(home, form.open) },
  ];

  return (
    <>
      <Page
        eyebrow={formatDayLong(lang, today)}
        title={me?.displayName ? `${greeting}, ${me.displayName}` : greeting}
        actions={<IconButton name="gearshape" label={t("settings")} onPress={() => router.push("/settings")} />}
      >
        <Pressable accessibilityRole="button" accessibilityLabel={`${t("leftThisMonth")} ${formatSEK(month.balance)}`} onPress={() => router.push("/money")} className="mt-stack active:opacity-70">
          <Muted>{t("leftThisMonth")}</Muted>
          <View className="flex-row items-baseline gap-stack">
            <Display size={56} className={month.balance < 0 ? "text-destructive" : "text-primary"} adjustsFontSizeToFit numberOfLines={1}>
              {formatSEK(month.balance, { decimals: false }).replace(/\u00a0kr$/, "")}
            </Display>
            <Display size={22} className="text-muted-foreground">
              kr
            </Display>
          </View>
          <View className="mt-item flex-row gap-group">
            <View>
              <Muted className="text-[13px]">{t("income")}</Muted>
              <Text className="text-[17px] font-medium text-foreground" style={{ fontVariant: ["tabular-nums"] }}>{formatSEK(month.income, { decimals: false })}</Text>
            </View>
            <View>
              <Muted className="text-[13px]">{t("expenses")}</Muted>
              <Text className="text-[17px] font-medium text-foreground" style={{ fontVariant: ["tabular-nums"] }}>{formatSEK(month.expense, { decimals: false })}</Text>
            </View>
          </View>
        </Pressable>

        <View className="mt-group flex-row gap-stack">
          {quick.map((q) => (
            <Pressable key={q.label} accessibilityRole="button" accessibilityLabel={`${t("add")}: ${q.label}`} onPress={q.onPress} className="min-h-[68px] flex-1 items-center justify-center gap-inline rounded-control bg-secondary active:opacity-70">
              <Icon name={q.icon} size={22} color={c.primary} />
              <Text numberOfLines={1} className="text-[13px] font-medium text-foreground">{q.label}</Text>
            </Pressable>
          ))}
        </View>

        <Section title={t("upcomingBills")} action={t("seeAll")} onAction={() => router.push({ pathname: "/money", params: { tab: "bills" } })}>
          <Sheet>
            {bills.length === 0 ? (
              <Row title={t("noBills")} last lead={<Icon name="checkmark.circle" color={c.primary} />} />
            ) : (
              bills.slice(0, 4).map((b, i, all) => {
                const days = diffDays(today, b.dueOn);
                return (
                  <Row
                    key={b.id}
                    title={b.name}
                    detail={days < 0 ? `${t("overdue")} · ${formatDay(lang, b.dueOn)}` : days === 0 ? t("today") : `${formatDay(lang, b.dueOn)} · ${t("dueIn", { n: days })}`}
                    value={formatSEK(b.amountMinor)}
                    valueTone={days < 0 ? "bad" : "plain"}
                    last={i === all.length - 1}
                    lead={<Check checked={false} label={`${t("markPaid")}: ${b.name}`} onPress={() => void run(() => setBillPaid({ id: b.id, paidOn: today }), `${b.name} · ${t("paid")}`)} />}
                  />
                );
              })
            )}
          </Sheet>
        </Section>

        <Section title={t("comingUp")} action={t("calendar")} onAction={() => router.push("/calendar")}>
          <Sheet>
            {agenda.length === 0 ? (
              <Row title={t("nothingPlanned")} last />
            ) : (
              agenda.map((a, i) => (
                <Row
                  key={a.id}
                  title={a.title}
                  detail={`${relDay(a.day)}${a.startTime ? ` · ${a.startTime}` : ""}${a.ownerUserId ? ` · ${nameOf(a.ownerUserId)}` : ""}`}
                  last={i === agenda.length - 1}
                  lead={<Dot color={EVENT_COLORS[a.category] ?? "#7d857c"} />}
                  onPress={a.event ? () => eventForm(home, form.open, a.event ?? undefined) : undefined}
                />
              ))
            )}
          </Sheet>
        </Section>

        <Section title={t("toBuy")} action={t("shopping")} onAction={() => router.push("/shopping")}>
          <Sheet>
            {snap.lists.map((l, i) => {
              const items = snap.items.filter((it) => it.listId === l.id);
              const done = items.filter((it) => it.checkedAt).length;
              return (
                <View key={l.id}>
                  <Pressable accessibilityRole="button" onPress={() => router.push({ pathname: "/shopping", params: { list: l.id } })} className="px-inset py-item active:bg-secondary">
                    <View className="mb-stack flex-row items-center">
                      <Text className="flex-1 text-[17px] text-foreground">{listName(t, l)}</Text>
                      <Muted className="text-[13px]">{items.length === 0 ? "—" : t("ofItems", { a: done, b: items.length })}</Muted>
                    </View>
                    <Bar value={items.length ? done / items.length : 0} />
                  </Pressable>
                  {i === snap.lists.length - 1 ? null : <View className="ml-inset h-hairline bg-border" />}
                </View>
              );
            })}
            {open.slice(0, 3).map((it) => (
              <View key={it.id}>
                <View className="ml-inset h-hairline bg-border" />
                <Row
                  title={it.name}
                  detail={it.quantity !== 1 ? `× ${String(it.quantity).replace(".", ",")}` : undefined}
                  last
                  lead={
                    <Check
                      checked={false}
                      label={`${t("bought")}: ${it.name}`}
                      onPress={() => {
                        patch((s) => ({ ...s, items: s.items.map((x) => (x.id === it.id ? { ...x, checkedAt: new Date().toISOString() } : x)) }));
                        void run(() => updateShoppingItem({ id: it.id, checked: true }));
                      }}
                    />
                  }
                />
              </View>
            ))}
          </Sheet>
        </Section>

        <Section title={t("toDo")} action={t("tasks")} onAction={() => router.push("/tasks")}>
          <Sheet>
            {tasks.length === 0 ? (
              <Row title={t("nothingToDo")} last />
            ) : (
              tasks.map((k, i) => (
                <Row
                  key={k.id}
                  title={k.title}
                  detail={[k.dueOn ? (k.dueOn < today ? `${t("overdue")} · ${formatDay(lang, k.dueOn)}` : relDay(k.dueOn)) : null, k.assigneeUserId ? nameOf(k.assigneeUserId) : null].filter(Boolean).join(" · ") || undefined}
                  last={i === tasks.length - 1}
                  onPress={() => taskForm(home, form.open, k)}
                  lead={
                    <Check
                      checked={false}
                      label={`${t("done")}: ${k.title}`}
                      onPress={() => {
                        patch((s) => ({ ...s, tasks: s.tasks.map((x) => (x.id === k.id ? { ...x, doneAt: new Date().toISOString() } : x)) }));
                        void run(() => setTaskDone({ id: k.id, done: true, today }));
                      }}
                    />
                  }
                />
              ))
            )}
          </Sheet>
        </Section>

        {snap.goals.length > 0 ? (
          <Section title={t("savings")} action={t("seeAll")} onAction={() => router.push({ pathname: "/money", params: { tab: "goals" } })}>
            <Sheet className="gap-inset p-inset">
              {snap.goals.map((g) => (
                <View key={g.id}>
                  <View className="mb-stack flex-row items-baseline">
                    <Text className="flex-1 text-[17px] text-foreground">{g.name}</Text>
                    <Muted className="text-[13px]" style={{ fontVariant: ["tabular-nums"] }}>
                      {formatSEK(g.savedMinor, { decimals: false })} {t("ofTarget", { a: formatSEK(g.targetMinor, { decimals: false }) })}
                    </Muted>
                  </View>
                  <Bar value={g.targetMinor ? g.savedMinor / g.targetMinor : 0} />
                </View>
              ))}
            </Sheet>
          </Section>
        ) : null}

        <Section title={snap.household.name}>
          <Sheet>
            <Row title={t("family")} lead={<Icon name="person.2" color={c.primary} />} onPress={() => router.push("/family")} trailing={<Icon name="chevron.right" size={14} color={c.mutedForeground} />} />
            <Row title={t("documents")} lead={<Icon name="folder" color={c.primary} />} onPress={() => router.push("/documents")} trailing={<Icon name="chevron.right" size={14} color={c.mutedForeground} />} last />
          </Sheet>
        </Section>
      </Page>
      {form.element}
    </>
  );
}
