import { Text, View } from "react-native";

import { Bar, Display, Icon, Muted, Page, PrimaryButton, Row, Section, Sheet } from "@/components/app";
import { useForm } from "@/components/form";
import { createFamilyDate, createFamilyMember, deleteFamilyDate, deleteFamilyMember, updateFamilyDate, updateFamilyMember, updateHousehold } from "@/lib/api.gen";
import { formHelpers as h, noteForm } from "@/lib/forms";
import { formatDay, formatFull } from "@/lib/i18n";
import { useHome } from "@/lib/store";
import { useThemeColors } from "@/lib/theme";
import { ageOn, diffDays, nextYearly, pregnancyWeek } from "@/lib/time";

export default function Family() {
  const home = useHome();
  const { t, lang, snap, today, run } = home;
  const c = useThemeColors();
  const form = useForm();
  const due = snap.household.pregnancyDueOn;
  const preg = due ? pregnancyWeek(due, today) : null;
  const dates = snap.dates.filter((d) => d.kind === "date").map((d) => ({ ...d, next: d.yearly ? nextYearly(d.onDate, today) : d.onDate })).sort((a, b) => a.next.localeCompare(b.next));
  const milestones = snap.dates.filter((d) => d.kind === "milestone").sort((a, b) => b.onDate.localeCompare(a.onDate));
  const notes = snap.notes.filter((n) => n.kind === "family");
  const who = (id: string | null) => snap.family.find((m) => m.id === id)?.name;

  const personForm = (existing?: (typeof snap.family)[number]) =>
    form.open({
      title: t(existing ? "editPerson" : "addPerson"),
      fields: [
        { key: "name", label: t("name"), type: "text", required: true },
        ...(existing?.userId ? [] : [{ key: "relation", label: t("relation"), type: "choice" as const, required: true, options: [{ value: "child", label: t("child") }, { value: "adult", label: t("adult") }] }]),
        { key: "birthOn", label: t("birthday"), type: "date", nullable: true },
        { key: "notes", label: t("notes"), type: "multiline" },
      ],
      initial: { name: existing?.name ?? "", relation: existing?.relation ?? "child", birthOn: existing?.birthOn ?? null, notes: existing?.notes ?? "" },
      onSubmit: (v) => {
        const body = { name: h.str(v["name"]), relation: v["relation"] === "adult" || existing?.userId ? ("adult" as const) : ("child" as const), birthOn: h.strOrNull(v["birthOn"]), notes: h.str(v["notes"]) };
        return run(() => (existing ? updateFamilyMember({ id: existing.id, ...body }) : createFamilyMember(body)));
      },
      onDelete: existing && !existing.userId ? () => run(() => deleteFamilyMember({ id: existing.id }), t("deleted")) : undefined,
    });
  const dateForm = (kind: "date" | "milestone", existing?: (typeof snap.dates)[number]) =>
    form.open({
      title: kind === "milestone" ? t("milestone") : t(existing ? "editDate" : "newDate"),
      fields: [
        { key: "title", label: t("title"), type: "text", required: true },
        { key: "onDate", label: t("date"), type: "date", required: true },
        { key: "member", label: t("person"), type: "choice", nullable: true, placeholder: t("everyone"), options: snap.family.map((m) => ({ value: m.id, label: m.name })) },
        ...(kind === "date" ? [{ key: "yearly", label: t("everyYear"), type: "toggle" as const }] : []),
      ],
      initial: { title: existing?.title ?? "", onDate: existing?.onDate ?? today, member: existing?.memberId ?? null, yearly: existing?.yearly ?? false },
      onSubmit: (v) => {
        const body = { title: h.str(v["title"]), onDate: h.str(v["onDate"]), memberId: h.strOrNull(v["member"]), yearly: kind === "date" && v["yearly"] === true, kind };
        return run(() => (existing ? updateFamilyDate({ id: existing.id, ...body }) : createFamilyDate(body)));
      },
      onDelete: existing ? () => run(() => deleteFamilyDate({ id: existing.id }), t("deleted")) : undefined,
    });
  const dueForm = () =>
    form.open({
      title: t("pregnancy"),
      fields: [{ key: "due", label: t("dueOn"), type: "date", required: true }],
      initial: { due: due ?? today },
      onSubmit: (v) => run(() => updateHousehold({ pregnancyDueOn: h.strOrNull(v["due"]) })),
      onDelete: due ? () => run(() => updateHousehold({ pregnancyDueOn: null })) : undefined,
    });

  return (
    <>
      <Page tab={false}>
        <Section title={t("members")} className="mt-0">
          <Sheet>
            {snap.family.map((m, i) => {
              const next = m.birthOn ? nextYearly(m.birthOn, today) : null;
              return (
                <Row
                  key={m.id}
                  title={m.name}
                  detail={[t(m.relation === "adult" ? "adult" : "child"), m.birthOn ? t("yearsOld", { n: ageOn(m.birthOn, today) }) : null, next && m.birthOn ? `${formatDay(lang, next)} · ${t("turns", { n: ageOn(m.birthOn, next) })}` : null].filter(Boolean).join(" · ")}
                  lead={
                    <View className="h-[40px] w-[40px] items-center justify-center rounded-full bg-secondary">
                      <Text className="text-[17px] font-semibold text-primary">{m.name.slice(0, 1).toUpperCase()}</Text>
                    </View>
                  }
                  onPress={() => personForm(m)}
                  last={i === snap.family.length - 1}
                />
              );
            })}
          </Sheet>
          <View className="h-item" />
          <PrimaryButton tone="quiet" label={t("addPerson")} onPress={() => personForm()} />
        </Section>

        <Section title={t("pregnancy")} action={due ? t("edit") : undefined} onAction={dueForm}>
          {due && preg ? (
            <Sheet className="p-inset">
              <View className="flex-row items-baseline gap-stack">
                <Display size={40} className="text-primary">{t("pregWeek", { w: preg.week })}</Display>
                {preg.dayOfWeek ? <Muted>{t("pregDays", { d: preg.dayOfWeek })}</Muted> : null}
              </View>
              <Muted className="mb-item mt-inline">{t("trimester", { n: preg.week < 14 ? 1 : preg.week < 28 ? 2 : 3 })} · {t("daysToGo", { n: preg.daysLeft })}</Muted>
              <Bar value={(280 - diffDays(today, due)) / 280} />
              <Muted className="mt-stack text-[13px]">{t("dueOn")}: {formatFull(lang, due)}</Muted>
            </Sheet>
          ) : due ? (
            <Muted>{t("dueOn")}: {formatFull(lang, due)}</Muted>
          ) : (
            <PrimaryButton tone="quiet" label={t("addDueDate")} onPress={dueForm} />
          )}
        </Section>

        <Section title={t("importantDates")} action={t("add")} onAction={() => dateForm("date")}>
          {dates.length === 0 ? <Muted>{t("noDates")}</Muted> : (
            <Sheet>
              {dates.map((d, i) => (
                <Row key={d.id} title={d.title} detail={[who(d.memberId), d.yearly ? t("everyYear") : null].filter(Boolean).join(" · ") || undefined} value={formatFull(lang, d.next)} valueTone="muted" lead={<Icon name="calendar" color={c.primary} />} onPress={() => dateForm("date", d)} last={i === dates.length - 1} />
              ))}
            </Sheet>
          )}
        </Section>

        <Section title={t("milestones")} action={t("add")} onAction={() => dateForm("milestone")}>
          {milestones.length === 0 ? <Muted>{t("noMilestones")}</Muted> : (
            <Sheet>
              {milestones.map((d, i) => (
                <Row key={d.id} title={d.title} detail={who(d.memberId)} value={formatFull(lang, d.onDate)} valueTone="muted" lead={<Icon name="star" color={c.primary} />} onPress={() => dateForm("milestone", d)} last={i === milestones.length - 1} />
              ))}
            </Sheet>
          )}
        </Section>

        <Section title={t("familyNotes")} action={t("add")} onAction={() => noteForm(home, form.open, "family")}>
          {notes.length === 0 ? <Muted>{t("noNotes")}</Muted> : (
            <Sheet>
              {notes.map((n, i) => (
                <Row key={n.id} title={n.title} detail={n.body.replace(/\s+/g, " ") || undefined} onPress={() => noteForm(home, form.open, "family", n)} last={i === notes.length - 1} />
              ))}
            </Sheet>
          )}
        </Section>
      </Page>
      {form.element}
    </>
  );
}
