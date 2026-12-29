import { useState } from "react";
import { ScrollView, View } from "react-native";

import { Check, Chip, Empty, IconButton, Page, Row, Sheet } from "@/components/app";
import { useForm } from "@/components/form";
import { SegmentedControl } from "@/components/native";
import { setTaskDone } from "@/lib/api.gen";
import { noteForm, taskForm } from "@/lib/forms";
import { formatDay } from "@/lib/i18n";
import { useHome } from "@/lib/store";
import { addDays } from "@/lib/time";

export default function Tasks() {
  const home = useHome();
  const { t, lang, snap, today, run, patch, nameOf } = home;
  const form = useForm();
  const [tab, setTab] = useState<"pending" | "completed" | "notes">("pending");
  const [filter, setFilter] = useState("all");
  const rank = { high: 0, normal: 1, low: 2, __unknown__: 1 } as Record<string, number>;
  const tasks = snap.tasks
    .filter((k) => (tab === "completed" ? k.doneAt : !k.doneAt))
    .filter((k) => filter === "all" || (filter === "chore" || filter === "maintenance" ? k.kind === filter : k.assigneeUserId === filter))
    .sort((a, b) => (tab === "completed" ? (b.doneAt ?? "").localeCompare(a.doneAt ?? "") : (a.dueOn ?? "9999").localeCompare(b.dueOn ?? "9999") || (rank[a.priority] ?? 1) - (rank[b.priority] ?? 1)));
  const notes = snap.notes.filter((n) => n.kind === "shared");
  const toggle = (id: string, done: boolean) => {
    patch((s) => ({ ...s, tasks: s.tasks.map((x) => (x.id === id ? { ...x, doneAt: done ? new Date().toISOString() : null } : x)) }));
    void run(() => setTaskDone({ id, done, today }));
  };
  const due = (d: string) => (d === today ? t("today") : d === addDays(today, 1) ? t("tomorrow") : d < today ? `${t("overdue")} · ${formatDay(lang, d)}` : formatDay(lang, d));

  return (
    <>
      <Page tab={false} title={t("tasks")} actions={<IconButton tone="filled" name="plus" label={t(tab === "notes" ? "newNote" : "newTask")} onPress={() => (tab === "notes" ? noteForm(home, form.open, "shared") : taskForm(home, form.open, undefined, filter === "maintenance" ? "maintenance" : "chore"))} />}>
        <SegmentedControl value={tab} onChange={setTab} options={[{ value: "pending", label: t("pending") }, { value: "completed", label: t("completed") }, { value: "notes", label: t("notes") }]} />
        {tab === "notes" ? (
          <View className="mt-inset">
            {notes.length === 0 ? (
              <Empty icon="note.text" title={t("noNotes")} body={t("noNotesBody")} action={t("newNote")} onAction={() => noteForm(home, form.open, "shared")} />
            ) : (
              <Sheet>
                {notes.map((n, i) => (
                  <Row key={n.id} title={n.title} detail={n.body.replace(/\s+/g, " ") || undefined} onPress={() => noteForm(home, form.open, "shared", n)} last={i === notes.length - 1} />
                ))}
              </Sheet>
            )}
          </View>
        ) : (
          <>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -20, marginVertical: 16 }} contentContainerStyle={{ paddingHorizontal: 20, gap: 8 }}>
              {[["all", t("all")], ...snap.members.map((m) => [m.userId, m.userId === snap.me ? t("mine") : m.displayName]), ["chore", t("chores")], ["maintenance", t("maintenance")]].map(([v = "", label = ""]) => (
                <Chip key={v} label={label} selected={filter === v} onPress={() => setFilter(v)} />
              ))}
            </ScrollView>
            {tasks.length === 0 ? (
              <Empty icon="checklist" title={t("noTasks")} body={t("noTasksBody")} action={t("newTask")} onAction={() => taskForm(home, form.open)} />
            ) : (
              <Sheet>
                {tasks.map((k, i) => (
                  <Row
                    key={k.id}
                    title={k.title}
                    struck={!!k.doneAt}
                    detail={[k.dueOn && !k.doneAt ? due(k.dueOn) : null, k.assigneeUserId ? nameOf(k.assigneeUserId) : null, k.kind === "maintenance" ? t("maintenance") : null, k.priority === "high" ? t("p_high") : null, k.recurrence !== "none" && k.recurrence !== "__unknown__" ? t(`r_${k.recurrence}`) : null].filter(Boolean).join(" · ") || undefined}
                    onPress={() => taskForm(home, form.open, k)}
                    lead={<Check checked={!!k.doneAt} label={k.title} onPress={() => toggle(k.id, !k.doneAt)} />}
                    last={i === tasks.length - 1}
                  />
                ))}
              </Sheet>
            )}
          </>
        )}
      </Page>
      {form.element}
    </>
  );
}
