// Household money rules. Amounts are whole öre; transfers between accounts move money and are never income or expense.
export type Tx = {
  id: string;
  type: "income" | "expense" | "transfer" | "__unknown__";
  amountMinor: number;
  occurredOn: string;
  title: string;
  categoryId: string | null;
  accountId: string | null;
  toAccountId: string | null;
  scope: string;
  ownerUserId: string | null;
};

export type Totals = { income: number; expense: number; balance: number };

export function totals(txs: readonly Tx[], from: string, to: string): Totals {
  let income = 0;
  let expense = 0;
  for (const t of txs) {
    if (t.occurredOn < from || t.occurredOn > to) continue;
    if (t.type === "income") income += t.amountMinor;
    else if (t.type === "expense") expense += t.amountMinor;
  }
  return { income, expense, balance: income - expense };
}

export function monthRange(month: string): [string, string] {
  const [y = 1970, m = 1] = month.split("-").map(Number);
  const last = new Date(Date.UTC(y, m, 0)).getUTCDate();
  return [`${month}-01`, `${month}-${String(last).padStart(2, "0")}`];
}

export function spentByCategory(txs: readonly Tx[], from: string, to: string, type: "income" | "expense" = "expense"): Map<string | null, number> {
  const out = new Map<string | null, number>();
  for (const t of txs) {
    if (t.type !== type || t.occurredOn < from || t.occurredOn > to) continue;
    out.set(t.categoryId, (out.get(t.categoryId) ?? 0) + t.amountMinor);
  }
  return out;
}

// Opening balance, plus income and transfers in, minus expenses and transfers out.
export function accountBalance(accountId: string, openingMinor: number, txs: readonly Tx[]): number {
  let balance = openingMinor;
  for (const t of txs) {
    if (t.type === "income" && t.accountId === accountId) balance += t.amountMinor;
    else if (t.type === "expense" && t.accountId === accountId) balance -= t.amountMinor;
    else if (t.type === "transfer") {
      if (t.accountId === accountId) balance -= t.amountMinor;
      if (t.toAccountId === accountId) balance += t.amountMinor;
    }
  }
  return balance;
}

export function monthsOfYear(year: number): string[] {
  return Array.from({ length: 12 }, (_, i) => `${year}-${String(i + 1).padStart(2, "0")}`);
}

// "1 234,50", "1234.5", "12 kr" → öre. Null when it is not an amount.
export function parseAmount(input: string): number | null {
  const cleaned = input.replace(/[\s\u00a0\u202f]/g, "").replace(/kr|sek|:-/gi, "").replace(/−/g, "-");
  if (!/^-?\d+([.,]\d{1,2})?$/.test(cleaned)) return null;
  const negative = cleaned.startsWith("-");
  const [whole = "0", fraction = ""] = cleaned.replace("-", "").split(/[.,]/);
  const minor = Number(whole) * 100 + Number(fraction.padEnd(2, "0"));
  return negative ? -minor : minor;
}

export function formatAmount(minor: number, opts: { decimals?: boolean; sign?: boolean } = {}): string {
  const negative = minor < 0;
  const abs = Math.abs(minor);
  const whole = Math.floor(abs / 100);
  const fraction = abs % 100;
  const grouped = String(whole).replace(/\B(?=(\d{3})+(?!\d))/g, "\u00a0");
  const showDecimals = opts.decimals ?? fraction !== 0;
  const body = showDecimals ? `${grouped},${String(fraction).padStart(2, "0")}` : grouped;
  return `${negative ? "−" : opts.sign && minor > 0 ? "+" : ""}${body}`;
}
export const formatSEK = (minor: number, opts?: { decimals?: boolean; sign?: boolean }) => `${formatAmount(minor, opts)}\u00a0kr`;
export const amountInput = (minor: number | null) => (minor === null ? "" : formatAmount(minor).replace(/\u00a0/g, ""));

// CSV with a header row: date,type,amount,title,category,account,to_account,scope
const HEADER = ["date", "type", "amount", "title", "category", "account", "to_account", "scope"] as const;
const quote = (v: string) => (/[",;\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v);

export function toCsv(txs: readonly Tx[], names: { category: (id: string | null) => string; account: (id: string | null) => string }): string {
  const lines = [HEADER.join(",")];
  for (const t of [...txs].sort((a, b) => a.occurredOn.localeCompare(b.occurredOn))) {
    lines.push(
      [t.occurredOn, t.type, (t.amountMinor / 100).toFixed(2), t.title, names.category(t.categoryId), names.account(t.accountId), names.account(t.toAccountId), t.scope]
        .map((v) => quote(String(v)))
        .join(","),
    );
  }
  return lines.join("\n");
}

export function splitCsv(text: string): string[][] {
  const firstLine = text.split(/\r?\n/, 1)[0] ?? "";
  const sep = (firstLine.match(/;/g)?.length ?? 0) > (firstLine.match(/,/g)?.length ?? 0) ? ";" : ",";
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c === '"' && text[i + 1] === '"') { cell += '"'; i++; }
      else if (c === '"') quoted = false;
      else cell += c;
    } else if (c === '"') quoted = true;
    else if (c === sep) { row.push(cell); cell = ""; }
    else if (c === "\n" || c === "\r") {
      if (c === "\r" && text[i + 1] === "\n") i++;
      row.push(cell); cell = "";
      if (row.some((v) => v.trim() !== "")) rows.push(row);
      row = [];
    } else cell += c;
  }
  row.push(cell);
  if (row.some((v) => v.trim() !== "")) rows.push(row);
  return rows;
}

export type ImportRow = { occurredOn: string; type: "income" | "expense" | "transfer"; amountMinor: number; title: string; category: string; account: string; toAccount: string; scope: "shared" | "personal" };

// Reads rows written by toCsv, and bank-style files with date, amount and text columns (a negative amount is an expense).
export function parseCsv(text: string): { rows: ImportRow[]; skipped: number } {
  const table = splitCsv(text.replace(/^\ufeff/, ""));
  const header = (table[0] ?? []).map((h) => h.trim().toLowerCase());
  const col = (...names: string[]) => header.findIndex((h) => names.includes(h));
  const iDate = col("date", "datum", "bokföringsdag", "transaktionsdag");
  const iAmount = col("amount", "belopp", "summa");
  const iType = col("type", "typ");
  const iTitle = col("title", "text", "beskrivning", "description", "rubrik");
  const iCategory = col("category", "kategori");
  const iAccount = col("account", "konto");
  const iTo = col("to_account");
  const iScope = col("scope");
  const rows: ImportRow[] = [];
  let skipped = 0;
  if (iDate < 0 || iAmount < 0) return { rows, skipped: Math.max(0, table.length - 1) };
  for (const line of table.slice(1)) {
    const at = (i: number) => (i >= 0 ? (line[i] ?? "").trim() : "");
    const date = at(iDate).slice(0, 10).replace(/[./]/g, "-");
    const amount = parseAmount(at(iAmount));
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || amount === null || amount === 0) { skipped++; continue; }
    const named = at(iType).toLowerCase();
    const type = named === "income" || named === "expense" || named === "transfer" ? named : amount < 0 ? "expense" : "income";
    rows.push({
      occurredOn: date,
      type,
      amountMinor: Math.abs(amount),
      title: at(iTitle).slice(0, 120),
      category: at(iCategory),
      account: at(iAccount),
      toAccount: at(iTo),
      scope: at(iScope).toLowerCase() === "personal" ? "personal" : "shared",
    });
  }
  return { rows, skipped };
}
