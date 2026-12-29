import { useState } from "react";
import { Pressable, Text, View } from "react-native";

import { Display, Dot, IconButton, Muted, Page, Row, Section, Sheet } from "@/components/app";
import { SegmentedControl } from "@/components/native";
import { formatSEK, monthRange, monthsOfYear, spentByCategory, totals } from "@/lib/finance";
import { formatMonth, formatMonthShort } from "@/lib/i18n";
import { categoryName, useHome } from "@/lib/store";
import { useThemeColors } from "@/lib/theme";
import { addMonths, monthOf } from "@/lib/time";

export default function Reports() {
  const { t, lang, snap, txs, today } = useHome();
  const c = useThemeColors();
  const [mode, setMode] = useState<"month" | "year">("year");
  const [year, setYear] = useState(Number(today.slice(0, 4)));
  const [month, setMonth] = useState(monthOf(today));
  const [picked, setPicked] = useState<string | null>(null);

  const months = monthsOfYear(year).map((m) => ({ month: m, ...totals(txs, ...monthRange(m)) }));
  const peak = Math.max(1, ...months.map((m) => Math.max(m.income, m.expense)));
  const [from, to] = mode === "year" ? [`${year}-01-01`, `${year}-12-31`] : monthRange(month);
  const sum = totals(txs, from, to);
  const spent = [...spentByCategory(txs, from, to).entries()].sort((a, b) => b[1] - a[1]);
  const earned = [...spentByCategory(txs, from, to, "income").entries()].sort((a, b) => b[1] - a[1]);
  const shown = months.find((m) => m.month === picked);
  const kOf = (id: string | null) => snap.categories.find((k) => k.id === id);
  const step = (n: number) => (mode === "year" ? setYear(year + n) : setMonth(monthOf(addMonths(`${month}-01`, n))));

  return (
    <Page tab={false}>
      <SegmentedControl value={mode} onChange={setMode} options={[{ value: "year", label: t("yearly") }, { value: "month", label: t("month") }]} />
      <View className="my-inset flex-row items-center">
        <IconButton name="chevron.left" label="−1" onPress={() => step(-1)} />
        <Text className="flex-1 text-center text-[17px] font-semibold capitalize text-foreground">{mode === "year" ? String(year) : formatMonth(lang, month)}</Text>
        <IconButton name="chevron.right" label="+1" onPress={() => step(1)} />
      </View>

      <Muted>{t("net")}</Muted>
      <Display size={44} className={sum.balance < 0 ? "text-destructive" : "text-primary"} adjustsFontSizeToFit numberOfLines={1}>
        {formatSEK(sum.balance, { decimals: false })}
      </Display>
      <View className="mt-stack flex-row gap-group">
        <View>
          <Muted className="text-[13px]">{t("income")}</Muted>
          <Text className="text-[17px] font-medium text-foreground" style={{ fontVariant: ["tabular-nums"] }}>{formatSEK(sum.income, { decimals: false })}</Text>
        </View>
        <View>
          <Muted className="text-[13px]">{t("expenses")}</Muted>
          <Text className="text-[17px] font-medium text-foreground" style={{ fontVariant: ["tabular-nums"] }}>{formatSEK(sum.expense, { decimals: false })}</Text>
        </View>
      </View>

      {mode === "year" ? (
        <Section title={t("monthly")}>
          <Sheet className="p-inset">
            <View className="h-[150px] flex-row items-end gap-inline">
              {months.map((m) => (
                <Pressable
                  key={m.month}
                  accessibilityRole="button"
                  accessibilityLabel={`${formatMonth(lang, m.month)}: ${t("income")} ${formatSEK(m.income)}, ${t("expenses")} ${formatSEK(m.expense)}`}
                  onPress={() => setPicked(picked === m.month ? null : m.month)}
                  className="h-[150px] flex-1 flex-row items-end justify-center gap-[2px] active:opacity-70"
                  style={{ opacity: picked && picked !== m.month ? 0.4 : 1 }}
                >
                  <View style={{ flex: 1, maxWidth: 9, height: Math.max(2, (m.income / peak) * 150), backgroundColor: c.primary, borderRadius: 3 }} />
                  <View style={{ flex: 1, maxWidth: 9, height: Math.max(2, (m.expense / peak) * 150), backgroundColor: c.mutedForeground, borderRadius: 3 }} />
                </Pressable>
              ))}
            </View>
            <View className="mt-stack flex-row gap-inline">
              {months.map((m) => (
                <Text key={m.month} numberOfLines={1} className="flex-1 text-center text-[11px] text-muted-foreground">{formatMonthShort(lang, m.month).slice(0, 1).toUpperCase()}</Text>
              ))}
            </View>
            <View className="mt-item flex-row items-center gap-inset">
              <View className="flex-row items-center gap-inline"><Dot color={c.primary} size={10} /><Muted className="text-[13px]">{t("income")}</Muted></View>
              <View className="flex-row items-center gap-inline"><Dot color={c.mutedForeground} size={10} /><Muted className="text-[13px]">{t("expenses")}</Muted></View>
            </View>
            {shown ? (
              <View className="mt-item rounded-control bg-secondary p-item">
                <Text className="text-[15px] font-semibold capitalize text-foreground">{formatMonth(lang, shown.month)}</Text>
                <Muted style={{ fontVariant: ["tabular-nums"] }}>{t("income")} {formatSEK(shown.income)} · {t("expenses")} {formatSEK(shown.expense)} · {t("net")} {formatSEK(shown.balance)}</Muted>
              </View>
            ) : null}
          </Sheet>
          <Sheet className="mt-item">
            {months.map((m, i) => (
              <Row key={m.month} title={formatMonth(lang, m.month)} detail={`+${formatSEK(m.income, { decimals: false })}  −${formatSEK(m.expense, { decimals: false })}`} value={formatSEK(m.balance, { decimals: false })} valueTone={m.balance < 0 ? "bad" : m.balance > 0 ? "good" : "muted"} last={i === 11} onPress={() => { setMonth(m.month); setMode("month"); }} />
            ))}
          </Sheet>
        </Section>
      ) : null}

      {(
        [
          [t("expenses"), spent, sum.expense],
          [t("income"), earned, sum.income],
        ] as const
      ).map(([title, rows, total]) => (
        <Section key={title} title={`${title} · ${t("byCategory")}`}>
          {rows.length === 0 ? (
            <Muted>—</Muted>
          ) : (
            <Sheet>
              {rows.map(([id, amount], i) => (
                <Row key={id ?? "none"} title={categoryName(t, kOf(id))} detail={`${Math.round((amount / Math.max(total, 1)) * 100)} %`} value={formatSEK(amount, { decimals: false })} lead={<Dot color={kOf(id)?.color ?? c.mutedForeground} />} last={i === rows.length - 1} />
              ))}
            </Sheet>
          )}
        </Section>
      ))}
    </Page>
  );
}
