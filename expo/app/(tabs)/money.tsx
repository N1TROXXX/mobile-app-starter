import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useMemo, useState } from "react";
import { Pressable, ScrollView, Text, TextInput, View } from "react-native";

import { Bar, Check, Chip, Display, Dot, Empty, Icon, IconButton, Muted, Page, Row, Section, Sheet } from "@/components/app";
import { useForm } from "@/components/form";
import { SegmentedControl } from "@/components/native";
import { createGoal, deleteGoal, setBillPaid, updateGoal } from "@/lib/api.gen";
import { accountBalance, formatSEK, monthRange, spentByCategory, totals } from "@/lib/finance";
import { billForm, transactionForm } from "@/lib/forms";
import { formatDay, formatFull, formatMonth } from "@/lib/i18n";
import { categoryName, useHome } from "@/lib/store";
import { useThemeColors } from "@/lib/theme";
import { addMonths, diffDays, monthOf } from "@/lib/time";

type Tab = "month" | "transactions" | "bills" | "goals";
const PAGE = 60;

export default function Money() {
  const home = useHome();
  const { t, lang, snap, txs, today, run, nameOf } = home;
  const c = useThemeColors();
  const form = useForm();
  const params = useLocalSearchParams<{ tab?: string }>();
  const [tab, setTab] = useState<Tab>("month");
  const [month, setMonth] = useState(monthOf(today));
  const [query, setQuery] = useState("");
  const [type, setType] = useState("all");
  const [who, setWho] = useState("all");
  const [category, setCategory] = useState("all");
  const [period, setPeriod] = useState<"month" | "all">("month");
  const [limit, setLimit] = useState(PAGE);
  useEffect(() => {
    if (params.tab === "bills" || params.tab === "goals" || params.tab === "transactions") setTab(params.tab);
  }, [params.tab]);

  const [from, to] = monthRange(month);
  const sum = totals(txs, from, to);
  const categoryOf = useMemo(() => new Map(snap.categories.map((k) => [k.id, k])), [snap.categories]);
  const spent = spentByCategory(txs, from, to);
  const budgets = snap.categories.filter((k) => k.kind === "expense" && k.monthlyBudgetMinor);
  const breakdown = [...spent.entries()].sort((a, b) => b[1] - a[1]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return txs.filter((x) => {
      if (period === "month" && (x.occurredOn < from || x.occurredOn > to)) return false;
      if (type !== "all" && x.type !== type) return false;
      if (who === "shared" && x.scope !== "shared") return false;
      if (who !== "all" && who !== "shared" && x.ownerUserId !== who) return false;
      if (category !== "all" && x.categoryId !== category) return false;
      if (q && !`${x.title} ${categoryName(t, categoryOf.get(x.categoryId ?? ""))}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [txs, query, type, who, category, period, from, to, categoryOf, t]);
  const filtering = query !== "" || type !== "all" || who !== "all" || category !== "all";

  const unpaid = snap.bills.filter((b) => !b.paidOn).sort((a, b) => a.dueOn.localeCompare(b.dueOn));
  const paid = snap.bills.filter((b) => b.paidOn).sort((a, b) => (b.paidOn ?? "").localeCompare(a.paidOn ?? "")).slice(0, 30);

  const goalForm = (existing?: (typeof snap.goals)[number]) =>
    form.open({
      title: t(existing ? "editGoal" : "newGoal"),
      fields: [
        { key: "name", label: t("name"), type: "text", required: true },
        { key: "target", label: t("target"), type: "money", required: true },
        { key: "saved", label: t("savedSoFar"), type: "money" },
        { key: "targetOn", label: t("targetDate"), type: "date", nullable: true },
      ],
      initial: { name: existing?.name ?? "", target: existing?.targetMinor, saved: existing?.savedMinor ?? undefined, targetOn: existing?.targetOn ?? null },
      onSubmit: (v) => {
        const body = { name: String(v["name"]), targetMinor: Number(v["target"]), savedMinor: typeof v["saved"] === "number" ? v["saved"] : 0, targetOn: typeof v["targetOn"] === "string" ? v["targetOn"] : null };
        return run(() => (existing ? updateGoal({ id: existing.id, ...body }) : createGoal(body)));
      },
      onDelete: existing ? () => run(() => deleteGoal({ id: existing.id }), t("deleted")) : undefined,
    });
  const addToGoal = (goal: (typeof snap.goals)[number]) =>
    form.open({
      title: `${t("addMoney")} · ${goal.name}`,
      fields: [{ key: "amount", label: t("amount"), type: "money", required: true }],
      initial: {},
      onSubmit: (v) => run(() => updateGoal({ id: goal.id, savedMinor: goal.savedMinor + Number(v["amount"]) }), t("saved")),
    });

  const txRow = (x: (typeof txs)[number], last: boolean) => {
    const k = categoryOf.get(x.categoryId ?? "");
    const accountName = (id: string | null) => snap.accounts.find((a) => a.id === id)?.name ?? "";
    const title = x.title || (x.type === "transfer" ? t("transfer") : categoryName(t, k));
    const detail = [
      formatDay(lang, x.occurredOn),
      x.type === "transfer" ? `${accountName(x.accountId)} → ${accountName(x.toAccountId)}` : x.title ? categoryName(t, k) : null,
      x.scope === "personal" ? nameOf(x.ownerUserId) : null,
    ].filter(Boolean).join(" · ");
    return (
      <Row
        key={x.id}
        title={title}
        detail={detail}
        value={x.type === "income" ? formatSEK(x.amountMinor, { sign: true }) : x.type === "expense" ? formatSEK(-x.amountMinor) : formatSEK(x.amountMinor)}
        valueTone={x.type === "income" ? "good" : x.type === "transfer" ? "muted" : "plain"}
        lead={<Dot color={x.type === "transfer" ? c.mutedForeground : (k?.color ?? c.mutedForeground)} />}
        onPress={() => transactionForm(home, form.open, x)}
        last={last}
      />
    );
  };

  const monthNav = (
    <View className="mb-inset flex-row items-center">
      <IconButton name="chevron.left" label="−1" onPress={() => setMonth(monthOf(addMonths(`${month}-01`, -1)))} />
      <Pressable accessibilityRole="button" onPress={() => setMonth(monthOf(today))} className="min-h-[44px] flex-1 items-center justify-center active:opacity-60">
        <Text className="text-[17px] font-semibold capitalize text-foreground">{formatMonth(lang, month)}</Text>
      </Pressable>
      <IconButton name="chevron.right" label="+1" onPress={() => setMonth(monthOf(addMonths(`${month}-01`, 1)))} />
    </View>
  );

  return (
    <>
      <Page
        title={t("money")}
        actions={
          <IconButton
            tone="filled"
            name="plus"
            label={t("add")}
            onPress={() => (tab === "bills" ? billForm(home, form.open) : tab === "goals" ? goalForm() : transactionForm(home, form.open))}
          />
        }
      >
        <SegmentedControl
          value={tab}
          onChange={setTab}
          options={[
            { value: "month", label: t("month") },
            { value: "transactions", label: t("transactions") },
            { value: "bills", label: t("bills") },
            { value: "goals", label: t("goals") },
          ]}
        />
        <View className="h-inset" />

        {tab === "month" ? (
          <>
            {monthNav}
            <Muted>{t("net")}</Muted>
            <View className="flex-row items-baseline gap-stack">
              <Display size={48} className={sum.balance < 0 ? "text-destructive" : "text-primary"} adjustsFontSizeToFit numberOfLines={1}>
                {formatSEK(sum.balance, { decimals: false }).replace(/\u00a0kr$/, "")}
              </Display>
              <Display size={22} className="text-muted-foreground">kr</Display>
            </View>
            <View className="mt-inset gap-item">
              {(["income", "expense"] as const).map((k) => (
                <View key={k}>
                  <View className="mb-inline flex-row">
                    <Muted className="flex-1">{t(k === "income" ? "income" : "expenses")}</Muted>
                    <Text className="text-[15px] font-medium text-foreground" style={{ fontVariant: ["tabular-nums"] }}>{formatSEK(sum[k])}</Text>
                  </View>
                  <Bar value={sum[k] / Math.max(sum.income, sum.expense, 1)} color={k === "income" ? c.primary : c.mutedForeground} />
                </View>
              ))}
            </View>

            <Section title={t("budgets")} action={t("setBudget")} onAction={() => router.push("/money/categories")}>
              {budgets.length === 0 ? (
                <Muted>{t("noBudgetsBody")}</Muted>
              ) : (
                <Sheet className="gap-inset p-inset">
                  {budgets.map((k) => {
                    const used = spent.get(k.id) ?? 0;
                    const budget = k.monthlyBudgetMinor ?? 0;
                    const left = budget - used;
                    return (
                      <View key={k.id}>
                        <View className="mb-stack flex-row items-center gap-stack">
                          <Dot color={k.color} size={10} />
                          <Text className="flex-1 text-[17px] text-foreground">{categoryName(t, k)}</Text>
                          <Text className={left < 0 ? "text-[13px] font-medium text-destructive" : "text-[13px] text-muted-foreground"} style={{ fontVariant: ["tabular-nums"] }}>
                            {left < 0 ? t("budgetOver", { a: formatSEK(-left, { decimals: false }) }) : t("budgetLeft", { a: formatSEK(left, { decimals: false }) })}
                          </Text>
                        </View>
                        <Bar value={budget ? used / budget : 0} color={k.color} over={left < 0} />
                        <Muted className="mt-inline text-[13px]" style={{ fontVariant: ["tabular-nums"] }}>
                          {formatSEK(used, { decimals: false })} / {formatSEK(budget, { decimals: false })}
                        </Muted>
                      </View>
                    );
                  })}
                </Sheet>
              )}
            </Section>

            <Section title={t("byCategory")}>
              {breakdown.length === 0 ? (
                <Muted>{t("noSpending")}</Muted>
              ) : (
                <Sheet>
                  {breakdown.map(([id, amount], i) => {
                    const k = categoryOf.get(id ?? "");
                    return (
                      <Pressable key={id ?? "none"} accessibilityRole="button" onPress={() => { setCategory(id ?? "all"); setPeriod("month"); setTab("transactions"); }} className="px-inset py-item active:bg-secondary">
                        <View className="mb-stack flex-row items-center gap-stack">
                          <Dot color={k?.color ?? c.mutedForeground} size={10} />
                          <Text className="flex-1 text-[17px] text-foreground">{categoryName(t, k)}</Text>
                          <Muted className="text-[13px]">{Math.round((amount / Math.max(sum.expense, 1)) * 100)} %</Muted>
                          <Text className="min-w-[90px] text-right text-[15px] font-medium text-foreground" style={{ fontVariant: ["tabular-nums"] }}>{formatSEK(amount, { decimals: false })}</Text>
                        </View>
                        <Bar value={amount / Math.max(breakdown[0]?.[1] ?? 1, 1)} color={k?.color ?? c.mutedForeground} />
                        {i === breakdown.length - 1 ? null : <View className="mt-item h-hairline bg-border" />}
                      </Pressable>
                    );
                  })}
                </Sheet>
              )}
            </Section>

            {snap.accounts.length > 0 ? (
              <Section title={t("accounts")} action={t("edit")} onAction={() => router.push("/money/plan")}>
                <Sheet>
                  {snap.accounts.map((a, i) => (
                    <Row key={a.id} title={a.name} value={formatSEK(accountBalance(a.id, a.openingBalanceMinor, txs))} last={i === snap.accounts.length - 1} />
                  ))}
                </Sheet>
              </Section>
            ) : null}

            <Section title={t("money")}>
              <Sheet>
                {(
                  [
                    ["chart.bar", "reports", "/money/reports"],
                    ["arrow.triangle.2.circlepath", "repeating", "/money/plan"],
                    ["tag", "categories", "/money/categories"],
                    ["square.and.arrow.down", "importCsv", "/money/import"],
                  ] as const
                ).map(([icon, key, path], i, all) => (
                  <Row key={key} title={key === "repeating" ? `${t("repeating")} · ${t("accounts")}` : key === "categories" ? `${t("categories")} · ${t("budgets")}` : key === "importCsv" ? `${t("importCsv")} · ${t("exportCsv")}` : t(key)} lead={<Icon name={icon} color={c.primary} />} trailing={<Icon name="chevron.right" size={14} color={c.mutedForeground} />} onPress={() => router.push(path)} last={i === all.length - 1} />
                ))}
              </Sheet>
            </Section>
          </>
        ) : null}

        {tab === "transactions" ? (
          <>
            <View className="min-h-[48px] flex-row items-center gap-stack rounded-control bg-input px-inset">
              <Icon name="magnifyingglass" size={18} color={c.mutedForeground} />
              <TextInput accessibilityLabel={t("search")} value={query} onChangeText={(v) => { setQuery(v); setLimit(PAGE); }} placeholder={t("search")} placeholderTextColor={c.mutedForeground} autoCorrect={false} className="min-h-[48px] flex-1 text-[17px] text-foreground" />
            </View>
            {(
              [
                [[["month", formatMonth(lang, month)], ["all", t("all")]], period, (v: string) => setPeriod(v === "all" ? "all" : "month")],
                [[["all", t("all")], ["expense", t("expenses")], ["income", t("income")], ...(snap.accounts.length > 1 ? [["transfer", t("transfer")]] : [])], type, setType],
                [[["all", t("all")], ["shared", t("shared")], ...snap.members.map((m) => [m.userId, m.displayName])], who, setWho],
                [[["all", t("all")], ...snap.categories.map((k) => [k.id, categoryName(t, k)])], category, setCategory],
              ] as [string[][], string, (v: string) => void][]
            ).map(([options, value, onChange], i) => (
              <ScrollView key={i} horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -20, marginTop: 8 }} contentContainerStyle={{ paddingHorizontal: 20, gap: 8 }}>
                {options.map(([v = "", label = ""]) => (
                  <Chip key={v} label={label} selected={value === v} onPress={() => { onChange(v); setLimit(PAGE); }} />
                ))}
              </ScrollView>
            ))}
            <View className="mt-inset flex-row items-center">
              <Muted className="flex-1">{filtered.length} · {formatSEK(filtered.reduce((s, x) => s + (x.type === "income" ? x.amountMinor : x.type === "expense" ? -x.amountMinor : 0), 0))}</Muted>
              {filtering ? (
                <Pressable accessibilityRole="button" onPress={() => { setQuery(""); setType("all"); setWho("all"); setCategory("all"); }} className="min-h-[44px] justify-center active:opacity-60">
                  <Text className="text-[15px] font-medium text-primary">{t("clearFilters")}</Text>
                </Pressable>
              ) : null}
            </View>
            {filtered.length === 0 ? (
              txs.length === 0 ? <Empty icon="creditcard" title={t("noTransactions")} body={t("noTransactionsBody")} action={t("add")} onAction={() => transactionForm(home, form.open)} /> : <Empty icon="magnifyingglass" title={t("noMatches")} />
            ) : (
              <Sheet className="mt-stack">{filtered.slice(0, limit).map((x, i, all) => txRow(x, i === all.length - 1))}</Sheet>
            )}
            {filtered.length > limit ? (
              <Pressable accessibilityRole="button" onPress={() => setLimit(limit + PAGE)} className="mt-inset min-h-[48px] items-center justify-center rounded-full bg-secondary active:opacity-70">
                <Text className="text-[17px] font-medium text-foreground">{t("seeAll")} ({filtered.length - limit})</Text>
              </Pressable>
            ) : null}
          </>
        ) : null}

        {tab === "bills" ? (
          snap.bills.length === 0 ? (
            <Empty icon="doc.text" title={t("noBills")} body={t("noBillsBody")} action={t("newBill")} onAction={() => billForm(home, form.open)} />
          ) : (
            <>
              <Muted>{t("unpaid")}</Muted>
              <Display size={40}>{formatSEK(unpaid.reduce((s, b) => s + b.amountMinor, 0), { decimals: false })}</Display>
              <Section title={t("unpaid")} className="mt-margin">
                <Sheet>
                  {unpaid.length === 0 ? <Row title={t("noBills")} last /> : null}
                  {unpaid.map((b, i) => {
                    const days = diffDays(today, b.dueOn);
                    return (
                      <Row
                        key={b.id}
                        title={b.name}
                        detail={days < 0 ? `${t("overdue")} · ${formatFull(lang, b.dueOn)}` : `${t("dueDate")} ${formatFull(lang, b.dueOn)}`}
                        value={formatSEK(b.amountMinor)}
                        valueTone={days < 0 ? "bad" : "plain"}
                        last={i === unpaid.length - 1}
                        onPress={() => billForm(home, form.open, b)}
                        lead={<Check checked={false} label={`${t("markPaid")}: ${b.name}`} onPress={() => void run(() => setBillPaid({ id: b.id, paidOn: today }))} />}
                      />
                    );
                  })}
                </Sheet>
                <Muted className="mt-stack text-[13px]">{t("billPaidNote")}</Muted>
              </Section>
              {paid.length > 0 ? (
                <Section title={t("paid")}>
                  <Sheet>
                    {paid.map((b, i) => (
                      <Row key={b.id} title={b.name} struck detail={t("paidOn", { d: formatDay(lang, b.paidOn ?? today) })} value={formatSEK(b.amountMinor)} valueTone="muted" last={i === paid.length - 1} onPress={() => billForm(home, form.open, b)} lead={<Check checked label={`${t("markUnpaid")}: ${b.name}`} onPress={() => void run(() => setBillPaid({ id: b.id, paidOn: null }))} />} />
                    ))}
                  </Sheet>
                </Section>
              ) : null}
            </>
          )
        ) : null}

        {tab === "goals" ? (
          snap.goals.length === 0 ? (
            <Empty icon="leaf" title={t("noGoals")} body={t("noGoalsBody")} action={t("newGoal")} onAction={() => goalForm()} />
          ) : (
            <View className="gap-item">
              {snap.goals.map((g) => {
                const share = g.targetMinor ? g.savedMinor / g.targetMinor : 0;
                return (
                  <Sheet key={g.id} className="p-inset">
                    <Pressable accessibilityRole="button" onPress={() => goalForm(g)} className="active:opacity-70">
                      <View className="flex-row items-center">
                        <Text className="flex-1 text-[17px] font-medium text-foreground">{g.name}</Text>
                        <Muted className="text-[13px]">{share >= 1 ? t("goalReached") : `${Math.floor(share * 100)} %`}</Muted>
                      </View>
                      <View className="mb-item mt-inline flex-row items-baseline gap-stack">
                        <Display size={28}>{formatSEK(g.savedMinor, { decimals: false })}</Display>
                        <Muted>{t("ofTarget", { a: formatSEK(g.targetMinor, { decimals: false }) })}</Muted>
                      </View>
                      <Bar value={share} />
                      {g.targetOn ? <Muted className="mt-stack text-[13px]">{t("targetDate")}: {formatFull(lang, g.targetOn)}</Muted> : null}
                    </Pressable>
                    <Pressable accessibilityRole="button" onPress={() => addToGoal(g)} className="mt-item min-h-[44px] items-center justify-center rounded-full bg-secondary active:opacity-70">
                      <Text className="text-[15px] font-medium text-primary">{t("addMoney")}</Text>
                    </Pressable>
                  </Sheet>
                );
              })}
            </View>
          )
        ) : null}
      </Page>
      {form.element}
    </>
  );
}
