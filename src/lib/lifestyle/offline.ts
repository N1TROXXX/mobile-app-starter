import { operation } from "@/lib/household/api";
import type { Snapshot } from "@/lib/household/store";
export type Mutation = {
  mutationId: string;
  itemId: string;
  revision: number;
  action: "create" | "update" | "delete";
  payload: Record<string, unknown>;
  conflict?: boolean;
};
const prefix = "ourhome.shopping.";
export function offlineSnapshot(s: Snapshot): Snapshot {
  return {
    ...s,
    accounts: [],
    categories: [],
    recurring: [],
    bills: [],
    goals: [],
    events: [],
    tasks: [],
    notes: [],
    family: [],
    dates: [],
    documents: [],
    invites: [],
    products: [],
  };
}
export function saveShopping(s: Snapshot) {
  localStorage.setItem(prefix + "cache." + s.me, JSON.stringify(offlineSnapshot(s)));
}
export function readShopping(user: string): Snapshot | null {
  try {
    return JSON.parse(localStorage.getItem(prefix + "cache." + user) ?? "null");
  } catch {
    return null;
  }
}
export function readOutbox(user: string): Mutation[] {
  try {
    return JSON.parse(localStorage.getItem(prefix + "outbox." + user) ?? "[]");
  } catch {
    return [];
  }
}
export function writeOutbox(user: string, rows: Mutation[]) {
  localStorage.setItem(prefix + "outbox." + user, JSON.stringify(rows));
  window.dispatchEvent(new Event("ourhome-outbox"));
}
export function purgeShopping() {
  for (const k of Object.keys(localStorage)) if (k.startsWith(prefix)) localStorage.removeItem(k);
}
const inflight = new Map<string, Promise<void>>();
export function flushShopping(user: string): Promise<void> {
  const active = inflight.get(user);
  if (active) return active;
  const run = (async () => {
    for (const m of readOutbox(user)) {
      if (m.conflict) continue;
      try {
        const res = await operation<{ state: string; item?: { revision?: number } }>(
          "syncShopping",
          m,
        );
        const rows = readOutbox(user);
        if (res.state === "conflict")
          writeOutbox(
            user,
            rows.map((a) => (a.mutationId === m.mutationId ? { ...a, conflict: true } : a)),
          );
        else
          writeOutbox(
            user,
            rows
              .filter((a) => a.mutationId !== m.mutationId)
              .map((a) =>
                a.itemId === m.itemId &&
                a.revision === m.revision &&
                res.item?.revision !== undefined
                  ? { ...a, revision: res.item.revision }
                  : a,
              ),
          );
      } catch {
        break;
      }
    }
  })().finally(() => inflight.delete(user));
  inflight.set(user, run);
  return run;
}
export function enqueueShopping(user: string, m: Omit<Mutation, "mutationId">) {
  const row = { ...m, mutationId: crypto.randomUUID() };
  writeOutbox(user, [...readOutbox(user), row]);
  return row;
}
export function applyOutbox(s: Snapshot): Snapshot {
  let items = [...s.items];
  for (const m of readOutbox(s.me)) {
    if (m.conflict) continue;
    if (m.action === "delete") items = items.filter((a) => a.id !== m.itemId);
    else if (m.action === "create" && !items.some((a) => a.id === m.itemId))
      items.push({
        id: m.itemId,
        listId: String(m.payload["listId"]),
        name: String(m.payload["name"]),
        quantity: Number(m.payload["quantity"] ?? 1),
        unit: String(m.payload["unit"] ?? ""),
        category: String(m.payload["category"] ?? "other"),
        priceMinor: null,
        createdAt: new Date().toISOString(),
        checkedAt: null,
        revision: 0,
      });
    else
      items = items.map((a) =>
        a.id === m.itemId
          ? {
              ...a,
              ...m.payload,
              checkedAt:
                m.payload["checked"] === undefined
                  ? a.checkedAt
                  : m.payload["checked"]
                    ? new Date().toISOString()
                    : null,
            }
          : a,
      );
  }
  return { ...s, items };
}
