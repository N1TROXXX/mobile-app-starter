# OurHome complete redesign

## Goal and boundaries

A private lifestyle home for shopping, cooking, calendar, letters and family plans, replacing the finance-focused direction.

Preserve iPhone/Android and computer apps; add installable browser support. No publishing, financial data deletion, paid services or invented verified recipes. Keep tasks/family/documents in More.

## Inspection findings

- Existing TanStack Start browser and Expo native apps share Lovable Cloud, accounts and household features; preserve them.
- Finance appears in navigation/home/reminders/shopping and normal data loads. Removal must cover all paths.
- Two supplied emails are authorized; one adult has joined. Test the second adult and unauthorized access.
- Queries show no transactions/shopping items/events, but preserve financial structures regardless.
- Calendar policies currently expose personal events to both members; owner-only privacy needs stronger rules.
- Documents are private with 20 MB limits and five-minute links but no bucket MIME allowlist.
- A browser manifest exists; no offline service worker or shopping queue exists. Native household state is in memory.
- Recipes/dictionary/planner/letters/links/widgets are new modules. Earlier basic checks do not establish their security or offline/push behavior.

## Phase 1 — product direction, navigation and Home

1. Remove all finance UI, prices, totals, reminders and normal finance reads/processes. Preserve tables and check installed phone compatibility before retiring APIs.
2. Use Home/Shopping/Kitchen/Calendar/More on phones with a complementary computer sidebar. Kitchen holds all cooking features; More holds letters/dates/links and remaining household/settings features.
3. Replace the house logo with an original geometric O/H monogram, SVG light/dark variants, native icon, favicon, PWA and maskable icons.
4. Apply olive #263F35, sage #91A58C, ivory #F6F2E9, sand #D8C3A8 and rose #C68E8E; Georgian-compatible typography, editorial photography, restrained glass/depth and comfortable titles.
5. Photo-led Home with greetings/date/search/notifications/profile/quick-add and per-user configurable widgets. Persist reorder/hide/restore and seasonal/photo choices. Use real data and honest empty states, never invented family imagery.

Gate: no money/price UI; usable main navigation and Home on small phone/desktop, light/dark.

## Phase 2 — privacy, accounts and media

- Preserve accounts/confirmation/recovery and authorized emails; test both adults and unauthorized access. Keep private preferences separate from partner-readable profiles; persist widgets/settings with owner rules.
- Tighten owner-only events and all related attachment/comment/search/export paths.
- Private validated camera/gallery uploads: compression/orientation/thumbnails, practical metadata removal, HEIC fallback, progress/retry/replace/remove and expiring links.
- Authorize media against its parent on every link request. Draft/scheduled-letter media is sender-only before server-time release; never issue early recipient links. Document expiry after permission changes.

Gate: actual wrong-user/anonymous reads, writes and file-link requests fail.

## Phase 3 — shopping and calendar

Shopping: multilingual items/units/categories/stores/photos/notes/links, purchaser history, list management/order/archive/duplicate/move, search/re-add, shopping mode, undo, clear-completed confirmation and text sharing. No prices.

Offline shopping: account-scoped cache/outbox, stable mutation IDs, revision checks, acknowledgements/reconnect sync. Show pending/conflicts, prevent duplicates and silent partner overwrites. Warn about unsynced changes and purge on logout.

Calendar: day/week/month/agenda; rich dates/times/all-day/multiday events, assignment/colors/maps/comments/media/reminders and personal/shared privacy. Recurrence occurrence/future/series edits. Stockholm timezone, Monday-first, 24-hour, DST/leap-year handling. ICS/Google creation links, not two-way sync. Holiday overlays need reviewed Swedish/Georgian sources and movable-date rules.

Gate: two-person sync, offline replay/conflicts, personal privacy, recurrence/DST and ICS tests.

## Phase 4 — Kitchen, trusted recipes and imports

- Add normalized recipes/translations/cuisines/regions/categories, canonical ingredients/aliases/substitutions, structured quantities/steps/timers, sources/images/attribution, favorites/ratings/notes.
- Editorial discovery: paginated multilingual search, cuisine/region/category/time/difficulty/diet/fasting/favorite filters and available/missing ingredient matching.
- Details: photo, translation fallback, metadata/servings/ingredients/steps/allergens/substitutions/video/source/verification; no guaranteed allergen safety.
- Personal recipes support manual create/edit/duplicate/archive/delete, owned photos and optional source links; no automatic protected-site copying.
- Georgian–Swedish–English dictionary separates exact translations from approximate substitutes and supports aliases/local products/copy-Swedish-name.
- Batch JSON and documented CSV imports: validation/preview/errors/duplicate detection/confirmation/transaction/results, downloadable schema/templates; never silently overwrite personal recipes.
- Design for 300 reviewed Georgian plus 200 reviewed international recipes. Keep the library awaiting import until researched, reviewed content is available; never fabricate recipes, citations, verification dates or nutrition. A URL alone is not verification.

Gate: valid/invalid/duplicate imports, attribution, translation fallback and 500-record performance with isolated test fixtures.

## Phase 5 — cooking and meal planning

Accurate serving scaling handles canonical units, sensible rounding and non-scalable ingredients. Merge only compatible units.

Cooking: resumable steps/ingredients, independent persisted timestamp timers with pause/resume/reset/cancel/alerts, supported wake lock with fallback and history/rating/notes/photo. No universal background-alert guarantee.

Planner: four meal slots, recipes/custom meals/servings, move/replace/remove/duplicate/copy-week with accessible alternatives to dragging. Suggestions use real stored recipes only. Review scaled compatible ingredients, exclude available items and choose shopping list.

Gate: scaling/unit tests, independent timer recovery, cooking resume, planner moves/copy and deduplicated shopping aggregation.

## Phase 6 — letters, countdowns, links and search

Letters: tasteful stationery/photos, drafts/preview/immediate/scheduled delivery, sender edit/cancel before release, inbox/sent/draft/scheduled/opened states. Drafts author-only; recipient eligibility uses server time, independent of notification success.

Countdowns: birthdays/anniversaries/trips/custom dates, photos/time/themes/annual recurrence/reminders/widget visibility, including leap years.

Saved links: validated HTTP/HTTPS URL, title/notes/category/photo/creator. No scraping is required.

Universal search: grouped paginated results/recent searches across authorized content; exclude protected records before snippets/counts.

Gate: recipient cannot read/search/export scheduled letters or media before release; sender/recipient access afterwards, drafts never reach partner.

## Phase 7 — notifications, localization, PWA and export

- In-app notification center; independent types/quiet hours/private previews. Shopping/meal notifications off by default.
- Supported web push: secure subscriptions, permission priming/authenticated delivery, in-app fallback. Native delivery is platform-specific.
- Event-driven notifications where possible; validate timed scheduling and discuss frequent fallback costs before enabling. No exact-second guarantee.
- Natural Georgian/Swedish/English coverage of controls/forms/errors/notifications and localized quantities/plurals/date/time, without changing user text.
- Generated PWA worker: public static/shell only; no broad private API/session/letter/media caching. Explicit account-scoped offline shopping. Draft-safe updates, install instructions/offline fallback/update notice.
- Authorized JSON/CSV exports with sensitive-data warning/confirmation, excluding partner-private and unreleased incoming letters. Not disaster recovery without restore/media recovery.

## Phase 8 — acceptance and delivery

Exercise two-account/unauthorized access, storage, timed-letter privacy, offline/reconnect/conflicts, recurrence/timezone, recipe imports/scaling, timers, meal aggregation and exports. Check small/large iPhone, Android, tablet, desktop, light/dark, accessibility, keyboard, reduced motion, loading/error/retry/undo/unsaved changes. Remove inactive controls.

Review security, fix/exercise findings. Report completed/partial/unimplemented features, schema/auth/storage/policies, imports/setup, offline/push limits, tests and issues. Do not publish.

## Technical approach and dependencies

Keep TanStack Start, Expo, shared Lovable Cloud and generated native APIs. Share pure schema/calendar/ingredient logic, preserving platform-specific screens. Split browser product modules as added.

Extend existing entities rather than duplicate them; normalize new recipe/ingredient/meal/cooking/letter/link/notification/media records. Add grants/indexes/parent ownership and command-specific RLS per change. Ordinary operations act as caller; privileged delivery is narrowly authenticated. Paginate growing collections instead of a blanket snapshot. No destructive migration, hidden finance processing or silent offline overwrites.

Reviewed recipe/dictionary content and licensed images require research/review/import; personal photos are optional uploads. Full two-person acceptance needs the second adult's session, never their password in chat. Push needs supported permission/configuration. Published PWA/offline checks wait for explicit publication approval. Native shell changes may require rebuild/reopen; keep the existing native app alongside PWA.
