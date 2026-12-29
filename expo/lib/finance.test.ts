import { expect, test } from "bun:test";

import { accountBalance, formatSEK, parseAmount, parseCsv, toCsv, totals, type Tx } from "./finance";
import { isoWeek, monthGrid, occursOn, pregnancyWeek, weekdayIndex } from "./time";

const tx = (p: Partial<Tx>): Tx => ({ id: "x", type: "expense", amountMinor: 0, occurredOn: "2026-12-10", title: "", categoryId: null, accountId: null, toAccountId: null, scope: "shared", ownerUserId: null, ...p });

test("transfers between accounts are neither income nor expense", () => {
  const txs = [
    tx({ type: "income", amountMinor: 3500000 }),
    tx({ type: "expense", amountMinor: 1200050 }),
    tx({ type: "transfer", amountMinor: 500000, accountId: "a", toAccountId: "b" }),
  ];
  expect(totals(txs, "2026-12-01", "2026-12-31")).toEqual({ income: 3500000, expense: 1200050, balance: 2299950 });
});

test("a transfer lowers one account and raises the other by the same amount", () => {
  const txs = [tx({ type: "transfer", amountMinor: 500000, accountId: "a", toAccountId: "b" }), tx({ type: "expense", amountMinor: 10000, accountId: "a" })];
  expect(accountBalance("a", 1000000, txs)).toBe(490000);
  expect(accountBalance("b", 0, txs)).toBe(500000);
});

test("amounts keep öre exactly", () => {
  expect(parseAmount("1 234,50")).toBe(123450);
  expect(parseAmount("0,1")).toBe(10);
  expect(parseAmount("19.99 kr")).toBe(1999);
  expect(parseAmount("abc")).toBeNull();
  expect(formatSEK(123450)).toBe("1\u00a0234,50\u00a0kr");
  expect(formatSEK(-250000)).toBe("−2\u00a0500\u00a0kr");
});

test("CSV export reads back the same transactions", () => {
  const txs = [tx({ type: "income", amountMinor: 3500000, title: "Lön, december", occurredOn: "2026-12-25" }), tx({ amountMinor: 45990, title: 'ICA "Maxi"' })];
  const { rows, skipped } = parseCsv(toCsv(txs, { category: () => "", account: () => "" }));
  expect(skipped).toBe(0);
  expect(rows.map((r) => [r.occurredOn, r.type, r.amountMinor, r.title])).toEqual([
    ["2026-12-10", "expense", 45990, 'ICA "Maxi"'],
    ["2026-12-25", "income", 3500000, "Lön, december"],
  ]);
});

test("a bank file with negative amounts imports them as expenses", () => {
  const { rows } = parseCsv("Datum;Text;Belopp\n2026-12-01;Hyra;-9 500,00\n2026-12-25;Lön;32 000,00");
  expect(rows.map((r) => [r.type, r.amountMinor])).toEqual([["expense", 950000], ["income", 3200000]]);
});

test("weeks start on Monday", () => {
  expect(weekdayIndex("2026-12-28")).toBe(0);
  expect(monthGrid("2026-12")[0]?.[0]).toBe("2026-11-30");
  expect(isoWeek("2026-12-29")).toBe(53);
});

test("repeating events land on the right days", () => {
  expect(occursOn("2026-01-31", "monthly", null, "2026-02-28")).toBe(true);
  expect(occursOn("2026-12-01", "weekly", null, "2026-12-15")).toBe(true);
  expect(occursOn("2026-12-01", "weekly", "2026-12-10", "2026-12-15")).toBe(false);
  expect(occursOn("2020-05-17", "yearly", null, "2026-05-17")).toBe(true);
});

test("pregnancy week counts back from the due date", () => {
  expect(pregnancyWeek("2027-03-10", "2026-12-30")).toEqual({ week: 30, dayOfWeek: 0, daysLeft: 70 });
});
