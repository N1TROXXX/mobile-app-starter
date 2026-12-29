// Shapes the phone app and the backend agree on. Money is whole öre (1 kr = 100), dates are YYYY-MM-DD in Europe/Stockholm.
import { z } from "zod/v4";

const id = z.uuid();
const day = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);
const clock = z.string().regex(/^\d{2}:\d{2}$/);
const money = z.number().int().min(0).max(1_000_000_000_00);
const text = (max: number) => z.string().trim().max(max);
const name = text(120).min(1);

export const Language = z.enum(["en", "sv", "ka"]);
export const Theme = z.enum(["system", "light", "dark"]);
export const Scope = z.enum(["shared", "personal"]);
export const Recurrence = z.enum(["none", "daily", "weekly", "monthly", "yearly"]);

export const Household = z.object({ id, name: z.string(), pregnancyDueOn: day.nullable() });
export const Member = z.object({ userId: id, role: z.string(), displayName: z.string(), language: z.string(), theme: z.string() });
export const Invite = z.object({ id, email: z.string() });

export const Account = z.object({ id, name, openingBalanceMinor: z.number().int() });
export const Category = z.object({
  id,
  kind: z.enum(["income", "expense"]),
  name: text(60),
  systemKey: z.string().nullable(),
  color: z.string().regex(/^#[0-9a-fA-F]{6}$/),
  monthlyBudgetMinor: money.nullable(),
});
export const Transaction = z.object({
  id,
  type: z.enum(["income", "expense", "transfer"]),
  amountMinor: money,
  occurredOn: day,
  title: text(120),
  categoryId: id.nullable(),
  accountId: id.nullable(),
  toAccountId: id.nullable(),
  scope: Scope,
  ownerUserId: id.nullable(),
  recurringId: id.nullable(),
});
export const Recurring = z.object({
  id,
  kind: z.enum(["income", "expense", "bill"]),
  name,
  amountMinor: money,
  categoryId: id.nullable(),
  accountId: id.nullable(),
  frequency: z.enum(["weekly", "monthly", "yearly"]),
  nextOn: day,
  scope: Scope,
  ownerUserId: id.nullable(),
  active: z.boolean(),
});
export const Bill = z.object({
  id,
  name,
  amountMinor: money,
  dueOn: day,
  paidOn: day.nullable(),
  categoryId: id.nullable(),
  accountId: id.nullable(),
  recurringId: id.nullable(),
  transactionId: id.nullable(),
});
export const Goal = z.object({ id, name, targetMinor: money, savedMinor: money, targetOn: day.nullable() });
export const ShoppingList = z.object({ id, name: text(60), systemKey: z.string().nullable(), archived:z.boolean().optional(),position:z.number().optional(),store:z.string().optional() });
export const ShoppingItem = z.object({
  id,
  listId: id,
  name,
  quantity: z.number().positive().max(9999),
  category: text(30),
  priceMinor: money.nullable(),
  unit:z.string().optional(),nameKa:z.string().optional(),nameSv:z.string().optional(),note:z.string().optional(),link:z.string().optional(),createdBy:z.string().nullable().optional(),purchasedBy:z.string().nullable().optional(),position:z.number().optional(),revision:z.number().optional(),
  checkedAt: z.string().nullable(),
  createdAt: z.string(),
});
export const Product = z.object({ id, name: z.string(), category: z.string(), priceMinor: z.number().nullable(), timesAdded: z.number() });
export const Event = z.object({
  id,
  title: name,
  endDate:z.iso.date().nullable().optional(),allDay:z.boolean().optional(),assigneeUserId:z.uuid().nullable().optional(),color:z.string().optional(),mapUrl:z.string().optional(),reminders:z.array(z.number()).optional(),exceptions:z.record(z.string(),z.union([z.string(),z.boolean(),z.number(),z.null()])).optional(),createdBy:z.string().nullable().optional(),
  category: text(30),
  onDate: day,
  startTime: clock.nullable(),
  endTime: clock.nullable(),
  recurrence: Recurrence,
  recurUntil: day.nullable(),
  scope: Scope,
  ownerUserId: id.nullable(),
  location: text(200),
  notes: text(2000),
});
export const Task = z.object({
  id,
  title: name,
  notes: text(2000),
  kind: z.enum(["chore", "maintenance"]),
  assigneeUserId: id.nullable(),
  dueOn: day.nullable(),
  priority: z.enum(["low", "normal", "high"]),
  recurrence: Recurrence,
  doneAt: z.string().nullable(),
});
export const Note = z.object({ id, kind: z.enum(["shared", "family"]), title: text(120), body: text(20000), updatedAt: z.string() });
export const FamilyMember = z.object({
  id,
  name,
  relation: z.enum(["adult", "child"]),
  birthOn: day.nullable(),
  userId: id.nullable(),
  notes: text(2000),
});
export const FamilyDate = z.object({
  id,
  memberId: id.nullable(),
  title: name,
  onDate: day,
  kind: z.enum(["date", "milestone"]),
  yearly: z.boolean(),
});
export const Document = z.object({
  id,
  name,
  kind: z.enum(["receipt", "warranty", "other"]),
  mimeType: z.string(),
  sizeBytes: z.number(),
  expiresOn: day.nullable(),
  note: text(2000),
  createdAt: z.string(),
});

export const Snapshot = z.object({
  me: id,
  household: Household,
  members: z.array(Member),
  invites: z.array(Invite),
  accounts: z.array(Account),
  categories: z.array(Category),
  recurring: z.array(Recurring),
  bills: z.array(Bill),
  goals: z.array(Goal),
  lists: z.array(ShoppingList),
  items: z.array(ShoppingItem),
  products: z.array(Product),
  events: z.array(Event),
  tasks: z.array(Task),
  notes: z.array(Note),
  family: z.array(FamilyMember),
  dates: z.array(FamilyDate),
  documents: z.array(Document),
});

export const Ok = z.object({ ok: z.literal(true) });
export const ById = z.object({ id });

// A create input is the thing without what the server sets; an update names the id and any fields to change.
export function inputs<S extends z.ZodRawShape, K extends keyof S & string>(entity: z.ZodObject<S>, serverSet: readonly K[]) {
  const mask = Object.fromEntries(["id", ...serverSet].map((k) => [k, true])) as { [P in K | "id"]: true };
  const create = entity.omit(mask as never) as unknown as z.ZodObject<Omit<S, K | "id">>;
  return { create, update: create.partial().extend({ id }) };
}

type Snake<S extends string> = S extends `${infer A}${infer B}` ? (A extends Lowercase<A> ? `${A}${Snake<B>}` : `_${Lowercase<A>}${Snake<B>}`) : S;

// Database rows use snake_case, the API camelCase. The operation's output schema validates the result and drops
// columns the phone does not get, so the caller names the shape it is building.
export function camel<Out>(row: Record<string, unknown>): Out {
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(row)) out[k.replace(/_([a-z])/g, (_, c: string) => c.toUpperCase())] = v;
  return out as Out;
}
export function snake<T extends Record<string, unknown>>(
  value: T,
): { [K in keyof T & string as Snake<K>]: Exclude<T[K], undefined> } {
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(value)) if (v !== undefined) out[k.replace(/[A-Z]/g, (c) => `_${c.toLowerCase()}`)] = v;
  return out as { [K in keyof T & string as Snake<K>]: Exclude<T[K], undefined> };
}
export const hhmm = (t: string | null) => (t ? t.slice(0, 5) : null);
