import { View } from "react-native";

import { Dot, Page, PrimaryButton, Row, Section, Sheet } from "@/components/app";
import { useForm } from "@/components/form";
import { createCategory, deleteCategory, updateCategory } from "@/lib/api.gen";
import { formatSEK } from "@/lib/finance";
import { CATEGORY_COLORS, formHelpers as h } from "@/lib/forms";
import { categoryName, useHome } from "@/lib/store";

export default function Categories() {
  const { t, snap, run } = useHome();
  const form = useForm();
  const open = (kind: "income" | "expense", existing?: (typeof snap.categories)[number]) =>
    form.open({
      title: t(existing ? "editCategory" : "newCategory"),
      fields: [
        { key: "name", label: t("name"), type: "text", required: true },
        { key: "color", label: t("color"), type: "choice", required: true, options: CATEGORY_COLORS.map((c) => ({ value: c, label: " ", color: c })) },
        ...(kind === "expense" ? [{ key: "budget", label: t("budget"), type: "money" as const }] : []),
      ],
      initial: { name: existing ? categoryName(t, existing) : "", color: existing?.color ?? CATEGORY_COLORS[0], budget: existing?.monthlyBudgetMinor ?? undefined },
      onSubmit: (v) => {
        const body = { name: h.str(v["name"]), color: h.str(v["color"]) || "#5f7a61", monthlyBudgetMinor: kind === "expense" ? h.numOrNull(v["budget"]) : null };
        return run(() => (existing ? updateCategory({ id: existing.id, ...body }) : createCategory({ kind, ...body })));
      },
      onDelete: existing ? () => run(() => deleteCategory({ id: existing.id }), t("deleted")) : undefined,
    });
  return (
    <>
      <Page tab={false}>
        {(["expense", "income"] as const).map((kind, n) => {
          const rows = snap.categories.filter((k) => k.kind === kind);
          return (
            <Section key={kind} title={t(kind === "expense" ? "expenses" : "income")} className={n === 0 ? "mt-0" : undefined}>
              <Sheet>
                {rows.map((k, i) => (
                  <Row key={k.id} title={categoryName(t, k)} detail={k.monthlyBudgetMinor ? t("budget") : undefined} value={k.monthlyBudgetMinor ? formatSEK(k.monthlyBudgetMinor, { decimals: false }) : undefined} lead={<Dot color={k.color} />} onPress={() => open(kind, k)} last={i === rows.length - 1} />
                ))}
              </Sheet>
              <View className="h-item" />
              <PrimaryButton tone="quiet" label={t("newCategory")} onPress={() => open(kind)} />
            </Section>
          );
        })}
      </Page>
      {form.element}
    </>
  );
}
