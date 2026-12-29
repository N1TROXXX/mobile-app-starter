// lovable-skill: expo-backend-api@14. Generated from src/routes/api/public/ by `bun run gen:api`; do not edit.
import { api, setTokenProvider } from "./lovable-api";
import { getAccessToken } from "./api-auth";

export { ApiError } from "./lovable-api";

setTokenProvider(getAccessToken);

// An enum value in a response that this build was not generated with reaches screens as this literal.
export const UNKNOWN_ENUM_VALUE = "__unknown__";

interface EnumShape {
  enum?: unknown[];
  props?: Record<string, EnumShape>;
  items?: EnumShape;
  anyOf?: Record<string, EnumShape>;
}

function _knownEnums(value: unknown, shape: EnumShape): unknown {
  if (shape.enum) return shape.enum.includes(value) ? value : UNKNOWN_ENUM_VALUE;
  if (shape.anyOf) {
    const branch = shape.anyOf[value === null ? "null" : Array.isArray(value) ? "array" : typeof value];
    return branch ? _knownEnums(value, branch) : value;
  }
  if (Array.isArray(value)) {
    const items = shape.items;
    return items ? value.map((item) => _knownEnums(item, items)) : value;
  }
  if (value !== null && typeof value === "object" && shape.props) {
    const record = value as Record<string, unknown>;
    for (const [key, prop] of Object.entries(shape.props)) {
      if (Object.prototype.hasOwnProperty.call(record, key)) record[key] = _knownEnums(record[key], prop);
    }
  }
  return value;
}

export interface ClearCheckedItemsInput {
  listId: string;
}
export interface ClearCheckedItemsOutput {
  ok: true | "__unknown__";
}
export function clearCheckedItems(input: ClearCheckedItemsInput): Promise<ClearCheckedItemsOutput> {
  return api.post<ClearCheckedItemsOutput>(`/api/public/shopping-clear`, input).then((data) => _knownEnums(data, {"props":{"ok":{"enum":[true]}}}) as ClearCheckedItemsOutput);
}

export interface CreateAccountInput {
  name: string;
  openingBalanceMinor: number;
}
export interface CreateAccountOutput {
  id: string;
  name: string;
  openingBalanceMinor: number;
}
export function createAccount(input: CreateAccountInput): Promise<CreateAccountOutput> {
  return api.post<CreateAccountOutput>(`/api/public/accounts`, input);
}

export interface CreateBillInput {
  name: string;
  amountMinor: number;
  dueOn: string;
  categoryId: string | null;
  accountId: string | null;
}
export interface CreateBillOutput {
  id: string;
  name: string;
  amountMinor: number;
  dueOn: string;
  paidOn: string | null;
  categoryId: string | null;
  accountId: string | null;
  recurringId: string | null;
  transactionId: string | null;
}
export function createBill(input: CreateBillInput): Promise<CreateBillOutput> {
  return api.post<CreateBillOutput>(`/api/public/bills`, input);
}

export interface CreateCategoryInput {
  kind: "income" | "expense";
  name: string;
  color: string;
  monthlyBudgetMinor: number | null;
}
export interface CreateCategoryOutput {
  id: string;
  kind: "income" | "expense" | "__unknown__";
  name: string;
  systemKey: string | null;
  color: string;
  monthlyBudgetMinor: number | null;
}
export function createCategory(input: CreateCategoryInput): Promise<CreateCategoryOutput> {
  return api.post<CreateCategoryOutput>(`/api/public/categories`, input).then((data) => _knownEnums(data, {"props":{"kind":{"enum":["income","expense"]}}}) as CreateCategoryOutput);
}

export interface CreateDocumentInput {
  name: string;
  kind: "receipt" | "warranty" | "other";
  expiresOn: string | null;
  note: string;
  path: string;
  mimeType: string;
  sizeBytes: number;
}
export interface CreateDocumentOutput {
  id: string;
  name: string;
  kind: "receipt" | "warranty" | "other" | "__unknown__";
  mimeType: string;
  sizeBytes: number;
  expiresOn: string | null;
  note: string;
  createdAt: string;
}
/** Saves the details of a file already uploaded with startDocumentUpload */
export function createDocument(input: CreateDocumentInput): Promise<CreateDocumentOutput> {
  return api.post<CreateDocumentOutput>(`/api/public/documents`, input).then((data) => _knownEnums(data, {"props":{"kind":{"enum":["receipt","warranty","other"]}}}) as CreateDocumentOutput);
}

export interface CreateEventInput {
  title: string;
  category: string;
  onDate: string;
  startTime: string | null;
  endTime: string | null;
  recurrence: "none" | "daily" | "weekly" | "monthly" | "yearly";
  recurUntil: string | null;
  scope: "shared" | "personal";
  ownerUserId: string | null;
  location: string;
  notes: string;
}
export interface CreateEventOutput {
  id: string;
  title: string;
  category: string;
  onDate: string;
  startTime: string | null;
  endTime: string | null;
  recurrence: "none" | "daily" | "weekly" | "monthly" | "yearly" | "__unknown__";
  recurUntil: string | null;
  scope: "shared" | "personal" | "__unknown__";
  ownerUserId: string | null;
  location: string;
  notes: string;
}
export function createEvent(input: CreateEventInput): Promise<CreateEventOutput> {
  return api.post<CreateEventOutput>(`/api/public/events`, input).then((data) => _knownEnums(data, {"props":{"recurrence":{"enum":["none","daily","weekly","monthly","yearly"]},"scope":{"enum":["shared","personal"]}}}) as CreateEventOutput);
}

export interface CreateFamilyDateInput {
  memberId: string | null;
  title: string;
  onDate: string;
  kind: "date" | "milestone";
  yearly: boolean;
}
export interface CreateFamilyDateOutput {
  id: string;
  memberId: string | null;
  title: string;
  onDate: string;
  kind: "date" | "milestone" | "__unknown__";
  yearly: boolean;
}
export function createFamilyDate(input: CreateFamilyDateInput): Promise<CreateFamilyDateOutput> {
  return api.post<CreateFamilyDateOutput>(`/api/public/family-dates`, input).then((data) => _knownEnums(data, {"props":{"kind":{"enum":["date","milestone"]}}}) as CreateFamilyDateOutput);
}

export interface CreateFamilyMemberInput {
  name: string;
  relation: "adult" | "child";
  birthOn: string | null;
  notes: string;
}
export interface CreateFamilyMemberOutput {
  id: string;
  name: string;
  relation: "adult" | "child" | "__unknown__";
  birthOn: string | null;
  userId: string | null;
  notes: string;
}
export function createFamilyMember(input: CreateFamilyMemberInput): Promise<CreateFamilyMemberOutput> {
  return api.post<CreateFamilyMemberOutput>(`/api/public/family-members`, input).then((data) => _knownEnums(data, {"props":{"relation":{"enum":["adult","child"]}}}) as CreateFamilyMemberOutput);
}

export interface CreateGoalInput {
  name: string;
  targetMinor: number;
  savedMinor: number;
  targetOn: string | null;
}
export interface CreateGoalOutput {
  id: string;
  name: string;
  targetMinor: number;
  savedMinor: number;
  targetOn: string | null;
}
export function createGoal(input: CreateGoalInput): Promise<CreateGoalOutput> {
  return api.post<CreateGoalOutput>(`/api/public/goals`, input);
}

export interface CreateInviteInput {
  email: string;
}
export interface CreateInviteOutput {
  id: string;
  email: string;
}
export function createInvite(input: CreateInviteInput): Promise<CreateInviteOutput> {
  return api.post<CreateInviteOutput>(`/api/public/invites`, input);
}

export interface CreateNoteInput {
  kind: "shared" | "family";
  title: string;
  body: string;
}
export interface CreateNoteOutput {
  id: string;
  kind: "shared" | "family" | "__unknown__";
  title: string;
  body: string;
  updatedAt: string;
}
export function createNote(input: CreateNoteInput): Promise<CreateNoteOutput> {
  return api.post<CreateNoteOutput>(`/api/public/notes`, input).then((data) => _knownEnums(data, {"props":{"kind":{"enum":["shared","family"]}}}) as CreateNoteOutput);
}

export interface CreateRecurringInput {
  kind: "income" | "expense" | "bill";
  name: string;
  amountMinor: number;
  categoryId: string | null;
  accountId: string | null;
  frequency: "weekly" | "monthly" | "yearly";
  nextOn: string;
  scope: "shared" | "personal";
  ownerUserId: string | null;
  active: boolean;
}
export interface CreateRecurringOutput {
  id: string;
  kind: "income" | "expense" | "bill" | "__unknown__";
  name: string;
  amountMinor: number;
  categoryId: string | null;
  accountId: string | null;
  frequency: "weekly" | "monthly" | "yearly" | "__unknown__";
  nextOn: string;
  scope: "shared" | "personal" | "__unknown__";
  ownerUserId: string | null;
  active: boolean;
}
export function createRecurring(input: CreateRecurringInput): Promise<CreateRecurringOutput> {
  return api.post<CreateRecurringOutput>(`/api/public/recurring`, input).then((data) => _knownEnums(data, {"props":{"kind":{"enum":["income","expense","bill"]},"frequency":{"enum":["weekly","monthly","yearly"]},"scope":{"enum":["shared","personal"]}}}) as CreateRecurringOutput);
}

export interface CreateShoppingItemInput {
  listId: string;
  name: string;
  quantity: number;
  category: string;
  priceMinor: number | null;
}
export interface CreateShoppingItemOutput {
  id: string;
  listId: string;
  name: string;
  quantity: number;
  category: string;
  priceMinor: number | null;
  checkedAt: string | null;
  createdAt: string;
}
export function createShoppingItem(input: CreateShoppingItemInput): Promise<CreateShoppingItemOutput> {
  return api.post<CreateShoppingItemOutput>(`/api/public/shopping-items`, input);
}

export interface CreateShoppingListInput {
  name: string;
}
export interface CreateShoppingListOutput {
  id: string;
  name: string;
  systemKey: string | null;
}
export function createShoppingList(input: CreateShoppingListInput): Promise<CreateShoppingListOutput> {
  return api.post<CreateShoppingListOutput>(`/api/public/shopping-lists`, input);
}

export interface CreateTaskInput {
  title: string;
  notes: string;
  kind: "chore" | "maintenance";
  assigneeUserId: string | null;
  dueOn: string | null;
  priority: "low" | "normal" | "high";
  recurrence: "none" | "daily" | "weekly" | "monthly" | "yearly";
}
export interface CreateTaskOutput {
  id: string;
  title: string;
  notes: string;
  kind: "chore" | "maintenance" | "__unknown__";
  assigneeUserId: string | null;
  dueOn: string | null;
  priority: "low" | "normal" | "high" | "__unknown__";
  recurrence: "none" | "daily" | "weekly" | "monthly" | "yearly" | "__unknown__";
  doneAt: string | null;
}
export function createTask(input: CreateTaskInput): Promise<CreateTaskOutput> {
  return api.post<CreateTaskOutput>(`/api/public/tasks`, input).then((data) => _knownEnums(data, {"props":{"kind":{"enum":["chore","maintenance"]},"priority":{"enum":["low","normal","high"]},"recurrence":{"enum":["none","daily","weekly","monthly","yearly"]}}}) as CreateTaskOutput);
}

export interface CreateTransactionInput {
  type: "income" | "expense" | "transfer";
  amountMinor: number;
  occurredOn: string;
  title: string;
  categoryId: string | null;
  accountId: string | null;
  toAccountId: string | null;
  scope: "shared" | "personal";
  ownerUserId: string | null;
}
export interface CreateTransactionOutput {
  id: string;
  type: "income" | "expense" | "transfer" | "__unknown__";
  amountMinor: number;
  occurredOn: string;
  title: string;
  categoryId: string | null;
  accountId: string | null;
  toAccountId: string | null;
  scope: "shared" | "personal" | "__unknown__";
  ownerUserId: string | null;
  recurringId: string | null;
}
export function createTransaction(input: CreateTransactionInput): Promise<CreateTransactionOutput> {
  return api.post<CreateTransactionOutput>(`/api/public/transactions`, input).then((data) => _knownEnums(data, {"props":{"type":{"enum":["income","expense","transfer"]},"scope":{"enum":["shared","personal"]}}}) as CreateTransactionOutput);
}

export interface DeleteAccountInput {
  id: string;
}
export interface DeleteAccountOutput {
  ok: true | "__unknown__";
}
export function deleteAccount(input: DeleteAccountInput): Promise<DeleteAccountOutput> {
  return api.delete<DeleteAccountOutput>(`/api/public/accounts` + "?input=" + encodeURIComponent(JSON.stringify(input))).then((data) => _knownEnums(data, {"props":{"ok":{"enum":[true]}}}) as DeleteAccountOutput);
}

export interface DeleteBillInput {
  id: string;
}
export interface DeleteBillOutput {
  ok: true | "__unknown__";
}
export function deleteBill(input: DeleteBillInput): Promise<DeleteBillOutput> {
  return api.delete<DeleteBillOutput>(`/api/public/bills` + "?input=" + encodeURIComponent(JSON.stringify(input))).then((data) => _knownEnums(data, {"props":{"ok":{"enum":[true]}}}) as DeleteBillOutput);
}

export interface DeleteCategoryInput {
  id: string;
}
export interface DeleteCategoryOutput {
  ok: true | "__unknown__";
}
export function deleteCategory(input: DeleteCategoryInput): Promise<DeleteCategoryOutput> {
  return api.delete<DeleteCategoryOutput>(`/api/public/categories` + "?input=" + encodeURIComponent(JSON.stringify(input))).then((data) => _knownEnums(data, {"props":{"ok":{"enum":[true]}}}) as DeleteCategoryOutput);
}

export interface DeleteDocumentInput {
  id: string;
}
export interface DeleteDocumentOutput {
  ok: true | "__unknown__";
}
export function deleteDocument(input: DeleteDocumentInput): Promise<DeleteDocumentOutput> {
  return api.delete<DeleteDocumentOutput>(`/api/public/documents` + "?input=" + encodeURIComponent(JSON.stringify(input))).then((data) => _knownEnums(data, {"props":{"ok":{"enum":[true]}}}) as DeleteDocumentOutput);
}

export interface DeleteEventInput {
  id: string;
}
export interface DeleteEventOutput {
  ok: true | "__unknown__";
}
export function deleteEvent(input: DeleteEventInput): Promise<DeleteEventOutput> {
  return api.delete<DeleteEventOutput>(`/api/public/events` + "?input=" + encodeURIComponent(JSON.stringify(input))).then((data) => _knownEnums(data, {"props":{"ok":{"enum":[true]}}}) as DeleteEventOutput);
}

export interface DeleteFamilyDateInput {
  id: string;
}
export interface DeleteFamilyDateOutput {
  ok: true | "__unknown__";
}
export function deleteFamilyDate(input: DeleteFamilyDateInput): Promise<DeleteFamilyDateOutput> {
  return api.delete<DeleteFamilyDateOutput>(`/api/public/family-dates` + "?input=" + encodeURIComponent(JSON.stringify(input))).then((data) => _knownEnums(data, {"props":{"ok":{"enum":[true]}}}) as DeleteFamilyDateOutput);
}

export interface DeleteFamilyMemberInput {
  id: string;
}
export interface DeleteFamilyMemberOutput {
  ok: true | "__unknown__";
}
export function deleteFamilyMember(input: DeleteFamilyMemberInput): Promise<DeleteFamilyMemberOutput> {
  return api.delete<DeleteFamilyMemberOutput>(`/api/public/family-members` + "?input=" + encodeURIComponent(JSON.stringify(input))).then((data) => _knownEnums(data, {"props":{"ok":{"enum":[true]}}}) as DeleteFamilyMemberOutput);
}

export interface DeleteGoalInput {
  id: string;
}
export interface DeleteGoalOutput {
  ok: true | "__unknown__";
}
export function deleteGoal(input: DeleteGoalInput): Promise<DeleteGoalOutput> {
  return api.delete<DeleteGoalOutput>(`/api/public/goals` + "?input=" + encodeURIComponent(JSON.stringify(input))).then((data) => _knownEnums(data, {"props":{"ok":{"enum":[true]}}}) as DeleteGoalOutput);
}

export interface DeleteInviteInput {
  id: string;
}
export interface DeleteInviteOutput {
  ok: true | "__unknown__";
}
export function deleteInvite(input: DeleteInviteInput): Promise<DeleteInviteOutput> {
  return api.delete<DeleteInviteOutput>(`/api/public/invites` + "?input=" + encodeURIComponent(JSON.stringify(input))).then((data) => _knownEnums(data, {"props":{"ok":{"enum":[true]}}}) as DeleteInviteOutput);
}

export interface DeleteMyAccountOutput {
  ok: true | "__unknown__";
}
/** Removes the caller's own sign-in; household data stays with the remaining member */
export function deleteMyAccount(): Promise<DeleteMyAccountOutput> {
  return api.delete<DeleteMyAccountOutput>(`/api/public/profile`).then((data) => _knownEnums(data, {"props":{"ok":{"enum":[true]}}}) as DeleteMyAccountOutput);
}

export interface DeleteNoteInput {
  id: string;
}
export interface DeleteNoteOutput {
  ok: true | "__unknown__";
}
export function deleteNote(input: DeleteNoteInput): Promise<DeleteNoteOutput> {
  return api.delete<DeleteNoteOutput>(`/api/public/notes` + "?input=" + encodeURIComponent(JSON.stringify(input))).then((data) => _knownEnums(data, {"props":{"ok":{"enum":[true]}}}) as DeleteNoteOutput);
}

export interface DeleteRecurringInput {
  id: string;
}
export interface DeleteRecurringOutput {
  ok: true | "__unknown__";
}
export function deleteRecurring(input: DeleteRecurringInput): Promise<DeleteRecurringOutput> {
  return api.delete<DeleteRecurringOutput>(`/api/public/recurring` + "?input=" + encodeURIComponent(JSON.stringify(input))).then((data) => _knownEnums(data, {"props":{"ok":{"enum":[true]}}}) as DeleteRecurringOutput);
}

export interface DeleteShoppingItemInput {
  id: string;
}
export interface DeleteShoppingItemOutput {
  ok: true | "__unknown__";
}
export function deleteShoppingItem(input: DeleteShoppingItemInput): Promise<DeleteShoppingItemOutput> {
  return api.delete<DeleteShoppingItemOutput>(`/api/public/shopping-items` + "?input=" + encodeURIComponent(JSON.stringify(input))).then((data) => _knownEnums(data, {"props":{"ok":{"enum":[true]}}}) as DeleteShoppingItemOutput);
}

export interface DeleteShoppingListInput {
  id: string;
}
export interface DeleteShoppingListOutput {
  ok: true | "__unknown__";
}
export function deleteShoppingList(input: DeleteShoppingListInput): Promise<DeleteShoppingListOutput> {
  return api.delete<DeleteShoppingListOutput>(`/api/public/shopping-lists` + "?input=" + encodeURIComponent(JSON.stringify(input))).then((data) => _knownEnums(data, {"props":{"ok":{"enum":[true]}}}) as DeleteShoppingListOutput);
}

export interface DeleteTaskInput {
  id: string;
}
export interface DeleteTaskOutput {
  ok: true | "__unknown__";
}
export function deleteTask(input: DeleteTaskInput): Promise<DeleteTaskOutput> {
  return api.delete<DeleteTaskOutput>(`/api/public/tasks` + "?input=" + encodeURIComponent(JSON.stringify(input))).then((data) => _knownEnums(data, {"props":{"ok":{"enum":[true]}}}) as DeleteTaskOutput);
}

export interface DeleteTransactionInput {
  id: string;
}
export interface DeleteTransactionOutput {
  ok: true | "__unknown__";
}
export function deleteTransaction(input: DeleteTransactionInput): Promise<DeleteTransactionOutput> {
  return api.delete<DeleteTransactionOutput>(`/api/public/transactions` + "?input=" + encodeURIComponent(JSON.stringify(input))).then((data) => _knownEnums(data, {"props":{"ok":{"enum":[true]}}}) as DeleteTransactionOutput);
}

export interface GetAppLinksOutput {
  resetPasswordUrl: string;
  homeUrl: string;
}
export function getAppLinks(): Promise<GetAppLinksOutput> {
  return api.get<GetAppLinksOutput>(`/api/public/app-links`);
}

export interface GetDocumentLinkInput {
  id: string;
}
export interface GetDocumentLinkOutput {
  url: string;
}
/** A link to open one document, valid for five minutes */
export function getDocumentLink(input: GetDocumentLinkInput): Promise<GetDocumentLinkOutput> {
  return api.get<GetDocumentLinkOutput>(`/api/public/documents` + "?input=" + encodeURIComponent(JSON.stringify(input)));
}

export interface GetSnapshotOutput {
  me: string;
  household: {
    id: string;
    name: string;
    pregnancyDueOn: string | null;
  };
  members: {
    userId: string;
    role: string;
    displayName: string;
    language: string;
    theme: string;
  }[];
  invites: {
    id: string;
    email: string;
  }[];
  accounts: {
    id: string;
    name: string;
    openingBalanceMinor: number;
  }[];
  categories: {
    id: string;
    kind: "income" | "expense" | "__unknown__";
    name: string;
    systemKey: string | null;
    color: string;
    monthlyBudgetMinor: number | null;
  }[];
  recurring: {
    id: string;
    kind: "income" | "expense" | "bill" | "__unknown__";
    name: string;
    amountMinor: number;
    categoryId: string | null;
    accountId: string | null;
    frequency: "weekly" | "monthly" | "yearly" | "__unknown__";
    nextOn: string;
    scope: "shared" | "personal" | "__unknown__";
    ownerUserId: string | null;
    active: boolean;
  }[];
  bills: {
    id: string;
    name: string;
    amountMinor: number;
    dueOn: string;
    paidOn: string | null;
    categoryId: string | null;
    accountId: string | null;
    recurringId: string | null;
    transactionId: string | null;
  }[];
  goals: {
    id: string;
    name: string;
    targetMinor: number;
    savedMinor: number;
    targetOn: string | null;
  }[];
  lists: {
    id: string;
    name: string;
    systemKey: string | null;
  }[];
  items: {
    id: string;
    listId: string;
    name: string;
    quantity: number;
    category: string;
    priceMinor: number | null;
    checkedAt: string | null;
    createdAt: string;
  }[];
  products: {
    id: string;
    name: string;
    category: string;
    priceMinor: number | null;
    timesAdded: number;
  }[];
  events: {
    id: string;
    title: string;
    category: string;
    onDate: string;
    startTime: string | null;
    endTime: string | null;
    recurrence: "none" | "daily" | "weekly" | "monthly" | "yearly" | "__unknown__";
    recurUntil: string | null;
    scope: "shared" | "personal" | "__unknown__";
    ownerUserId: string | null;
    location: string;
    notes: string;
  }[];
  tasks: {
    id: string;
    title: string;
    notes: string;
    kind: "chore" | "maintenance" | "__unknown__";
    assigneeUserId: string | null;
    dueOn: string | null;
    priority: "low" | "normal" | "high" | "__unknown__";
    recurrence: "none" | "daily" | "weekly" | "monthly" | "yearly" | "__unknown__";
    doneAt: string | null;
  }[];
  notes: {
    id: string;
    kind: "shared" | "family" | "__unknown__";
    title: string;
    body: string;
    updatedAt: string;
  }[];
  family: {
    id: string;
    name: string;
    relation: "adult" | "child" | "__unknown__";
    birthOn: string | null;
    userId: string | null;
    notes: string;
  }[];
  dates: {
    id: string;
    memberId: string | null;
    title: string;
    onDate: string;
    kind: "date" | "milestone" | "__unknown__";
    yearly: boolean;
  }[];
  documents: {
    id: string;
    name: string;
    kind: "receipt" | "warranty" | "other" | "__unknown__";
    mimeType: string;
    sizeBytes: number;
    expiresOn: string | null;
    note: string;
    createdAt: string;
  }[];
}
/** Everything the household shares except transactions */
export function getSnapshot(): Promise<GetSnapshotOutput> {
  return api.get<GetSnapshotOutput>(`/api/public/household`).then((data) => _knownEnums(data, {"props":{"categories":{"items":{"props":{"kind":{"enum":["income","expense"]}}}},"recurring":{"items":{"props":{"kind":{"enum":["income","expense","bill"]},"frequency":{"enum":["weekly","monthly","yearly"]},"scope":{"enum":["shared","personal"]}}}},"events":{"items":{"props":{"recurrence":{"enum":["none","daily","weekly","monthly","yearly"]},"scope":{"enum":["shared","personal"]}}}},"tasks":{"items":{"props":{"kind":{"enum":["chore","maintenance"]},"priority":{"enum":["low","normal","high"]},"recurrence":{"enum":["none","daily","weekly","monthly","yearly"]}}}},"notes":{"items":{"props":{"kind":{"enum":["shared","family"]}}}},"family":{"items":{"props":{"relation":{"enum":["adult","child"]}}}},"dates":{"items":{"props":{"kind":{"enum":["date","milestone"]}}}},"documents":{"items":{"props":{"kind":{"enum":["receipt","warranty","other"]}}}}}}) as GetSnapshotOutput);
}

export interface ImportTransactionsInput {
  /**
   * @minItems 1
   * @maxItems 500
   */
  rows: {
    type: "income" | "expense" | "transfer";
    amountMinor: number;
    occurredOn: string;
    title: string;
    categoryId: string | null;
    accountId: string | null;
    toAccountId: string | null;
    scope: "shared" | "personal";
    ownerUserId: string | null;
  }[];
}
export interface ImportTransactionsOutput {
  imported: number;
}
export function importTransactions(input: ImportTransactionsInput): Promise<ImportTransactionsOutput> {
  return api.post<ImportTransactionsOutput>(`/api/public/transactions-list`, input);
}

export interface ListTransactionsInput {
  from: string;
  today: string;
}
export interface ListTransactionsOutput {
  transactions: {
    id: string;
    type: "income" | "expense" | "transfer" | "__unknown__";
    amountMinor: number;
    occurredOn: string;
    title: string;
    categoryId: string | null;
    accountId: string | null;
    toAccountId: string | null;
    scope: "shared" | "personal" | "__unknown__";
    ownerUserId: string | null;
    recurringId: string | null;
  }[];
}
/** Creates what repeating rules are due, then returns every transaction from a date on */
export function listTransactions(input: ListTransactionsInput): Promise<ListTransactionsOutput> {
  return api.get<ListTransactionsOutput>(`/api/public/transactions-list` + "?input=" + encodeURIComponent(JSON.stringify(input))).then((data) => _knownEnums(data, {"props":{"transactions":{"items":{"props":{"type":{"enum":["income","expense","transfer"]},"scope":{"enum":["shared","personal"]}}}}}}) as ListTransactionsOutput);
}

export interface SetBillPaidInput {
  id: string;
  paidOn: string | null;
}
export interface SetBillPaidOutput {
  id: string;
  name: string;
  amountMinor: number;
  dueOn: string;
  paidOn: string | null;
  categoryId: string | null;
  accountId: string | null;
  recurringId: string | null;
  transactionId: string | null;
}
/** Paying a bill records one expense; un-paying removes it, so a bill is never counted twice */
export function setBillPaid(input: SetBillPaidInput): Promise<SetBillPaidOutput> {
  return api.post<SetBillPaidOutput>(`/api/public/bills-pay`, input);
}

export interface SetTaskDoneInput {
  id: string;
  done: boolean;
  today: string;
}
export interface SetTaskDoneOutput {
  id: string;
  title: string;
  notes: string;
  kind: "chore" | "maintenance" | "__unknown__";
  assigneeUserId: string | null;
  dueOn: string | null;
  priority: "low" | "normal" | "high" | "__unknown__";
  recurrence: "none" | "daily" | "weekly" | "monthly" | "yearly" | "__unknown__";
  doneAt: string | null;
}
/** Completing a repeating task schedules its next occurrence */
export function setTaskDone(input: SetTaskDoneInput): Promise<SetTaskDoneOutput> {
  return api.post<SetTaskDoneOutput>(`/api/public/tasks-done`, input).then((data) => _knownEnums(data, {"props":{"kind":{"enum":["chore","maintenance"]},"priority":{"enum":["low","normal","high"]},"recurrence":{"enum":["none","daily","weekly","monthly","yearly"]}}}) as SetTaskDoneOutput);
}

export interface StartDocumentUploadInput {
  fileName: string;
}
export interface StartDocumentUploadOutput {
  path: string;
  uploadUrl: string;
}
/** A one-time address the phone sends the file to; the file lands in the household's private folder */
export function startDocumentUpload(input: StartDocumentUploadInput): Promise<StartDocumentUploadOutput> {
  return api.post<StartDocumentUploadOutput>(`/api/public/documents-upload`, input);
}

export interface UpdateAccountInput {
  name?: string;
  openingBalanceMinor?: number;
  id: string;
}
export interface UpdateAccountOutput {
  id: string;
  name: string;
  openingBalanceMinor: number;
}
export function updateAccount(input: UpdateAccountInput): Promise<UpdateAccountOutput> {
  return api.patch<UpdateAccountOutput>(`/api/public/accounts`, input);
}

export interface UpdateBillInput {
  name?: string;
  amountMinor?: number;
  dueOn?: string;
  categoryId?: string | null;
  accountId?: string | null;
  id: string;
}
export interface UpdateBillOutput {
  id: string;
  name: string;
  amountMinor: number;
  dueOn: string;
  paidOn: string | null;
  categoryId: string | null;
  accountId: string | null;
  recurringId: string | null;
  transactionId: string | null;
}
export function updateBill(input: UpdateBillInput): Promise<UpdateBillOutput> {
  return api.patch<UpdateBillOutput>(`/api/public/bills`, input);
}

export interface UpdateCategoryInput {
  kind?: "income" | "expense";
  name?: string;
  color?: string;
  monthlyBudgetMinor?: number | null;
  id: string;
}
export interface UpdateCategoryOutput {
  id: string;
  kind: "income" | "expense" | "__unknown__";
  name: string;
  systemKey: string | null;
  color: string;
  monthlyBudgetMinor: number | null;
}
export function updateCategory(input: UpdateCategoryInput): Promise<UpdateCategoryOutput> {
  return api.patch<UpdateCategoryOutput>(`/api/public/categories`, input).then((data) => _knownEnums(data, {"props":{"kind":{"enum":["income","expense"]}}}) as UpdateCategoryOutput);
}

export interface UpdateDocumentInput {
  name?: string;
  kind?: "receipt" | "warranty" | "other";
  expiresOn?: string | null;
  note?: string;
  id: string;
}
export interface UpdateDocumentOutput {
  id: string;
  name: string;
  kind: "receipt" | "warranty" | "other" | "__unknown__";
  mimeType: string;
  sizeBytes: number;
  expiresOn: string | null;
  note: string;
  createdAt: string;
}
export function updateDocument(input: UpdateDocumentInput): Promise<UpdateDocumentOutput> {
  return api.patch<UpdateDocumentOutput>(`/api/public/documents`, input).then((data) => _knownEnums(data, {"props":{"kind":{"enum":["receipt","warranty","other"]}}}) as UpdateDocumentOutput);
}

export interface UpdateEventInput {
  title?: string;
  category?: string;
  onDate?: string;
  startTime?: string | null;
  endTime?: string | null;
  recurrence?: "none" | "daily" | "weekly" | "monthly" | "yearly";
  recurUntil?: string | null;
  scope?: "shared" | "personal";
  ownerUserId?: string | null;
  location?: string;
  notes?: string;
  id: string;
}
export interface UpdateEventOutput {
  id: string;
  title: string;
  category: string;
  onDate: string;
  startTime: string | null;
  endTime: string | null;
  recurrence: "none" | "daily" | "weekly" | "monthly" | "yearly" | "__unknown__";
  recurUntil: string | null;
  scope: "shared" | "personal" | "__unknown__";
  ownerUserId: string | null;
  location: string;
  notes: string;
}
export function updateEvent(input: UpdateEventInput): Promise<UpdateEventOutput> {
  return api.patch<UpdateEventOutput>(`/api/public/events`, input).then((data) => _knownEnums(data, {"props":{"recurrence":{"enum":["none","daily","weekly","monthly","yearly"]},"scope":{"enum":["shared","personal"]}}}) as UpdateEventOutput);
}

export interface UpdateFamilyDateInput {
  memberId?: string | null;
  title?: string;
  onDate?: string;
  kind?: "date" | "milestone";
  yearly?: boolean;
  id: string;
}
export interface UpdateFamilyDateOutput {
  id: string;
  memberId: string | null;
  title: string;
  onDate: string;
  kind: "date" | "milestone" | "__unknown__";
  yearly: boolean;
}
export function updateFamilyDate(input: UpdateFamilyDateInput): Promise<UpdateFamilyDateOutput> {
  return api.patch<UpdateFamilyDateOutput>(`/api/public/family-dates`, input).then((data) => _knownEnums(data, {"props":{"kind":{"enum":["date","milestone"]}}}) as UpdateFamilyDateOutput);
}

export interface UpdateFamilyMemberInput {
  name?: string;
  relation?: "adult" | "child";
  birthOn?: string | null;
  notes?: string;
  id: string;
}
export interface UpdateFamilyMemberOutput {
  id: string;
  name: string;
  relation: "adult" | "child" | "__unknown__";
  birthOn: string | null;
  userId: string | null;
  notes: string;
}
export function updateFamilyMember(input: UpdateFamilyMemberInput): Promise<UpdateFamilyMemberOutput> {
  return api.patch<UpdateFamilyMemberOutput>(`/api/public/family-members`, input).then((data) => _knownEnums(data, {"props":{"relation":{"enum":["adult","child"]}}}) as UpdateFamilyMemberOutput);
}

export interface UpdateGoalInput {
  name?: string;
  targetMinor?: number;
  savedMinor?: number;
  targetOn?: string | null;
  id: string;
}
export interface UpdateGoalOutput {
  id: string;
  name: string;
  targetMinor: number;
  savedMinor: number;
  targetOn: string | null;
}
export function updateGoal(input: UpdateGoalInput): Promise<UpdateGoalOutput> {
  return api.patch<UpdateGoalOutput>(`/api/public/goals`, input);
}

export interface UpdateHouseholdInput {
  name?: string;
  pregnancyDueOn?: string | null;
}
export interface UpdateHouseholdOutput {
  id: string;
  name: string;
  pregnancyDueOn: string | null;
}
export function updateHousehold(input: UpdateHouseholdInput = {}): Promise<UpdateHouseholdOutput> {
  return api.patch<UpdateHouseholdOutput>(`/api/public/household`, input);
}

export interface UpdateNoteInput {
  kind?: "shared" | "family";
  title?: string;
  body?: string;
  id: string;
}
export interface UpdateNoteOutput {
  id: string;
  kind: "shared" | "family" | "__unknown__";
  title: string;
  body: string;
  updatedAt: string;
}
export function updateNote(input: UpdateNoteInput): Promise<UpdateNoteOutput> {
  return api.patch<UpdateNoteOutput>(`/api/public/notes`, input).then((data) => _knownEnums(data, {"props":{"kind":{"enum":["shared","family"]}}}) as UpdateNoteOutput);
}

export interface UpdateProfileInput {
  displayName?: string;
  language?: "en" | "sv" | "ka";
  theme?: "system" | "light" | "dark";
}
export interface UpdateProfileOutput {
  ok: true | "__unknown__";
}
export function updateProfile(input: UpdateProfileInput = {}): Promise<UpdateProfileOutput> {
  return api.patch<UpdateProfileOutput>(`/api/public/profile`, input).then((data) => _knownEnums(data, {"props":{"ok":{"enum":[true]}}}) as UpdateProfileOutput);
}

export interface UpdateRecurringInput {
  kind?: "income" | "expense" | "bill";
  name?: string;
  amountMinor?: number;
  categoryId?: string | null;
  accountId?: string | null;
  frequency?: "weekly" | "monthly" | "yearly";
  nextOn?: string;
  scope?: "shared" | "personal";
  ownerUserId?: string | null;
  active?: boolean;
  id: string;
}
export interface UpdateRecurringOutput {
  id: string;
  kind: "income" | "expense" | "bill" | "__unknown__";
  name: string;
  amountMinor: number;
  categoryId: string | null;
  accountId: string | null;
  frequency: "weekly" | "monthly" | "yearly" | "__unknown__";
  nextOn: string;
  scope: "shared" | "personal" | "__unknown__";
  ownerUserId: string | null;
  active: boolean;
}
export function updateRecurring(input: UpdateRecurringInput): Promise<UpdateRecurringOutput> {
  return api.patch<UpdateRecurringOutput>(`/api/public/recurring`, input).then((data) => _knownEnums(data, {"props":{"kind":{"enum":["income","expense","bill"]},"frequency":{"enum":["weekly","monthly","yearly"]},"scope":{"enum":["shared","personal"]}}}) as UpdateRecurringOutput);
}

export interface UpdateShoppingItemInput {
  listId?: string;
  name?: string;
  quantity?: number;
  category?: string;
  priceMinor?: number | null;
  id: string;
  checked?: boolean;
}
export interface UpdateShoppingItemOutput {
  id: string;
  listId: string;
  name: string;
  quantity: number;
  category: string;
  priceMinor: number | null;
  checkedAt: string | null;
  createdAt: string;
}
export function updateShoppingItem(input: UpdateShoppingItemInput): Promise<UpdateShoppingItemOutput> {
  return api.patch<UpdateShoppingItemOutput>(`/api/public/shopping-items`, input);
}

export interface UpdateShoppingListInput {
  name?: string;
  id: string;
}
export interface UpdateShoppingListOutput {
  id: string;
  name: string;
  systemKey: string | null;
}
export function updateShoppingList(input: UpdateShoppingListInput): Promise<UpdateShoppingListOutput> {
  return api.patch<UpdateShoppingListOutput>(`/api/public/shopping-lists`, input);
}

export interface UpdateTaskInput {
  title?: string;
  notes?: string;
  kind?: "chore" | "maintenance";
  assigneeUserId?: string | null;
  dueOn?: string | null;
  priority?: "low" | "normal" | "high";
  recurrence?: "none" | "daily" | "weekly" | "monthly" | "yearly";
  id: string;
}
export interface UpdateTaskOutput {
  id: string;
  title: string;
  notes: string;
  kind: "chore" | "maintenance" | "__unknown__";
  assigneeUserId: string | null;
  dueOn: string | null;
  priority: "low" | "normal" | "high" | "__unknown__";
  recurrence: "none" | "daily" | "weekly" | "monthly" | "yearly" | "__unknown__";
  doneAt: string | null;
}
export function updateTask(input: UpdateTaskInput): Promise<UpdateTaskOutput> {
  return api.patch<UpdateTaskOutput>(`/api/public/tasks`, input).then((data) => _knownEnums(data, {"props":{"kind":{"enum":["chore","maintenance"]},"priority":{"enum":["low","normal","high"]},"recurrence":{"enum":["none","daily","weekly","monthly","yearly"]}}}) as UpdateTaskOutput);
}

export interface UpdateTransactionInput {
  type?: "income" | "expense" | "transfer";
  amountMinor?: number;
  occurredOn?: string;
  title?: string;
  categoryId?: string | null;
  accountId?: string | null;
  toAccountId?: string | null;
  scope?: "shared" | "personal";
  ownerUserId?: string | null;
  id: string;
}
export interface UpdateTransactionOutput {
  id: string;
  type: "income" | "expense" | "transfer" | "__unknown__";
  amountMinor: number;
  occurredOn: string;
  title: string;
  categoryId: string | null;
  accountId: string | null;
  toAccountId: string | null;
  scope: "shared" | "personal" | "__unknown__";
  ownerUserId: string | null;
  recurringId: string | null;
}
export function updateTransaction(input: UpdateTransactionInput): Promise<UpdateTransactionOutput> {
  return api.patch<UpdateTransactionOutput>(`/api/public/transactions`, input).then((data) => _knownEnums(data, {"props":{"type":{"enum":["income","expense","transfer"]},"scope":{"enum":["shared","personal"]}}}) as UpdateTransactionOutput);
}
