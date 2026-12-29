import { useMemo, useState } from "react";
import { KeyboardAvoidingView, Platform, Text, TextInput, View } from "react-native";

import { Display, Muted, Page, PrimaryButton, Row, Section, Sheet } from "@/components/app";
import { useToast } from "@/components/ui/Toast";
import { importTransactions } from "@/lib/api.gen";
import { canPickFiles, pickFile, shareText } from "@/lib/files";
import { formatSEK, parseCsv, toCsv } from "@/lib/finance";
import { formatDay } from "@/lib/i18n";
import { categoryName, useHome } from "@/lib/store";
import { useThemeColors } from "@/lib/theme";

export default function ImportExport() {
  const { t, lang, snap, txs, today, run } = useHome();
  const c = useThemeColors();
  const toast = useToast();
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const parsed = useMemo(() => parseCsv(text), [text]);

  const exportAll = async () => {
    const csv = toCsv(txs, {
      category: (id) => { const k = snap.categories.find((x) => x.id === id); return k ? categoryName(t, k) : ""; },
      account: (id) => snap.accounts.find((a) => a.id === id)?.name ?? "",
    });
    try {
      await shareText(`ourhome-${today}.csv`, csv);
      toast.show({ message: t("exported") });
    } catch {
      toast.show({ message: t("pickerMissing") });
    }
  };
  const choose = async () => {
    try {
      const file = await pickFile(["text/csv", "text/comma-separated-values", "text/plain", "*/*"]);
      if (file) setText(await (await fetch(file.uri)).text());
    } catch {
      toast.show({ message: t("openFailed") });
    }
  };
  const doImport = async () => {
    const lower = (s: string) => s.trim().toLowerCase();
    const categoryId = (name: string, kind: string) => snap.categories.find((k) => k.kind === kind && lower(categoryName(t, k)) === lower(name))?.id ?? null;
    const accountId = (name: string) => snap.accounts.find((a) => lower(a.name) === lower(name))?.id ?? null;
    const rows = parsed.rows.map((r) => {
      const from = accountId(r.account);
      const to = accountId(r.toAccount);
      // Keep transfers as transfers. Missing accounts must be supplied rather than silently turning them into spending.
      const type = r.type;
      return { type, amountMinor: r.amountMinor, occurredOn: r.occurredOn, title: r.title, categoryId: type === "transfer" ? null : categoryId(r.category, type), accountId: from, toAccountId: type === "transfer" ? to : null, scope: r.scope, ownerUserId: r.scope === "personal" ? snap.me : null };
    });
    setBusy(true);
    let ok = true;
    for (let i = 0; i < rows.length && ok; i += 500) ok = await run(() => importTransactions({ rows: rows.slice(i, i + 500) }));
    setBusy(false);
    if (ok) {
      toast.show({ message: t("imported", { n: rows.length }) });
      setText("");
    }
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"}>
      <Page tab={false}>
        <Display size={28}>{t("exportCsv")}</Display>
        <Muted className="mb-inset mt-stack">{txs.length} {t("transactions").toLowerCase()}</Muted>
        <PrimaryButton tone="quiet" label={t("exportCsv")} onPress={() => void exportAll()} />

        <View className="h-group" />
        <Display size={28}>{t("importTitle")}</Display>
        <Muted className="mb-inset mt-stack">{t("importBody")}</Muted>
        {canPickFiles ? <PrimaryButton tone="quiet" label={t("chooseFile")} onPress={() => void choose()} /> : <Muted>{t("pickerMissing")}</Muted>}
        <TextInput
          accessibilityLabel={t("importTitle")}
          value={text}
          onChangeText={setText}
          multiline
          autoCapitalize="none"
          autoCorrect={false}
          textAlignVertical="top"
          placeholder={"date,amount,title\n2026-12-01,-9500,Hyra"}
          placeholderTextColor={c.mutedForeground}
          className="mt-item min-h-[140px] rounded-control bg-input p-inset text-[15px] text-foreground"
        />
        {text.trim() && parsed.rows.length === 0 ? <Text className="mt-stack text-[15px] text-destructive">{t("nothingToImport")}</Text> : null}
        {parsed.skipped > 0 && parsed.rows.length > 0 ? <Muted className="mt-stack">{t("skippedN", { n: parsed.skipped })}</Muted> : null}
        {parsed.rows.length > 0 ? (
          <Section title={`${parsed.rows.length}`} className="mt-margin">
            <Sheet>
              {parsed.rows.slice(0, 5).map((r, i, all) => (
                <Row key={i} title={r.title || r.category || t(r.type === "income" ? "income" : r.type === "transfer" ? "transfer" : "expense")} detail={formatDay(lang, r.occurredOn)} value={formatSEK(r.type === "income" ? r.amountMinor : -r.amountMinor)} valueTone={r.type === "income" ? "good" : "plain"} last={i === all.length - 1} />
              ))}
            </Sheet>
            <View className="h-inset" />
            <PrimaryButton label={t("importN", { n: parsed.rows.length })} busy={busy} onPress={() => void doImport()} />
          </Section>
        ) : null}
      </Page>
    </KeyboardAvoidingView>
  );
}
