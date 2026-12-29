# OurHome complete redesign

## Goal and boundaries

Turn OurHome into a warm private lifestyle home for shopping, cooking, meals, calendar, meaningful letters and family plans. The new specification replaces the finance-focused direction.

Improve the existing iPhone/Android and computer versions without rebuilding them unnecessarily. Add complete installable browser support. Do not publish, delete financial data, use paid services or invent verified recipes. Keep tasks, family information and documents accessible through More.

## Inspection findings

- TanStack Start browser and Expo native apps share one Lovable Cloud backend. Both already have home, shopping, calendar, tasks, family, documents and settings.
- Finance appears in navigation, home, reminders and shopping prices; normal app loads also fetch finance data. Removal must cover these paths, not merely hide a tab.
- The two supplied email addresses are authorized. One adult has joined. Invite-only registration and the two-member limit exist; the second adult's session and two-person behavior still need checking.
- Queries currently show no transactions, shopping items or events. Preserve financial structures regardless.
- The current calendar policy permits both household members to access all events, including those labeled personal. Owner-only privacy needs stronger policies.
- Documents are private, with a 20 MB bucket limit and five-minute read links, but no bucket MIME allowlist. New media needs parent-record authorization and validation.
- The browser manifest exists. No offline service worker or shopping mutation queue exists. Native household data is held in memory; theme/language have local preference caching.
- Inspected routes/schemas contain no recipes, dictionary, meal planner, letters, saved links or configurable widgets. These are new product modules.
- Previous checks cover basic browser flows and private API rejection, not the redesign's offline, push, timed letters or full two-person acceptance criteria.

## Phase 1 — product direction, navigation and Home

1. Remove finance from both versions: navigation, dashboard, financial routes/quick actions, product prices, totals and reminders. Stop finance reads and automatic recurring-finance processing on normal use. Preserve tables; review installed phone contracts before retiring APIs.
2. Use Home, Shopping, Kitchen, Calendar, More on phones and a complementary computer sidebar. Kitchen contains library/planner/favorites/personal recipes/history/dictionary. More keeps letters/dates/links/tasks/family/documents/profile/preferences/export/settings.
3. Replace the house logo with an original geometric O/H monogram, SVG light/dark variants, native icon, favicon, PWA and maskable icons.
4. Apply olive #263F35, sage #91A58C, ivory #F6F2E9, sand #D8C3A8 and rose #C68E8E; Georgian-compatible typography, editorial photography, restrained glass/depth and comfortable titles.
5. Redesign Home with a photo, natural greetings/date, search/notifications/profile, quick-add and personalized widgets. Persist order/hide/restore, hero and seasonal preferences per adult. Use actual household data and honest empty states. Never depict an invented family as yours.

Gate: no money/price UI; usable main navigation and Home on small phone/desktop, light/dark.

## Phase 2 — privacy, accounts and media

- Preserve account confirmation/recovery and authorized emails; test unauthorized signup/access and both adults.
- Extend existing profiles for shared single-value preferences; keep genuinely private settings separate from partner-readable profiles. Add repeated widget choices and notification preferences with owner rules.
- Tighten owner-only events and all related attachment/comment/search/export paths.
- Add private validated uploads: camera/gallery, orientation/compression, thumbnails, practical metadata removal, HEIC fallback, progress/retry, replacement/removal and short-lived links. No public household files.
- Authorize media against its parent on every link request. Draft/scheduled-letter media is sender-only before server-time release; never issue early recipient links. Document expiry after permission changes.

Gate: actual wrong-user/anonymous reads, writes and file-link requests fail.

## Phase 3 — shopping and calendar

Shopping: translated item names, units/category/store/notes/photos/links, creator/purchaser history; list reorder/archive/duplicate/move/delete, grouping/search/quick re-add, shopping mode, undo, confirmed clear-completed and text share. No prices.

Implement account-scoped offline shopping cache/outbox with stable mutation IDs, server revision checks, acknowledgements and reconnect sync. Show pending/conflicts; never silently overwrite a newer partner change. Prevent duplicate replay. Warn about unsynced changes and purge private cache on logout.

Calendar: day/week/month/agenda, descriptions, all-day/multiday events, assignment/category/member colors, locations/maps, comments/attachments/multiple reminders and owner-only/shared events. Support recurring occurrence/future/series edits and annual important dates. Use Stockholm timezone, Monday-first weeks, 24-hour time, explicit DST handling and leap-year tests. Export valid ICS and Google Calendar creation links; do not claim two-way sync. Holiday overlays require reviewed maintained Swedish/Georgian sources and correct movable dates.

Gate: two-person sync, offline replay/conflicts, personal privacy, recurrence/DST and ICS tests.

## Phase 4 — Kitchen, trusted recipes and imports

- Add normalized recipes/translations/cuisines/regions/categories, canonical ingredients/aliases/substitutions, structured quantities/steps/timers, sources/images/attribution, favorites/ratings/notes.
- Build editorial discovery with paginated multilingual search and cuisine/region/category/time/difficulty/diet/fasting/favorite filters; ingredient and available/missing matching without paid AI.
- Detail pages include photo, explicit translation fallback, metadata/servings/checklist/steps/allergens/substitutions/video/source/verification. Never imply guaranteed allergen safety.
- Personal recipes support manual create/edit/duplicate/archive/delete, owned photos and optional source links; no automatic protected-site copying.
- Georgian–Swedish–English dictionary separates exact translations from approximate substitutes and supports aliases/local products/copy-Swedish-name.
- Batch JSON preferred, documented structured CSV: validation, preview/errors, duplicate fingerprints/source IDs, confirmation, transactional import/results, schema and downloadable templates. No silent overwrite of personal recipes.
- Design for 300 reviewed Georgian plus 200 reviewed international recipes. Keep the library awaiting import until researched, reviewed content is available; never fabricate recipes, citations, verification dates or nutrition. A URL alone is not verification.

Gate: valid/invalid/duplicate imports, attribution, translation fallback and 500-record performance with isolated test fixtures.

## Phase 5 — cooking and meal planning

Accurate serving scaling handles canonical units, sensible rounding and non-scalable ingredients. Merge only compatible units.

Cooking includes resumable steps/progress, ingredient reference, independent persisted timestamp-based timers with pause/resume/reset/cancel, completion alerts, supported wake-lock/native equivalent with fallback, and history/rating/notes/result photo. Do not promise universal background alerts.

Planner supports breakfast/lunch/dinner/dessert, actual recipes or custom meals, servings, move/replace/remove/duplicate/copy-week and accessible alternatives to dragging. Suggestions draw only from stored real recipes. Review aggregated scaled ingredients, exclude available items and choose a shopping list before adding.

Gate: scaling/unit tests, independent timer recovery, cooking resume, planner moves/copy and deduplicated shopping aggregation.

## Phase 6 — letters, countdowns, links and search

Letters: tasteful envelopes/stationery, recipient/title/body/photos, draft/preview/immediate/scheduled send, sender edit/cancel before release, sent/received/draft/scheduled states and opened timestamp. Drafts remain author-only. Recipient eligibility derives directly from server time, not from notification success.

Countdowns: birthdays/anniversaries/trips/custom dates, photos/time/themes/annual recurrence/reminders/widget visibility, including leap years.

Saved links: validated HTTP/HTTPS URL, title/notes/category/photo/creator. No scraping is required.

Universal search: debounced/paginated grouped results and recent searches across authorized shopping/events/recipes/dictionary/links/dates/letters. Exclude protected records before computing snippets or counts.

Gate: recipient cannot read/search/export scheduled letters or media before release; sender/recipient access afterwards, drafts never reach partner.

## Phase 7 — notifications, localization, PWA and export

- In-app notification center; independent types/quiet hours/private previews. Shopping/meal notifications off by default.
- Standards-based web push on supported devices, secure subscriptions, permission priming and authenticated delivery. Preserve in-app fallback for denied/unsupported devices. Native delivery remains platform-specific.
- Prefer event-driven notification creation. Validate delayed scheduling first; any frequent time-based fallback needs a cost/timing decision before enabling it. Do not guarantee exact-second delivery.
- Natural Georgian/Swedish/English coverage of controls/forms/errors/notifications and localized quantities/plurals/date/time, without changing user text.
- Generated narrowly scoped service worker: public static/app shell only, no broad caching of private API/session/letters/media. Shopping offline data uses its explicit account-scoped store. Preserve drafts on update; installation instructions/offline fallback/update notice.
- Authorized JSON/CSV export of accessible shopping/events/personal recipes/plans/dates/links/letters with sensitive-data warning/confirmation. Exclude partner-private records and unreleased incoming letters. Do not call this disaster recovery without restore/attachment recovery.

## Phase 8 — acceptance and delivery

Exercise two-account/unauthorized access, storage, timed-letter privacy, offline/reconnect/conflicts, recurrence/timezone, recipe imports/scaling, timers, meal aggregation and exports. Check small/large iPhone, Android, tablet, desktop, light/dark, accessibility, keyboard, reduced motion, loading/error/retry/undo/unsaved changes. Remove inactive controls.

Run security review after implementation, fix and exercise findings. Deliver completed/partial/unimplemented status, schema/auth/storage/policies, import format, setup dependencies, notification/offline limits, tests and known issues. Do not publish automatically.

## Technical approach and dependencies

Retain TanStack Start, Expo, one Lovable Cloud backend and generated native contracts. Share pure ingredient/calendar/schema logic while preserving native controls and independent desktop layout. Split browser screens into product modules as they are added.

Extend existing household/profile/shopping/event/family-date/document entities; new recipe/ingredient/meal/cooking/letter/link/notification/attachment records use normalized relationships and parent-based permissions. Add grants, indexed foreign keys/ownership/filter fields and command-specific RLS with each change. Ordinary operations act as the caller; privileged delivery is narrow and authenticated. Paginate growing collections instead of adding 500 recipes/private letters to the blanket snapshot.

No destructive migration, automatic financial processing or silent offline last-write-wins. Review compatibility before removing installed-client fields.

Reviewed recipe/dictionary content and licensed images require research/review/import. Actual family photos are optional user uploads. Full two-person acceptance needs the second authorized adult's session, never their password in chat. Push needs permission and secure delivery configuration; background delivery is tested per platform. Published PWA/offline checks wait for explicit publication approval. Native shell changes may require rebuild/reopen; keep the existing phone app even though the browser version also installs without stores.
