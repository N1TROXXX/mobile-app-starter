// Every word the app shows, in English, Swedish and Georgian. Each person picks their own language.
export type Lang = "en" | "sv" | "ka";

const en = {
  reminders: "Reminders", remindersBody: "Get a quiet reminder for tasks due today, and 30 minutes before calendar events. Private details stay hidden on the lock screen.", remindersOn: "Reminders are on", enableReminders: "Enable reminders", continue: "Continue",
  kitchen:"Kitchen", more:"More",
  // navigation
  home: "Home", money: "Money", shopping: "Shopping", calendar: "Calendar", tasks: "Tasks", family: "Family", documents: "Documents", settings: "Settings",
  // common
  save: "Save", cancel: "Cancel", delete: "Delete", edit: "Edit", add: "Add", done: "Done", undo: "Undo", retry: "Try again", close: "Close", search: "Search",
  all: "All", none: "None", today: "Today", tomorrow: "Tomorrow", yesterday: "Yesterday", optional: "optional", name: "Name", title: "Title", notes: "Notes",
  amount: "Amount", date: "Date", category: "Category", shared: "Shared", personal: "Personal", who: "Whose", both: "Both of us", repeat: "Repeats",
  deleted: "Deleted", saved: "Saved", loadFailed: "Couldn't load your household. Check your connection.", saveFailed: "Couldn't save that. Try again.",
  backendOff: "Your household data isn't reachable from this preview.",
  confirmDelete: "Delete this?", confirmDeleteBody: "This can't be undone.", required: "Fill this in", invalidAmount: "Enter an amount, like 249,50", invalidTime: "Use a time like 14:30", invalidEmail: "Enter a valid email address",
  // repeat
  r_none: "Doesn't repeat", r_daily: "Every day", r_weekly: "Every week", r_monthly: "Every month", r_yearly: "Every year", until: "Until", noEnd: "No end date",
  // auth
  signIn: "Sign in", createAccount: "Create account", email: "Email", password: "Password", yourName: "Your name", forgot: "Forgot password?",
  tagline: "Your household, in one quiet place.", inviteOnly: "OurHome is private. Only the two of you can sign in, with an invited email.",
  haveAccount: "I already have an account", needAccount: "I've been invited", checkEmail: "Check your email", checkEmailBody: "Open the link we sent to confirm your address, then sign in here.",
  resetSent: "We sent a link to set a new password.", enterEmailFirst: "Enter your email first", passwordShort: "Use at least 8 characters",
  wrongLogin: "That email and password don't match.", notInvited: "That email hasn't been invited to this household.", signInFailed: "Couldn't sign in. Try again.", confirmFirst: "Confirm your email first — open the link we sent you.",
  // home
  goodMorning: "Good morning", goodDay: "Hello", goodEvening: "Good evening", leftThisMonth: "Left this month", income: "Income", expenses: "Expenses",
  upcomingBills: "Bills to pay", noBills: "No bills waiting", comingUp: "Coming up", nothingPlanned: "Nothing planned this week", toBuy: "To buy", allBought: "Everything is bought",
  toDo: "To do", nothingToDo: "Nothing to do. Enjoy it.", savings: "Savings", quickAdd: "Add", expense: "Expense", task: "Task", event: "Event", item: "Item", seeAll: "See all",
  overdue: "Overdue", dueIn: "in {n} days", ofItems: "{a} of {b} bought", week: "Week",
  // money
  month: "Month", transactions: "Transactions", bills: "Bills", budgets: "Budgets", goals: "Goals", reports: "Reports", repeating: "Repeating", accounts: "Accounts", categories: "Categories",
  transfer: "Transfer", newTransaction: "New transaction", editTransaction: "Edit transaction", type: "Type", account: "Account", fromAccount: "From account", toAccount: "To account", noAccount: "No account",
  noCategory: "No category", noTransactions: "No transactions yet", noTransactionsBody: "Add what you earn and spend, and the month fills in here.", noMatches: "Nothing matches",
  budget: "Monthly budget", budgetLeft: "{a} left", budgetOver: "{a} over", noBudgets: "No budgets yet", noBudgetsBody: "Set a monthly budget on a category to follow it here.", setBudget: "Set budgets",
  spending: "Spending", byCategory: "By category", noSpending: "No spending this month",
  newBill: "New bill", editBill: "Edit bill", dueDate: "Due", paid: "Paid", unpaid: "Unpaid", markPaid: "Mark paid", markUnpaid: "Mark unpaid", noBillsBody: "Add rent, electricity or anything with a due date.",
  paidOn: "Paid {d}", billPaidNote: "Paying a bill adds it to this month's expenses.",
  newGoal: "New goal", editGoal: "Edit goal", target: "Target", savedSoFar: "Saved so far", targetDate: "Target date", noGoals: "No savings goals yet", noGoalsBody: "Save towards something together.", addMoney: "Add money", ofTarget: "of {a}", goalReached: "Reached",
  newRepeating: "New repeating", editRepeating: "Edit repeating", bill: "Bill", frequency: "How often", nextOn: "Next", active: "Active", noRepeating: "Nothing repeats yet", noRepeatingBody: "Salary, rent and subscriptions can add themselves.",
  f_weekly: "Weekly", f_monthly: "Monthly", f_yearly: "Yearly",
  newAccount: "New account", editAccount: "Edit account", openingBalance: "Opening balance", noAccounts: "No accounts yet", noAccountsBody: "Accounts are optional. Add them to follow balances.", balance: "Balance",
  newCategory: "New category", editCategory: "Edit category", color: "Colour", yearly: "Year", monthly: "Monthly", net: "Net", total: "Total",
  exportCsv: "Export CSV", importCsv: "Import CSV", importTitle: "Import transactions", importBody: "Paste a CSV, or choose a file. Columns: date, amount, and optionally type, title, category, account.",
  chooseFile: "Choose file", importN: "Import {n} transactions", imported: "Imported {n} transactions", skippedN: "{n} rows can't be read and will be skipped", nothingToImport: "No transactions found in that text",
  filters: "Filters", from: "From", to: "To", clearFilters: "Clear filters", exported: "Export ready",
  // categories
  c_housing: "Housing", c_groceries: "Groceries", c_transport: "Transport", c_utilities: "Utilities", c_children: "Children", c_health: "Health", c_leisure: "Leisure", c_insurance: "Insurance", c_other: "Other",
  c_salary: "Salary", c_benefits: "Benefits", c_other_income: "Other income",
  // shopping
  l_groceries: "Groceries", l_household: "Household", l_children: "Children", newList: "New list", editList: "Edit list", addItem: "Add an item", editItem: "Edit item", quantity: "Quantity", price: "Estimated price",
  estTotal: "Estimated total", clearBought: "Clear bought", often: "Bought often", emptyList: "This list is empty", emptyListBody: "Add what you need. It shows up on both phones.", bought: "Bought", deleteList: "Delete list",
  s_produce: "Fruit & veg", s_dairy: "Dairy", s_meat: "Meat & fish", s_bakery: "Bread", s_pantry: "Pantry", s_frozen: "Frozen", s_drinks: "Drinks", s_household: "Household", s_baby: "Baby", s_other: "Other",
  // calendar
  day: "Day", weekView: "Week", newEvent: "New event", editEvent: "Edit event", allDay: "All day", starts: "Starts", ends: "Ends", location: "Place", noEvents: "Nothing this day",
  e_medical: "Medical", e_work: "Work", e_birthday: "Birthday", e_reminder: "Reminder", e_family: "Family", e_other: "Other", birthdayOf: "{n}'s birthday",
  // tasks
  newTask: "New task", editTask: "Edit task", assignee: "Who does it", anyone: "Anyone", due: "Due", priority: "Priority", p_low: "Low", p_normal: "Normal", p_high: "High",
  chores: "Chores", maintenance: "Maintenance", kind: "Kind", pending: "To do", completed: "Done", noTasks: "No tasks here", noTasksBody: "Add chores and home maintenance, and share them out.",
  sharedNotes: "Shared notes", newNote: "New note", editNote: "Edit note", noNotes: "No notes yet", noNotesBody: "Write things you both need to remember.", note: "Note", mine: "Mine",
  // family
  members: "People", addPerson: "Add person", editPerson: "Edit person", adult: "Adult", child: "Child", birthday: "Birthday", yearsOld: "{n} years", turns: "turns {n}",
  importantDates: "Important dates", milestones: "Milestones", newDate: "New date", editDate: "Edit date", everyYear: "Every year", person: "Person", everyone: "Everyone", noDates: "No dates yet", noMilestones: "No milestones yet",
  pregnancy: "Pregnancy", dueOn: "Due date", pregWeek: "Week {w}", pregDays: "+{d} days", daysToGo: "{n} days to go", addDueDate: "Add a due date", removeDueDate: "Remove due date", trimester: "Trimester {n}",
  familyNotes: "Family notes", milestone: "Milestone", relation: "Role",
  // documents
  newDocument: "Add document", editDocument: "Edit document", receipt: "Receipt", warranty: "Warranty", otherDoc: "Other", receipts: "Receipts", warranties: "Warranties", validUntil: "Valid until",
  noDocuments: "No documents yet", noDocumentsBody: "Keep receipts, warranties and important papers here, private to the two of you.", open: "Open", uploading: "Uploading…", uploadFailed: "Couldn't upload that file.", openFailed: "Couldn't open that file.",
  expired: "Expired", expiresIn: "{n} days left", pickerMissing: "Choosing files needs the newest version of the app. Reopen it in a few minutes.", file: "File", pickFile: "Choose a file",
  // settings
  language: "Language", theme: "Appearance", th_system: "Automatic", th_light: "Light", th_dark: "Dark", profile: "Profile", household: "Household", householdName: "Household name",
  invitePartner: "Invite your partner", inviteBody: "Enter their email. They create their account with it in the app.", invited: "Invited", removeInvite: "Remove invitation", twoAdults: "Both adults have joined. No one else can sign up.",
  signOut: "Sign out", deleteAccount: "Delete my account", deleteAccountBody: "Your sign-in is removed. The household's data stays for your partner.", privacy: "Privacy", privacyBody: "OurHome stores what the two of you enter — money, lists, calendar, tasks, family notes and documents — only to show it to the two of you. Nothing is shared, sold or used for advertising. Files are kept in private storage. Delete your account here at any time.",
  you: "You", owner: "Owner", version: "Version",
} as const;

export type Key = keyof typeof en;
type Dict = Record<Key, string>;

const sv: Dict = {
  reminders: "Påminnelser", remindersBody: "Få en diskret påminnelse om dagens räkningar och sysslor, och 30 minuter före kalenderhändelser. Privata detaljer döljs på låsskärmen.", remindersOn: "Påminnelser är på", enableReminders: "Slå på påminnelser", continue: "Fortsätt",
  kitchen:"Kök", more:"Mer", home: "Hem", money: "Ekonomi", shopping: "Inköp", calendar: "Kalender", tasks: "Sysslor", family: "Familj", documents: "Dokument", settings: "Inställningar",
  save: "Spara", cancel: "Avbryt", delete: "Ta bort", edit: "Ändra", add: "Lägg till", done: "Klar", undo: "Ångra", retry: "Försök igen", close: "Stäng", search: "Sök",
  all: "Alla", none: "Ingen", today: "Idag", tomorrow: "Imorgon", yesterday: "Igår", optional: "valfritt", name: "Namn", title: "Rubrik", notes: "Anteckningar",
  amount: "Belopp", date: "Datum", category: "Kategori", shared: "Gemensam", personal: "Personlig", who: "Vems", both: "Båda", repeat: "Upprepas",
  deleted: "Borttagen", saved: "Sparat", loadFailed: "Det gick inte att hämta ert hushåll. Kontrollera anslutningen.", saveFailed: "Det gick inte att spara. Försök igen.",
  backendOff: "Hushållets uppgifter kan inte nås från den här förhandsvisningen.",
  confirmDelete: "Ta bort?", confirmDeleteBody: "Det går inte att ångra.", required: "Fyll i detta", invalidAmount: "Ange ett belopp, t.ex. 249,50", invalidTime: "Ange en tid som 14:30", invalidEmail: "Ange en giltig e-postadress",
  r_none: "Upprepas inte", r_daily: "Varje dag", r_weekly: "Varje vecka", r_monthly: "Varje månad", r_yearly: "Varje år", until: "Till och med", noEnd: "Inget slutdatum",
  signIn: "Logga in", createAccount: "Skapa konto", email: "E-post", password: "Lösenord", yourName: "Ditt namn", forgot: "Glömt lösenordet?",
  tagline: "Ert hushåll, samlat på ett lugnt ställe.", inviteOnly: "OurHome är privat. Bara ni två kan logga in, med en inbjuden e-postadress.",
  haveAccount: "Jag har redan ett konto", needAccount: "Jag har blivit inbjuden", checkEmail: "Kolla din e-post", checkEmailBody: "Öppna länken vi skickade för att bekräfta adressen och logga sedan in här.",
  resetSent: "Vi har skickat en länk för att välja nytt lösenord.", enterEmailFirst: "Ange din e-post först", passwordShort: "Använd minst 8 tecken",
  wrongLogin: "E-post och lösenord stämmer inte.", notInvited: "Den e-postadressen är inte inbjuden till hushållet.", signInFailed: "Det gick inte att logga in. Försök igen.", confirmFirst: "Bekräfta din e-post först – öppna länken vi skickade.",
  goodMorning: "God morgon", goodDay: "Hej", goodEvening: "God kväll", leftThisMonth: "Kvar denna månad", income: "Inkomster", expenses: "Utgifter",
  upcomingBills: "Räkningar att betala", noBills: "Inga räkningar väntar", comingUp: "På gång", nothingPlanned: "Inget planerat den här veckan", toBuy: "Att köpa", allBought: "Allt är köpt",
  toDo: "Att göra", nothingToDo: "Inget att göra. Njut.", savings: "Sparande", quickAdd: "Lägg till", expense: "Utgift", task: "Syssla", event: "Händelse", item: "Vara", seeAll: "Visa alla",
  overdue: "Försenad", dueIn: "om {n} dagar", ofItems: "{a} av {b} köpta", week: "Vecka",
  month: "Månad", transactions: "Transaktioner", bills: "Räkningar", budgets: "Budgetar", goals: "Mål", reports: "Rapporter", repeating: "Återkommande", accounts: "Konton", categories: "Kategorier",
  transfer: "Överföring", newTransaction: "Ny transaktion", editTransaction: "Ändra transaktion", type: "Typ", account: "Konto", fromAccount: "Från konto", toAccount: "Till konto", noAccount: "Inget konto",
  noCategory: "Ingen kategori", noTransactions: "Inga transaktioner än", noTransactionsBody: "Lägg till det ni tjänar och spenderar, så fylls månaden på här.", noMatches: "Inget matchar",
  budget: "Månadsbudget", budgetLeft: "{a} kvar", budgetOver: "{a} över", noBudgets: "Inga budgetar än", noBudgetsBody: "Sätt en månadsbudget på en kategori för att följa den här.", setBudget: "Sätt budgetar",
  spending: "Utgifter", byCategory: "Per kategori", noSpending: "Inga utgifter den här månaden",
  newBill: "Ny räkning", editBill: "Ändra räkning", dueDate: "Förfaller", paid: "Betald", unpaid: "Obetald", markPaid: "Markera betald", markUnpaid: "Markera obetald", noBillsBody: "Lägg till hyra, el eller annat med förfallodag.",
  paidOn: "Betald {d}", billPaidNote: "När en räkning betalas läggs den till månadens utgifter.",
  newGoal: "Nytt mål", editGoal: "Ändra mål", target: "Mål", savedSoFar: "Sparat hittills", targetDate: "Måldatum", noGoals: "Inga sparmål än", noGoalsBody: "Spara till något tillsammans.", addMoney: "Sätt in", ofTarget: "av {a}", goalReached: "Uppnått",
  newRepeating: "Ny återkommande", editRepeating: "Ändra återkommande", bill: "Räkning", frequency: "Hur ofta", nextOn: "Nästa", active: "Aktiv", noRepeating: "Inget återkommer än", noRepeatingBody: "Lön, hyra och abonnemang kan läggas in av sig själva.",
  f_weekly: "Varje vecka", f_monthly: "Varje månad", f_yearly: "Varje år",
  newAccount: "Nytt konto", editAccount: "Ändra konto", openingBalance: "Ingående saldo", noAccounts: "Inga konton än", noAccountsBody: "Konton är valfria. Lägg till dem för att följa saldon.", balance: "Saldo",
  newCategory: "Ny kategori", editCategory: "Ändra kategori", color: "Färg", yearly: "År", monthly: "Månadsvis", net: "Netto", total: "Totalt",
  exportCsv: "Exportera CSV", importCsv: "Importera CSV", importTitle: "Importera transaktioner", importBody: "Klistra in en CSV eller välj en fil. Kolumner: datum, belopp och valfritt typ, rubrik, kategori, konto.",
  chooseFile: "Välj fil", importN: "Importera {n} transaktioner", imported: "{n} transaktioner importerade", skippedN: "{n} rader kan inte läsas och hoppas över", nothingToImport: "Inga transaktioner hittades i texten",
  filters: "Filter", from: "Från", to: "Till", clearFilters: "Rensa filter", exported: "Exporten är klar",
  c_housing: "Boende", c_groceries: "Mat", c_transport: "Transport", c_utilities: "El & vatten", c_children: "Barn", c_health: "Hälsa", c_leisure: "Fritid", c_insurance: "Försäkring", c_other: "Övrigt",
  c_salary: "Lön", c_benefits: "Bidrag", c_other_income: "Övrig inkomst",
  l_groceries: "Matvaror", l_household: "Hushåll", l_children: "Barn", newList: "Ny lista", editList: "Ändra lista", addItem: "Lägg till en vara", editItem: "Ändra vara", quantity: "Antal", price: "Uppskattat pris",
  estTotal: "Uppskattad summa", clearBought: "Rensa köpta", often: "Köps ofta", emptyList: "Listan är tom", emptyListBody: "Lägg till det ni behöver. Det syns på bådas telefoner.", bought: "Köpt", deleteList: "Ta bort listan",
  s_produce: "Frukt & grönt", s_dairy: "Mejeri", s_meat: "Kött & fisk", s_bakery: "Bröd", s_pantry: "Skafferi", s_frozen: "Fryst", s_drinks: "Dryck", s_household: "Hushåll", s_baby: "Baby", s_other: "Övrigt",
  day: "Dag", weekView: "Vecka", newEvent: "Ny händelse", editEvent: "Ändra händelse", allDay: "Heldag", starts: "Börjar", ends: "Slutar", location: "Plats", noEvents: "Inget den här dagen",
  e_medical: "Vård", e_work: "Arbete", e_birthday: "Födelsedag", e_reminder: "Påminnelse", e_family: "Familj", e_other: "Övrigt", birthdayOf: "{n} fyller år",
  newTask: "Ny syssla", editTask: "Ändra syssla", assignee: "Vem gör det", anyone: "Vem som helst", due: "Senast", priority: "Prioritet", p_low: "Låg", p_normal: "Normal", p_high: "Hög",
  chores: "Sysslor", maintenance: "Underhåll", kind: "Sort", pending: "Att göra", completed: "Klara", noTasks: "Inga sysslor här", noTasksBody: "Lägg till sysslor och underhåll av hemmet och dela upp dem.",
  sharedNotes: "Gemensamma anteckningar", newNote: "Ny anteckning", editNote: "Ändra anteckning", noNotes: "Inga anteckningar än", noNotesBody: "Skriv det ni båda behöver komma ihåg.", note: "Anteckning", mine: "Mina",
  members: "Personer", addPerson: "Lägg till person", editPerson: "Ändra person", adult: "Vuxen", child: "Barn", birthday: "Födelsedag", yearsOld: "{n} år", turns: "fyller {n}",
  importantDates: "Viktiga datum", milestones: "Milstolpar", newDate: "Nytt datum", editDate: "Ändra datum", everyYear: "Varje år", person: "Person", everyone: "Alla", noDates: "Inga datum än", noMilestones: "Inga milstolpar än",
  pregnancy: "Graviditet", dueOn: "Beräknad förlossning", pregWeek: "Vecka {w}", pregDays: "+{d} dagar", daysToGo: "{n} dagar kvar", addDueDate: "Lägg till beräknat datum", removeDueDate: "Ta bort datumet", trimester: "Trimester {n}",
  familyNotes: "Familjeanteckningar", milestone: "Milstolpe", relation: "Roll",
  newDocument: "Lägg till dokument", editDocument: "Ändra dokument", receipt: "Kvitto", warranty: "Garanti", otherDoc: "Övrigt", receipts: "Kvitton", warranties: "Garantier", validUntil: "Gäller till",
  noDocuments: "Inga dokument än", noDocumentsBody: "Spara kvitton, garantier och viktiga papper här, privat för er två.", open: "Öppna", uploading: "Laddar upp…", uploadFailed: "Det gick inte att ladda upp filen.", openFailed: "Det gick inte att öppna filen.",
  expired: "Har gått ut", expiresIn: "{n} dagar kvar", pickerMissing: "För att välja filer behövs den senaste versionen av appen. Öppna den igen om några minuter.", file: "Fil", pickFile: "Välj en fil",
  language: "Språk", theme: "Utseende", th_system: "Automatiskt", th_light: "Ljust", th_dark: "Mörkt", profile: "Profil", household: "Hushåll", householdName: "Hushållets namn",
  invitePartner: "Bjud in din partner", inviteBody: "Ange partnerns e-post. Hen skapar sitt konto med den i appen.", invited: "Inbjuden", removeInvite: "Ta bort inbjudan", twoAdults: "Båda vuxna har gått med. Ingen annan kan skapa konto.",
  signOut: "Logga ut", deleteAccount: "Ta bort mitt konto", deleteAccountBody: "Din inloggning tas bort. Hushållets uppgifter finns kvar för din partner.", privacy: "Integritet", privacyBody: "OurHome sparar det ni två skriver in – ekonomi, listor, kalender, sysslor, familjeanteckningar och dokument – bara för att visa det för er två. Inget delas, säljs eller används för reklam. Filer ligger i privat lagring. Du kan ta bort ditt konto här när som helst.",
  you: "Du", owner: "Ägare", version: "Version",
};

const ka: Dict = {
  reminders: "შეხსენებები", remindersBody: "მიიღეთ შეხსენება დღევანდელ ქვითრებსა და საქმეებზე და ღონისძიებამდე 30 წუთით ადრე. პირადი დეტალები დაბლოკილ ეკრანზე დამალულია.", remindersOn: "შეხსენებები ჩართულია", enableReminders: "შეხსენებების ჩართვა", continue: "გაგრძელება",
  kitchen:"სამზარეულო", more:"მეტი", home: "მთავარი", money: "ფინანსები", shopping: "საყიდლები", calendar: "კალენდარი", tasks: "საქმეები", family: "ოჯახი", documents: "დოკუმენტები", settings: "პარამეტრები",
  save: "შენახვა", cancel: "გაუქმება", delete: "წაშლა", edit: "შეცვლა", add: "დამატება", done: "მზადაა", undo: "დაბრუნება", retry: "თავიდან ცდა", close: "დახურვა", search: "ძიება",
  all: "ყველა", none: "არცერთი", today: "დღეს", tomorrow: "ხვალ", yesterday: "გუშინ", optional: "არასავალდებულო", name: "სახელი", title: "სათაური", notes: "ჩანაწერები",
  amount: "თანხა", date: "თარიღი", category: "კატეგორია", shared: "საერთო", personal: "პირადი", who: "ვისი", both: "ორივე", repeat: "მეორდება",
  deleted: "წაიშალა", saved: "შენახულია", loadFailed: "ოჯახის მონაცემები ვერ ჩაიტვირთა. შეამოწმეთ კავშირი.", saveFailed: "ვერ შეინახა. სცადეთ თავიდან.",
  backendOff: "ამ გადახედვიდან ოჯახის მონაცემებთან კავშირი არ არის.",
  confirmDelete: "წავშალოთ?", confirmDeleteBody: "ამის დაბრუნება შეუძლებელია.", required: "შეავსეთ ეს ველი", invalidAmount: "შეიყვანეთ თანხა, მაგ. 249,50", invalidTime: "შეიყვანეთ დრო, მაგ. 14:30", invalidEmail: "შეიყვანეთ სწორი ელფოსტა",
  r_none: "არ მეორდება", r_daily: "ყოველდღე", r_weekly: "ყოველ კვირა", r_monthly: "ყოველ თვე", r_yearly: "ყოველ წელს", until: "ბოლო დღე", noEnd: "უვადოდ",
  signIn: "შესვლა", createAccount: "ანგარიშის შექმნა", email: "ელფოსტა", password: "პაროლი", yourName: "თქვენი სახელი", forgot: "დაგავიწყდათ პაროლი?",
  tagline: "თქვენი ოჯახი ერთ მშვიდ ადგილას.", inviteOnly: "OurHome დახურულია. შესვლა მხოლოდ თქვენ ორს შეგიძლიათ, მოწვეული ელფოსტით.",
  haveAccount: "უკვე მაქვს ანგარიში", needAccount: "მომიწვიეს", checkEmail: "შეამოწმეთ ელფოსტა", checkEmailBody: "გახსენით გამოგზავნილი ბმული მისამართის დასადასტურებლად და შემდეგ შედით აქ.",
  resetSent: "ახალი პაროლის დასაყენებელი ბმული გამოგზავნილია.", enterEmailFirst: "ჯერ შეიყვანეთ ელფოსტა", passwordShort: "გამოიყენეთ მინიმუმ 8 სიმბოლო",
  wrongLogin: "ელფოსტა და პაროლი არ ემთხვევა.", notInvited: "ეს ელფოსტა ოჯახში მოწვეული არ არის.", signInFailed: "შესვლა ვერ მოხერხდა. სცადეთ თავიდან.", confirmFirst: "ჯერ დაადასტურეთ ელფოსტა — გახსენით გამოგზავნილი ბმული.",
  goodMorning: "დილა მშვიდობისა", goodDay: "გამარჯობა", goodEvening: "საღამო მშვიდობისა", leftThisMonth: "ამ თვეში დარჩა", income: "შემოსავალი", expenses: "ხარჯები",
  upcomingBills: "გადასახდელი ქვითრები", noBills: "გადასახდელი არაფერია", comingUp: "მალე", nothingPlanned: "ამ კვირაში არაფერია დაგეგმილი", toBuy: "საყიდელი", allBought: "ყველაფერი ნაყიდია",
  toDo: "გასაკეთებელი", nothingToDo: "გასაკეთებელი არაფერია. დაისვენეთ.", savings: "დანაზოგი", quickAdd: "დამატება", expense: "ხარჯი", task: "საქმე", event: "ღონისძიება", item: "ნივთი", seeAll: "ყველას ნახვა",
  overdue: "ვადაგასული", dueIn: "{n} დღეში", ofItems: "ნაყიდია {a} / {b}", week: "კვირა",
  month: "თვე", transactions: "ტრანზაქციები", bills: "ქვითრები", budgets: "ბიუჯეტები", goals: "მიზნები", reports: "ანგარიშები", repeating: "განმეორებადი", accounts: "ანგარიშები", categories: "კატეგორიები",
  transfer: "გადარიცხვა", newTransaction: "ახალი ტრანზაქცია", editTransaction: "ტრანზაქციის შეცვლა", type: "ტიპი", account: "ანგარიში", fromAccount: "ანგარიშიდან", toAccount: "ანგარიშზე", noAccount: "ანგარიშის გარეშე",
  noCategory: "კატეგორიის გარეშე", noTransactions: "ტრანზაქციები ჯერ არ არის", noTransactionsBody: "დაამატეთ შემოსავალი და ხარჯები — თვე აქ შეივსება.", noMatches: "არაფერი მოიძებნა",
  budget: "თვის ბიუჯეტი", budgetLeft: "დარჩა {a}", budgetOver: "გადაჭარბება {a}", noBudgets: "ბიუჯეტები ჯერ არ არის", noBudgetsBody: "დაუყენეთ კატეგორიას თვის ბიუჯეტი და აქ ადევნეთ თვალი.", setBudget: "ბიუჯეტების დაყენება",
  spending: "ხარჯები", byCategory: "კატეგორიების მიხედვით", noSpending: "ამ თვეში ხარჯები არ არის",
  newBill: "ახალი ქვითარი", editBill: "ქვითრის შეცვლა", dueDate: "ვადა", paid: "გადახდილი", unpaid: "გადაუხდელი", markPaid: "გადახდილად მონიშვნა", markUnpaid: "გადაუხდელად მონიშვნა", noBillsBody: "დაამატეთ ქირა, დენი ან სხვა ვადიანი გადასახადი.",
  paidOn: "გადახდილია {d}", billPaidNote: "ქვითრის გადახდა თვის ხარჯებს ემატება.",
  newGoal: "ახალი მიზანი", editGoal: "მიზნის შეცვლა", target: "მიზანი", savedSoFar: "დაგროვილი", targetDate: "მიზნის თარიღი", noGoals: "დანაზოგის მიზნები ჯერ არ არის", noGoalsBody: "დააგროვეთ რამისთვის ერთად.", addMoney: "თანხის დამატება", ofTarget: "{a}-დან", goalReached: "მიღწეულია",
  newRepeating: "ახალი განმეორებადი", editRepeating: "განმეორებადის შეცვლა", bill: "ქვითარი", frequency: "რამდენად ხშირად", nextOn: "შემდეგი", active: "აქტიური", noRepeating: "განმეორებადი ჯერ არ არის", noRepeatingBody: "ხელფასი, ქირა და გამოწერები თავისით დაემატება.",
  f_weekly: "ყოველკვირეული", f_monthly: "ყოველთვიური", f_yearly: "ყოველწლიური",
  newAccount: "ახალი ანგარიში", editAccount: "ანგარიშის შეცვლა", openingBalance: "საწყისი ნაშთი", noAccounts: "ანგარიშები ჯერ არ არის", noAccountsBody: "ანგარიშები არასავალდებულოა. დაამატეთ ნაშთების სანახავად.", balance: "ნაშთი",
  newCategory: "ახალი კატეგორია", editCategory: "კატეგორიის შეცვლა", color: "ფერი", yearly: "წელი", monthly: "თვეების მიხედვით", net: "სხვაობა", total: "სულ",
  exportCsv: "CSV ექსპორტი", importCsv: "CSV იმპორტი", importTitle: "ტრანზაქციების იმპორტი", importBody: "ჩასვით CSV ან აირჩიეთ ფაილი. სვეტები: თარიღი, თანხა და სურვილისამებრ ტიპი, სათაური, კატეგორია, ანგარიში.",
  chooseFile: "ფაილის არჩევა", importN: "{n} ტრანზაქციის იმპორტი", imported: "დაემატა {n} ტრანზაქცია", skippedN: "{n} სტრიქონი ვერ იკითხება და გამოტოვდება", nothingToImport: "ტექსტში ტრანზაქციები ვერ მოიძებნა",
  filters: "ფილტრები", from: "დან", to: "მდე", clearFilters: "ფილტრების გასუფთავება", exported: "ექსპორტი მზადაა",
  c_housing: "საცხოვრებელი", c_groceries: "სურსათი", c_transport: "ტრანსპორტი", c_utilities: "კომუნალური", c_children: "ბავშვები", c_health: "ჯანმრთელობა", c_leisure: "დასვენება", c_insurance: "დაზღვევა", c_other: "სხვა",
  c_salary: "ხელფასი", c_benefits: "დახმარებები", c_other_income: "სხვა შემოსავალი",
  l_groceries: "სურსათი", l_household: "სახლისთვის", l_children: "ბავშვებისთვის", newList: "ახალი სია", editList: "სიის შეცვლა", addItem: "ნივთის დამატება", editItem: "ნივთის შეცვლა", quantity: "რაოდენობა", price: "სავარაუდო ფასი",
  estTotal: "სავარაუდო ჯამი", clearBought: "ნაყიდის გასუფთავება", often: "ხშირად ნაყიდი", emptyList: "სია ცარიელია", emptyListBody: "დაამატეთ, რაც გჭირდებათ. ორივე ტელეფონზე გამოჩნდება.", bought: "ნაყიდი", deleteList: "სიის წაშლა",
  s_produce: "ხილი და ბოსტნეული", s_dairy: "რძის პროდუქტები", s_meat: "ხორცი და თევზი", s_bakery: "პური", s_pantry: "მარაგი", s_frozen: "გაყინული", s_drinks: "სასმელები", s_household: "სახლისთვის", s_baby: "ჩვილისთვის", s_other: "სხვა",
  day: "დღე", weekView: "კვირა", newEvent: "ახალი ღონისძიება", editEvent: "ღონისძიების შეცვლა", allDay: "მთელი დღე", starts: "იწყება", ends: "მთავრდება", location: "ადგილი", noEvents: "ამ დღეს არაფერია",
  e_medical: "ექიმი", e_work: "სამსახური", e_birthday: "დაბადების დღე", e_reminder: "შეხსენება", e_family: "ოჯახი", e_other: "სხვა", birthdayOf: "{n} — დაბადების დღე",
  newTask: "ახალი საქმე", editTask: "საქმის შეცვლა", assignee: "ვინ აკეთებს", anyone: "ნებისმიერი", due: "ვადა", priority: "პრიორიტეტი", p_low: "დაბალი", p_normal: "ჩვეულებრივი", p_high: "მაღალი",
  chores: "საოჯახო საქმეები", maintenance: "მოვლა-შეკეთება", kind: "სახეობა", pending: "გასაკეთებელი", completed: "გაკეთებული", noTasks: "აქ საქმეები არ არის", noTasksBody: "დაამატეთ საოჯახო საქმეები და სახლის მოვლა და გაინაწილეთ.",
  sharedNotes: "საერთო ჩანაწერები", newNote: "ახალი ჩანაწერი", editNote: "ჩანაწერის შეცვლა", noNotes: "ჩანაწერები ჯერ არ არის", noNotesBody: "ჩაწერეთ, რაც ორივეს უნდა გახსოვდეთ.", note: "ჩანაწერი", mine: "ჩემი",
  members: "ოჯახის წევრები", addPerson: "წევრის დამატება", editPerson: "წევრის შეცვლა", adult: "ზრდასრული", child: "ბავშვი", birthday: "დაბადების დღე", yearsOld: "{n} წლის", turns: "ხდება {n} წლის",
  importantDates: "მნიშვნელოვანი თარიღები", milestones: "ეტაპები", newDate: "ახალი თარიღი", editDate: "თარიღის შეცვლა", everyYear: "ყოველ წელს", person: "წევრი", everyone: "ყველა", noDates: "თარიღები ჯერ არ არის", noMilestones: "ეტაპები ჯერ არ არის",
  pregnancy: "ორსულობა", dueOn: "მშობიარობის სავარაუდო თარიღი", pregWeek: "{w} კვირა", pregDays: "+{d} დღე", daysToGo: "დარჩა {n} დღე", addDueDate: "სავარაუდო თარიღის დამატება", removeDueDate: "თარიღის წაშლა", trimester: "ტრიმესტრი {n}",
  familyNotes: "ოჯახის ჩანაწერები", milestone: "ეტაპი", relation: "როლი",
  newDocument: "დოკუმენტის დამატება", editDocument: "დოკუმენტის შეცვლა", receipt: "ქვითარი", warranty: "გარანტია", otherDoc: "სხვა", receipts: "ქვითრები", warranties: "გარანტიები", validUntil: "მოქმედია",
  noDocuments: "დოკუმენტები ჯერ არ არის", noDocumentsBody: "შეინახეთ აქ ქვითრები, გარანტიები და მნიშვნელოვანი საბუთები — მხოლოდ თქვენ ორისთვის.", open: "გახსნა", uploading: "იტვირთება…", uploadFailed: "ფაილი ვერ აიტვირთა.", openFailed: "ფაილი ვერ გაიხსნა.",
  expired: "ვადა გაუვიდა", expiresIn: "დარჩა {n} დღე", pickerMissing: "ფაილების ასარჩევად საჭიროა აპის უახლესი ვერსია. გახსენით თავიდან რამდენიმე წუთში.", file: "ფაილი", pickFile: "ფაილის არჩევა",
  language: "ენა", theme: "იერსახე", th_system: "ავტომატური", th_light: "ნათელი", th_dark: "მუქი", profile: "პროფილი", household: "ოჯახი", householdName: "ოჯახის სახელი",
  invitePartner: "მოიწვიეთ მეუღლე", inviteBody: "შეიყვანეთ მისი ელფოსტა. ის ამ მისამართით შექმნის ანგარიშს აპში.", invited: "მოწვეულია", removeInvite: "მოწვევის გაუქმება", twoAdults: "ორივე ზრდასრული შემოუერთდა. სხვა ვერავინ დარეგისტრირდება.",
  signOut: "გასვლა", deleteAccount: "ჩემი ანგარიშის წაშლა", deleteAccountBody: "თქვენი ანგარიში წაიშლება. ოჯახის მონაცემები მეუღლეს დარჩება.", privacy: "კონფიდენციალურობა", privacyBody: "OurHome ინახავს იმას, რასაც თქვენ ორი შეიყვანთ — ფინანსებს, სიებს, კალენდარს, საქმეებს, ოჯახის ჩანაწერებსა და დოკუმენტებს — მხოლოდ თქვენ ორისთვის საჩვენებლად. არაფერი ზიარდება, იყიდება ან გამოიყენება რეკლამისთვის. ფაილები დახურულ საცავში ინახება. ანგარიშის წაშლა აქ ნებისმიერ დროს შეგიძლიათ.",
  you: "თქვენ", owner: "მფლობელი", version: "ვერსია",
};

export const dictionaries: Record<Lang, Dict> = { en, sv, ka };
export const languageNames: Record<Lang, string> = { en: "English", sv: "Svenska", ka: "ქართული" };
export const locales: Record<Lang, string> = { en: "en-GB", sv: "sv-SE", ka: "ka-GE" };

export function translate(lang: Lang, key: Key, vars?: Record<string, string | number>): string {
  let out: string = dictionaries[lang][key] ?? en[key];
  if (vars) for (const [k, v] of Object.entries(vars)) out = out.replace(`{${k}}`, String(v));
  return out;
}

const formatters = new Map<string, Intl.DateTimeFormat>();
function formatter(lang: Lang, key: string, options: Intl.DateTimeFormatOptions) {
  const id = `${lang}:${key}`;
  let f = formatters.get(id);
  if (!f) {
    f = new Intl.DateTimeFormat(locales[lang], { ...options, timeZone: "UTC" });
    formatters.set(id, f);
  }
  return f;
}
const utc = (day: string) => {
  const [y = 1970, m = 1, d = 1] = day.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d));
};
const kaMonths = ["იანვარი","თებერვალი","მარტი","აპრილი","მაისი","ივნისი","ივლისი","აგვისტო","სექტემბერი","ოქტომბერი","ნოემბერი","დეკემბერი"];
const kaShort = ["იან","თებ","მარ","აპრ","მაი","ივნ","ივლ","აგვ","სექ","ოქტ","ნოე","დეკ"];
const kaDays = ["კვირა","ორშაბათი","სამშაბათი","ოთხშაბათი","ხუთშაბათი","პარასკევი","შაბათი"];
const kaMonth = (day: string, short = false) => (short ? kaShort : kaMonths)[Number(day.slice(5, 7)) - 1] ?? "";
export const formatDay = (lang: Lang, day: string) => lang === "ka" ? `${Number(day.slice(8))} ${kaMonth(day, true)}` : formatter(lang, "day", { day: "numeric", month: "short" }).format(utc(day));
export const formatDayLong = (lang: Lang, day: string) => lang === "ka" ? `${kaDays[utc(day).getUTCDay()]}, ${Number(day.slice(8))} ${kaMonth(day)}` : formatter(lang, "long", { weekday: "long", day: "numeric", month: "long" }).format(utc(day));
export const formatFull = (lang: Lang, day: string) => lang === "ka" ? `${Number(day.slice(8))} ${kaMonth(day)} ${day.slice(0,4)}` : formatter(lang, "full", { day: "numeric", month: "long", year: "numeric" }).format(utc(day));
export const formatMonth = (lang: Lang, month: string) => lang === "ka" ? `${kaMonth(month+"-01")} ${month.slice(0,4)}` : formatter(lang, "month", { month: "long", year: "numeric" }).format(utc(`${month}-01`));
export const formatMonthShort = (lang: Lang, month: string) => lang === "ka" ? kaMonth(month+"-01", true) : formatter(lang, "monthShort", { month: "short" }).format(utc(`${month}-01`));
export const formatWeekday = (lang: Lang, day: string) => lang === "ka" ? (kaDays[utc(day).getUTCDay()] ?? "").slice(0,3) : formatter(lang, "weekday", { weekday: "short" }).format(utc(day));
