import { z } from "zod/v4";
const id = z.uuid(),
  text = (n = 2000) => z.string().trim().max(n),
  name = text(200).min(1),
  day = z.iso.date(),
  instant = z.iso.datetime({ offset: true });
export const IngredientLine = z.object({
  name,
  nameKa: text(200).default(""),
  nameSv: text(200).default(""),
  quantity: z.number().nonnegative().max(100000),
  unit: text(40),
  scalable: z.boolean().default(true),
  optional: z.boolean().default(false),
  alternative: text(200).default(""),
});
export const Step = z.object({
  text: name.max(5000),
  minutes: z.number().int().min(0).max(1440).default(0),
});
export const RecipeInput = z.object({
  title: name,
  titleKa: text(200).default(""),
  titleSv: text(200).default(""),
  description: text(6000).default(""),
  cuisine: text(60).default("personal"),
  region: text(100).default(""),
  category: text(60).default("main"),
  difficulty: z.enum(["easy", "medium", "advanced"]).default("medium"),
  servings: z.number().positive().max(1000).default(2),
  prepMinutes: z.number().int().min(0).max(1440).default(0),
  cookMinutes: z.number().int().min(0).max(1440).default(0),
  vegetarian: z.boolean().default(false),
  fasting: z.boolean().default(false),
  ingredients: z.array(IngredientLine).min(1).max(200),
  steps: z.array(Step).min(1).max(150),
  allergens: text(1000).default(""),
  equipment: text(1000).default(""),
  sourceUrl: text(2000).default(""),
  sourceName: text(300).default(""),
  verification: z.enum(["personal", "unreviewed", "source-reviewed", "tested"]).default("personal"),
  verifiedOn: day.nullable().default(null),
  imagePath: text(500).default(""),
  videoUrl: text(2000).default(""),
  archived: z.boolean().default(false),
  externalId: text(150).nullable().default(null),
});
export const Recipe = RecipeInput.extend({ id, createdBy: id, createdAt: instant });
export const DictionaryInput = z.object({
  name,
  nameKa: text(200).default(""),
  nameSv: text(200).default(""),
  aliases: text(1000).default(""),
  substitute: text(2000).default(""),
  source: text(2000).default(""),
});
export const Dictionary = DictionaryInput.extend({ id });
export const MealInput = z.object({
  recipeId: id.nullable().default(null),
  onDate: day,
  slot: z.enum(["breakfast", "lunch", "dinner", "dessert"]),
  title: text(200).default(""),
  servings: z.number().positive().max(1000).default(2),
});
export const Meal = MealInput.extend({ id, createdAt: instant });
export const Timer = z.object({
  id: text(100),
  label: text(200),
  duration: z.number().min(1).max(86400),
  remaining: z.number().min(0).max(86400),
  endsAt: z.number().nullable(),
  done: z.boolean().default(false),
});
export const CookingInput = z.object({
  recipeId: id.nullable().default(null),
  title: name,
  step: z.number().int().min(0).max(150).default(0),
  timers: z.array(Timer).max(30).default([]),
  completedAt: instant.nullable().default(null),
  rating: z.number().int().min(1).max(5).nullable().default(null),
  note: text(5000).default(""),
  imagePath: text(500).default(""),
});
export const Cooking = CookingInput.extend({ id, userId: id, updatedAt: instant });
export const LetterInput = z.object({
  recipientId: id,
  title: text(200).default(""),
  body: text(30000).default(""),
  stationery: z.enum(["ivory", "sage", "rose", "sand"]).default("ivory"),
  status: z.enum(["draft", "sent"]).default("draft"),
  deliverAt: instant.nullable().default(null),
});
export const Letter = LetterInput.extend({
  id,
  senderId: id,
  openedAt: instant.nullable(),
  createdAt: instant,
});
export const LinkInput = z.object({
  title: name,
  url: z
    .url()
    .max(2000)
    .refine((v) => /^https?:\/\//i.test(v), "Use an http or https link"),
  category: text(60).default("other"),
  note: text(5000).default(""),
});
export const SavedLink = LinkInput.extend({ id, createdBy: id, createdAt: instant });
export const FeedbackInput = z.object({
  recipeId: id,
  favorite: z.boolean().default(false),
  rating: z.number().int().min(1).max(5).nullable().default(null),
  note: text(5000).default(""),
});
export const Feedback = FeedbackInput.extend({ id, userId: id });
export const Widgets = z
  .array(z.enum(["calendar", "shopping", "meals", "letters", "dates", "tasks"]))
  .max(6)
  .refine((a) => new Set(a).size === a.length);
export const NotificationPreferences = z.object({
  events: z.boolean(),
  letters: z.boolean(),
  dates: z.boolean(),
  shopping: z.boolean(),
  meals: z.boolean(),
  quietStart: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/),
  quietEnd: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/),
  privatePreview: z.boolean(),
});
export const PreferencesInput = z.object({
  widgets: Widgets,
  seasonal: z.boolean(),
  heroPath: text(500),
  notifications: NotificationPreferences,
});
export const defaultPreferences = {
  widgets: ["calendar", "shopping", "meals", "letters", "dates", "tasks"] as z.infer<
    typeof Widgets
  >,
  seasonal: true,
  heroPath: "",
  notifications: {
    events: true,
    letters: true,
    dates: true,
    shopping: false,
    meals: false,
    quietStart: "22:00",
    quietEnd: "08:00",
    privatePreview: true,
  },
};
export const Notification = z.object({
  id,
  title: text(200),
  kind: text(60),
  referenceId: id.nullable(),
  availableAt: instant,
  readAt: instant.nullable(),
});
export const Attachment = z.object({
  id,
  parentKind: z.enum(["letter", "recipe", "event", "shopping", "date", "cooking", "profile"]),
  parentId: id,
  path: text(500),
  name: text(200),
  mimeType: text(100),
  sizeBytes: z.number(),
  createdBy: id,
});
export const History = z.object({
  id,
  name,
  quantity: z.coerce.number(),
  unit: text(40),
  purchasedBy: id,
  purchasedAt: instant,
});
export const Comment = z.object({
  id,
  eventId: id,
  userId: id,
  body: text(5000),
  createdAt: instant,
});
export const Lifestyle = z.object({
  preferences: PreferencesInput,
  letters: z.array(Letter),
  links: z.array(SavedLink),
  meals: z.array(Meal),
  feedback: z.array(Feedback),
  cooking: z.array(Cooking),
  notifications: z.array(Notification),
  attachments: z.array(Attachment),
  history: z.array(History),
  comments: z.array(Comment),
});
export type RecipeType = z.infer<typeof Recipe>;
export type LifestyleType = z.infer<typeof Lifestyle>;
export function titleOf(r: Pick<RecipeType, "title" | "titleKa" | "titleSv">, lang: string) {
  return lang === "ka" ? r.titleKa || r.title : lang === "sv" ? r.titleSv || r.title : r.title;
}
