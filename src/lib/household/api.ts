// Browser calls the same declared operations as the phone, using its own session.
import contract from "../../../expo/lib/api-contract.json";
import { supabase } from "@/integrations/supabase/client";

export async function operation<T = unknown>(name: string, input: Record<string, unknown> = {}): Promise<T> {
 const spec = contract.operations.find(o=>o.name===name) ?? operations[name];
 if (!spec) throw new Error("Unknown operation");
 const {data} = await supabase.auth.getSession();
 const query = spec.method === "GET" || spec.method === "DELETE";
 const url = spec.path + (query && Object.keys(input).length ? `?input=${encodeURIComponent(JSON.stringify(input))}` : "");
 const response = await fetch(url, {method: spec.method, headers: {"Content-Type":"application/json", "API-Version":"1", ...(data.session ? {Authorization:`Bearer ${data.session.access_token}`} : {})}, ...(query ? {} : {body:JSON.stringify(input)})});
 if (!response.ok) throw new Error("Could not complete action");
 return await response.json() as T;
}
const operations: Record<string,{method:string;path:string}> = {
  "clearCheckedItems": {
    "method": "POST",
    "path": "/api/public/shopping-clear"
  },
  "createAccount": {
    "method": "POST",
    "path": "/api/public/accounts"
  },
  "createBill": {
    "method": "POST",
    "path": "/api/public/bills"
  },
  "createCategory": {
    "method": "POST",
    "path": "/api/public/categories"
  },
  "createDocument": {
    "method": "POST",
    "path": "/api/public/documents"
  },
  "createEvent": {
    "method": "POST",
    "path": "/api/public/events"
  },
  "createFamilyDate": {
    "method": "POST",
    "path": "/api/public/family-dates"
  },
  "createFamilyMember": {
    "method": "POST",
    "path": "/api/public/family-members"
  },
  "createGoal": {
    "method": "POST",
    "path": "/api/public/goals"
  },
  "createInvite": {
    "method": "POST",
    "path": "/api/public/invites"
  },
  "createNote": {
    "method": "POST",
    "path": "/api/public/notes"
  },
  "createRecurring": {
    "method": "POST",
    "path": "/api/public/recurring"
  },
  "createShoppingItem": {
    "method": "POST",
    "path": "/api/public/shopping-items"
  },
  "createShoppingList": {
    "method": "POST",
    "path": "/api/public/shopping-lists"
  },
  "createTask": {
    "method": "POST",
    "path": "/api/public/tasks"
  },
  "createTransaction": {
    "method": "POST",
    "path": "/api/public/transactions"
  },
  "deleteAccount": {
    "method": "DELETE",
    "path": "/api/public/accounts"
  },
  "deleteBill": {
    "method": "DELETE",
    "path": "/api/public/bills"
  },
  "deleteCategory": {
    "method": "DELETE",
    "path": "/api/public/categories"
  },
  "deleteDocument": {
    "method": "DELETE",
    "path": "/api/public/documents"
  },
  "deleteEvent": {
    "method": "DELETE",
    "path": "/api/public/events"
  },
  "deleteFamilyDate": {
    "method": "DELETE",
    "path": "/api/public/family-dates"
  },
  "deleteFamilyMember": {
    "method": "DELETE",
    "path": "/api/public/family-members"
  },
  "deleteGoal": {
    "method": "DELETE",
    "path": "/api/public/goals"
  },
  "deleteInvite": {
    "method": "DELETE",
    "path": "/api/public/invites"
  },
  "deleteMyAccount": {
    "method": "DELETE",
    "path": "/api/public/profile"
  },
  "deleteNote": {
    "method": "DELETE",
    "path": "/api/public/notes"
  },
  "deleteRecurring": {
    "method": "DELETE",
    "path": "/api/public/recurring"
  },
  "deleteShoppingItem": {
    "method": "DELETE",
    "path": "/api/public/shopping-items"
  },
  "deleteShoppingList": {
    "method": "DELETE",
    "path": "/api/public/shopping-lists"
  },
  "deleteTask": {
    "method": "DELETE",
    "path": "/api/public/tasks"
  },
  "deleteTransaction": {
    "method": "DELETE",
    "path": "/api/public/transactions"
  },
  "getDocumentLink": {
    "method": "GET",
    "path": "/api/public/documents"
  },
  "getSnapshot": {
    "method": "GET",
    "path": "/api/public/household"
  },
  "importTransactions": {
    "method": "POST",
    "path": "/api/public/transactions-list"
  },
  "listTransactions": {
    "method": "GET",
    "path": "/api/public/transactions-list"
  },
  "setBillPaid": {
    "method": "POST",
    "path": "/api/public/bills-pay"
  },
  "setTaskDone": {
    "method": "POST",
    "path": "/api/public/tasks-done"
  },
  "startDocumentUpload": {
    "method": "POST",
    "path": "/api/public/documents-upload"
  },
  "updateAccount": {
    "method": "PATCH",
    "path": "/api/public/accounts"
  },
  "updateBill": {
    "method": "PATCH",
    "path": "/api/public/bills"
  },
  "updateCategory": {
    "method": "PATCH",
    "path": "/api/public/categories"
  },
  "updateDocument": {
    "method": "PATCH",
    "path": "/api/public/documents"
  },
  "updateEvent": {
    "method": "PATCH",
    "path": "/api/public/events"
  },
  "updateFamilyDate": {
    "method": "PATCH",
    "path": "/api/public/family-dates"
  },
  "updateFamilyMember": {
    "method": "PATCH",
    "path": "/api/public/family-members"
  },
  "updateGoal": {
    "method": "PATCH",
    "path": "/api/public/goals"
  },
  "updateHousehold": {
    "method": "PATCH",
    "path": "/api/public/household"
  },
  "updateNote": {
    "method": "PATCH",
    "path": "/api/public/notes"
  },
  "updateProfile": {
    "method": "PATCH",
    "path": "/api/public/profile"
  },
  "updateRecurring": {
    "method": "PATCH",
    "path": "/api/public/recurring"
  },
  "updateShoppingItem": {
    "method": "PATCH",
    "path": "/api/public/shopping-items"
  },
  "updateShoppingList": {
    "method": "PATCH",
    "path": "/api/public/shopping-lists"
  },
  "updateTask": {
    "method": "PATCH",
    "path": "/api/public/tasks"
  },
  "updateTransaction": {
    "method": "PATCH",
    "path": "/api/public/transactions"
  }
};
