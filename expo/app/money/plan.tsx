import { View } from "react-native";

import { Empty, Muted, Page, PrimaryButton, Row, Section, Sheet } from "@/components/app";
import { useForm } from "@/components/form";
import { createAccount, createRecurring, deleteAccount, deleteRecurring, updateAccount, updateRecurring } from "@/lib/api.gen";
import { accountBalance, formatSEK } from "@/lib/finance";
import { formHelpers as h } from "@/lib/forms";
import { formatFull } from "@/lib/i18n";
import { useHome } from "@/lib/store";

export default function Plan() {
  const home = useHome();
  const { t, lang, snap, txs, today, run } = home;
  const form = useForm();

  const ruleForm = (existing?: (typeof snap.recurring)[number]) =>
    form.open({
      title: t(existing ? "editRepeating" : "newRepeating"),
      fields: [
        { key: "kind", label: t("type"), type: "choice", required: true, options: [{ value: "expense", label: t("expense") }, { value: "income", label: t("income") }, { value: "bill", label: t("bill") }] },
        { key: "name", label: t("name"), type: "text", required: true },
        { key: "amount", label: t("amount"), type: "money", required: true },
        { key: "frequency", label: t("frequency"), type: "choice", required: true, options: (["weekly", "monthly", "yearly"] as const).map((f) => ({ value: f, label: t(`f_${f}`) })) },
        { key: "nextOn", label: t("nextOn"), type: "date", required: true },
        { key: "expenseCategory", label: t("category"), type: "choice", nullable: true, options: h.categoryOptions(home, "expense"), show: (v) => v["kind"] !== "income" },
        { key: "incomeCategory", label: t("category"), type: "choice", nullable: true, options: h.categoryOptions(home, "income"), show: (v) => v["kind"] === "income" },
        ...(snap.accounts.length ? [{ key: "account", label: t("account"), type: "choice" as const, nullable: true, placeholder: t("noAccount"), options: h.accountOptions(home) }] : []),
        { key: "who", label: t("who"), type: "choice", required: true, options: h.scopeOptions(home), show: (v) => v["kind"] !== "bill" },
        { key: "active", label: t("active"), type: "toggle" },
      ],
      initial: {
        kind: existing?.kind ?? "expense", name: existing?.name ?? "", amount: existing?.amountMinor, frequency: existing?.frequency ?? "monthly", nextOn: existing?.nextOn ?? today,
        expenseCategory: existing && existing.kind !== "income" ? existing.categoryId : null, incomeCategory: existing?.kind === "income" ? existing.categoryId : null,
        account: existing?.accountId ?? null, who: h.scopeValue(existing), active: existing?.active ?? true,
      },
      onSubmit: (v) => {
        const kind = v["kind"] === "income" ? ("income" as const) : v["kind"] === "bill" ? ("bill" as const) : ("expense" as const);
        const body = {
          kind, name: h.str(v["name"]), amountMinor: h.num(v["amount"]), frequency: (v["frequency"] === "weekly" || v["frequency"] === "yearly" ? v["frequency"] : "monthly") as "weekly" | "monthly" | "yearly",
          nextOn: h.str(v["nextOn"]), categoryId: h.strOrNull(kind === "income" ? v["incomeCategory"] : v["expenseCategory"]), accountId: h.strOrNull(v["account"]),
          active: v["active"] === true, ...(kind === "bill" ? { scope: "shared" as const, ownerUserId: null } : h.scopeOf(v["who"])),
        };
        return run(() => (existing ? updateRecurring({ id: existing.id, ...body }) : createRecurring(body)));
      },
      onDelete: existing ? () => run(() => deleteRecurring({ id: existing.id }), t("deleted")) : undefined,
    });

  const accountForm = (existing?: (typeof snap.accounts)[number]) =>
    form.open({
      title: t(existing ? "editAccount" : "newAccount"),
      fields: [
        { key: "name", label: t("name"), type: "text", required: true },
        { key: "opening", label: t("openingBalance"), type: "money", signed: true },
      ],
      initial: { name: existing?.name ?? "", opening: existing?.openingBalanceMinor ?? undefined },
      onSubmit: (v) => {
        const body = { name: h.str(v["name"]), openingBalanceMinor: h.num(v["opening"]) };
        return run(() => (existing ? updateAccount({ id: existing.id, ...body }) : createAccount(body)));
      },
      onDelete: existing ? () => run(() => deleteAccount({ id: existing.id }), t("deleted")) : undefined,
    });

  return (
    <>
      <Page tab={false}>
        <Section title={t("repeating")} className="mt-0">
          {snap.recurring.length === 0 ? (
            <Empty icon="arrow.triangle.2.circlepath" title={t("noRepeating")} body={t("noRepeatingBody")} />
          ) : (
            <Sheet>
              {snap.recurring.map((r, i) => (
                <Row
                  key={r.id}
                  title={r.name}
                  detail={`${t(r.kind === "income" ? "income" : r.kind === "bill" ? "bill" : "expense")} · ${t(r.frequency === "weekly" ? "f_weekly" : r.frequency === "yearly" ? "f_yearly" : "f_monthly")} · ${r.active ? `${t("nextOn")} ${formatFull(lang, r.nextOn)}` : "—"}`}
                  value={formatSEK(r.kind === "income" ? r.amountMinor : -r.amountMinor)}
                  valueTone={!r.active ? "muted" : r.kind === "income" ? "good" : "plain"}
                  onPress={() => ruleForm(r)}
                  last={i === snap.recurring.length - 1}
                />
              ))}
            </Sheet>
          )}
          <View className="h-item" />
          <PrimaryButton tone="quiet" label={t("newRepeating")} onPress={() => ruleForm()} />
        </Section>

        <Section title={t("accounts")}>
          {snap.accounts.length === 0 ? (
            <Muted className="mb-item">{t("noAccountsBody")}</Muted>
          ) : (
            <Sheet className="mb-item">
              {snap.accounts.map((a, i) => (
                <Row key={a.id} title={a.name} detail={t("balance")} value={formatSEK(accountBalance(a.id, a.openingBalanceMinor, txs))} onPress={() => accountForm(a)} last={i === snap.accounts.length - 1} />
              ))}
            </Sheet>
          )}
          <PrimaryButton tone="quiet" label={t("newAccount")} onPress={() => accountForm()} />
        </Section>
      </Page>
      {form.element}
    </>
  );
}
