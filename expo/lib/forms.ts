// The add and edit forms shared by several screens (the home screen's quick add opens the same ones).
import type { FormProps, Option } from "@/components/form";

import * as api from "./api.gen";
import type { Key } from "./i18n";
import { categoryName, listName, type Snapshot, type Transaction, translate_key } from "./store";

type Open = (props: Omit<FormProps, "visible" | "onClose">) => void;
type Ctx = {
  t: (key: Key, vars?: Record<string, string | number>) => string;
  snap: Snapshot;
  today: string;
  run: (change: () => Promise<unknown>, done?: string) => Promise<boolean>;
};
type V = Record<string, unknown>;
const str = (v: unknown) => (typeof v === "string" ? v : "");
const strOrNull = (v: unknown) => (typeof v === "string" && v ? v : null);
const num = (v: unknown) => (typeof v === "number" ? v : 0);
const numOrNull = (v: unknown) => (typeof v === "number" ? v : null);

export const EVENT_KINDS = ["family", "medical", "work", "birthday", "reminder", "other"] as const;
export const EVENT_COLORS: Record<string, string> = { family: "#3f7a58", medical: "#b06a5c", work: "#5d7f9c", birthday: "#b8923e", reminder: "#86699a", other: "#7d857c" };
export const SHOP_KINDS = ["produce", "dairy", "meat", "bakery", "pantry", "frozen", "drinks", "household", "baby", "other"] as const;
export const CATEGORY_COLORS = ["#3f5f4a", "#7d9a78", "#5d7f8c", "#a78b5b", "#b97f6a", "#8a6f93", "#c2a14e", "#6b7f99", "#8a8f86", "#2f5d43"];

const repeatOptions = (t: Ctx["t"]): Option[] => (["none", "daily", "weekly", "monthly", "yearly"] as const).map((r) => ({ value: r, label: t(`r_${r}`) }));
const scopeOptions = (c: Ctx): Option[] => [{ value: "shared", label: c.t("both") }, ...c.snap.members.map((m) => ({ value: m.userId, label: m.displayName || c.t("personal") }))];
// "shared" or a member's id → the stored pair.
const scopeOf = (v: unknown) => (v === "shared" || typeof v !== "string" ? { scope: "shared" as const, ownerUserId: null } : { scope: "personal" as const, ownerUserId: v });
const scopeValue = (x: { scope: string; ownerUserId: string | null } | undefined) => (x && x.scope === "personal" && x.ownerUserId ? x.ownerUserId : "shared");
const categoryOptions = (c: Ctx, kind: string): Option[] =>
  c.snap.categories.filter((k) => k.kind === kind).map((k) => ({ value: k.id, label: categoryName(c.t, k), color: k.color }));
const accountOptions = (c: Ctx): Option[] => c.snap.accounts.map((a) => ({ value: a.id, label: a.name }));

export function transactionForm(c: Ctx, open: Open, existing?: Transaction, preset: "income" | "expense" | "transfer" = "expense") {
  const hasAccounts = c.snap.accounts.length > 0;
  open({
    title: c.t(existing ? "editTransaction" : "newTransaction"),
    fields: [
      { key: "type", label: c.t("type"), type: "choice", required: true, options: [{ value: "expense", label: c.t("expense") }, { value: "income", label: c.t("income") }, ...(c.snap.accounts.length > 1 ? [{ value: "transfer", label: c.t("transfer") }] : [])] },
      { key: "amount", label: c.t("amount"), type: "money", required: true },
      { key: "title", label: c.t("title"), type: "text" },
      { key: "date", label: c.t("date"), type: "date", required: true },
      { key: "expenseCategory", label: c.t("category"), type: "choice", nullable: true, options: categoryOptions(c, "expense"), show: (v) => v["type"] === "expense" },
      { key: "incomeCategory", label: c.t("category"), type: "choice", nullable: true, options: categoryOptions(c, "income"), show: (v) => v["type"] === "income" },
      ...(hasAccounts
        ? [
            { key: "account", label: c.t("account"), type: "choice" as const, nullable: true, placeholder: c.t("noAccount"), options: accountOptions(c), show: (v: V) => v["type"] !== "transfer" },
            { key: "fromAccount", label: c.t("fromAccount"), type: "choice" as const, required: true, options: accountOptions(c), show: (v: V) => v["type"] === "transfer" },
            { key: "toAccount", label: c.t("toAccount"), type: "choice" as const, required: true, options: accountOptions(c), show: (v: V) => v["type"] === "transfer" },
          ]
        : []),
      { key: "who", label: c.t("who"), type: "choice", required: true, options: scopeOptions(c), show: (v) => v["type"] !== "transfer" },
    ],
    initial: {
      type: existing?.type ?? preset,
      amount: existing?.amountMinor,
      title: existing?.title ?? "",
      date: existing?.occurredOn ?? c.today,
      expenseCategory: existing?.type === "expense" ? existing.categoryId : null,
      incomeCategory: existing?.type === "income" ? existing.categoryId : null,
      account: existing?.accountId ?? null,
      fromAccount: existing?.accountId ?? null,
      toAccount: existing?.toAccountId ?? null,
      who: scopeValue(existing),
    },
    onSubmit: (v) => {
      const type = v["type"] === "income" ? "income" : v["type"] === "transfer" ? "transfer" : "expense";
      if (type === "transfer" && v["fromAccount"] === v["toAccount"]) return false;
      const body = {
        type,
        amountMinor: num(v["amount"]),
        title: str(v["title"]),
        occurredOn: str(v["date"]),
        categoryId: type === "expense" ? strOrNull(v["expenseCategory"]) : type === "income" ? strOrNull(v["incomeCategory"]) : null,
        accountId: type === "transfer" ? strOrNull(v["fromAccount"]) : strOrNull(v["account"]),
        toAccountId: type === "transfer" ? strOrNull(v["toAccount"]) : null,
        ...(type === "transfer" ? { scope: "shared" as const, ownerUserId: null } : scopeOf(v["who"])),
      } as const;
      return c.run(() => (existing ? api.updateTransaction({ id: existing.id, ...body }) : api.createTransaction(body)));
    },
    onDelete: existing ? () => c.run(() => api.deleteTransaction({ id: existing.id }), c.t("deleted")) : undefined,
  });
}

export function taskForm(c: Ctx, open: Open, existing?: Snapshot["tasks"][number], kind: "chore" | "maintenance" = "chore") {
  open({
    title: c.t(existing ? "editTask" : "newTask"),
    fields: [
      { key: "title", label: c.t("title"), type: "text", required: true },
      { key: "kind", label: c.t("kind"), type: "choice", required: true, options: [{ value: "chore", label: c.t("chores") }, { value: "maintenance", label: c.t("maintenance") }] },
      { key: "assignee", label: c.t("assignee"), type: "choice", nullable: true, placeholder: c.t("anyone"), options: c.snap.members.map((m) => ({ value: m.userId, label: m.displayName })) },
      { key: "dueOn", label: c.t("due"), type: "date", nullable: true },
      { key: "priority", label: c.t("priority"), type: "choice", required: true, options: (["low", "normal", "high"] as const).map((p) => ({ value: p, label: c.t(`p_${p}`) })) },
      { key: "recurrence", label: c.t("repeat"), type: "choice", required: true, options: repeatOptions(c.t) },
      { key: "notes", label: c.t("notes"), type: "multiline" },
    ],
    initial: { title: existing?.title ?? "", kind: existing?.kind ?? kind, assignee: existing?.assigneeUserId ?? null, dueOn: existing?.dueOn ?? null, priority: existing?.priority ?? "normal", recurrence: existing?.recurrence ?? "none", notes: existing?.notes ?? "" },
    onSubmit: (v) => {
      const body = {
        title: str(v["title"]),
        kind: v["kind"] === "maintenance" ? ("maintenance" as const) : ("chore" as const),
        assigneeUserId: strOrNull(v["assignee"]),
        dueOn: strOrNull(v["dueOn"]),
        priority: (v["priority"] === "low" || v["priority"] === "high" ? v["priority"] : "normal") as "low" | "normal" | "high",
        recurrence: str(v["recurrence"]) as "none" | "daily" | "weekly" | "monthly" | "yearly",
        notes: str(v["notes"]),
      };
      return c.run(() => (existing ? api.updateTask({ id: existing.id, ...body }) : api.createTask(body)));
    },
    onDelete: existing ? () => c.run(() => api.deleteTask({ id: existing.id }), c.t("deleted")) : undefined,
  });
}

export function eventForm(c: Ctx, open: Open, existing?: Snapshot["events"][number], onDate?: string) {
  open({
    title: c.t(existing ? "editEvent" : "newEvent"),
    fields: [
      { key: "title", label: c.t("title"), type: "text", required: true },
      { key: "category", label: c.t("category"), type: "choice", required: true, options: EVENT_KINDS.map((k) => ({ value: k, label: c.t(`e_${k}`), color: EVENT_COLORS[k] ?? "#7d857c" })) },
      { key: "onDate", label: c.t("date"), type: "date", required: true },
      { key: "startTime", label: c.t("starts"), type: "time", nullable: true, placeholder: c.t("allDay") },
      { key: "endTime", label: c.t("ends"), type: "time", nullable: true, show: (v) => typeof v["startTime"] === "string" },
      { key: "who", label: c.t("who"), type: "choice", required: true, options: scopeOptions(c) },
      { key: "recurrence", label: c.t("repeat"), type: "choice", required: true, options: repeatOptions(c.t) },
      { key: "recurUntil", label: c.t("until"), type: "date", nullable: true, placeholder: c.t("noEnd"), show: (v) => v["recurrence"] !== "none" },
      { key: "location", label: c.t("location"), type: "text" },
      { key: "notes", label: c.t("notes"), type: "multiline" },
    ],
    initial: {
      title: existing?.title ?? "", category: existing?.category ?? "family", onDate: existing?.onDate ?? onDate ?? c.today, startTime: existing?.startTime ?? null, endTime: existing?.endTime ?? null,
      who: scopeValue(existing), recurrence: existing?.recurrence ?? "none", recurUntil: existing?.recurUntil ?? null, location: existing?.location ?? "", notes: existing?.notes ?? "",
    },
    onSubmit: (v) => {
      const startTime = strOrNull(v["startTime"]);
      const recurrence = str(v["recurrence"]) as "none" | "daily" | "weekly" | "monthly" | "yearly";
      const body = {
        title: str(v["title"]), category: str(v["category"]), onDate: str(v["onDate"]), startTime, endTime: startTime ? strOrNull(v["endTime"]) : null,
        recurrence, recurUntil: recurrence === "none" ? null : strOrNull(v["recurUntil"]), location: str(v["location"]), notes: str(v["notes"]), ...scopeOf(v["who"]),
      };
      return c.run(() => (existing ? api.updateEvent({ id: existing.id, ...body }) : api.createEvent(body)));
    },
    onDelete: existing ? () => c.run(() => api.deleteEvent({ id: existing.id }), c.t("deleted")) : undefined,
  });
}

export function itemForm(c: Ctx, open: Open, listId: string, existing?: Snapshot["items"][number]) {
  open({
    title: c.t(existing ? "editItem" : "addItem"),
    fields: [
      { key: "name", label: c.t("name"), type: "text", required: true },
      ...(existing ? [] : [{ key: "listId", label: c.t("shopping"), type: "choice" as const, required: true, options: c.snap.lists.map((l) => ({ value: l.id, label: listName(c.t, l) })) }]),
      { key: "quantity", label: c.t("quantity"), type: "number", required: true },
      { key: "price", label: c.t("price"), type: "money" },
      { key: "category", label: c.t("category"), type: "choice", required: true, options: SHOP_KINDS.map((k) => ({ value: k, label: translate_key(c.t, `s_${k}`) })) },
    ],
    initial: { name: existing?.name ?? "", listId, quantity: existing?.quantity ?? 1, price: existing?.priceMinor ?? undefined, category: existing?.category ?? "other" },
    onSubmit: (v) => {
      const body = { name: str(v["name"]), quantity: num(v["quantity"]) || 1, priceMinor: numOrNull(v["price"]), category: str(v["category"]) || "other" };
      return c.run(() => (existing ? api.updateShoppingItem({ id: existing.id, ...body }) : api.createShoppingItem({ ...body, listId: str(v["listId"]) || listId })));
    },
    onDelete: existing ? () => c.run(() => api.deleteShoppingItem({ id: existing.id }), c.t("deleted")) : undefined,
  });
}

export function billForm(c: Ctx, open: Open, existing?: Snapshot["bills"][number]) {
  open({
    title: c.t(existing ? "editBill" : "newBill"),
    fields: [
      { key: "name", label: c.t("name"), type: "text", required: true },
      { key: "amount", label: c.t("amount"), type: "money", required: true },
      { key: "dueOn", label: c.t("dueDate"), type: "date", required: true },
      { key: "category", label: c.t("category"), type: "choice", nullable: true, options: categoryOptions(c, "expense") },
      ...(c.snap.accounts.length ? [{ key: "account", label: c.t("account"), type: "choice" as const, nullable: true, placeholder: c.t("noAccount"), options: accountOptions(c) }] : []),
    ],
    initial: { name: existing?.name ?? "", amount: existing?.amountMinor, dueOn: existing?.dueOn ?? c.today, category: existing?.categoryId ?? null, account: existing?.accountId ?? null },
    onSubmit: (v) => {
      const body = { name: str(v["name"]), amountMinor: num(v["amount"]), dueOn: str(v["dueOn"]), categoryId: strOrNull(v["category"]), accountId: strOrNull(v["account"]) };
      return c.run(() => (existing ? api.updateBill({ id: existing.id, ...body }) : api.createBill(body)));
    },
    onDelete: existing ? () => c.run(() => api.deleteBill({ id: existing.id }), c.t("deleted")) : undefined,
  });
}

export function noteForm(c: Ctx, open: Open, kind: "shared" | "family", existing?: Snapshot["notes"][number]) {
  open({
    title: c.t(existing ? "editNote" : "newNote"),
    fields: [
      { key: "title", label: c.t("title"), type: "text", required: true },
      { key: "body", label: c.t("note"), type: "multiline" },
    ],
    initial: { title: existing?.title ?? "", body: existing?.body ?? "" },
    onSubmit: (v) => {
      const body = { title: str(v["title"]), body: str(v["body"]) };
      return c.run(() => (existing ? api.updateNote({ id: existing.id, ...body }) : api.createNote({ kind, ...body })));
    },
    onDelete: existing ? () => c.run(() => api.deleteNote({ id: existing.id }), c.t("deleted")) : undefined,
  });
}

export const formHelpers = { str, strOrNull, num, numOrNull, categoryOptions, accountOptions, scopeOptions, scopeOf, scopeValue, repeatOptions };
