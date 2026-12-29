# OURHOME — COMPLETE PRODUCT REDESIGN & IMPLEMENTATION

## 1. PROJECT OVERVIEW

Transform the existing OurHome project into a beautiful, premium, fully functional, private household and lifestyle application designed exclusively for a married couple living in Sweden.

This is not a commercial SaaS product. It is a personal digital home for two people.

The application should feel welcoming, emotionally warm, visually sophisticated, fast, intuitive, and enjoyable to open every day.

OurHome combines shared household organization, cooking, meal planning, family scheduling, and meaningful private communication.

Do not rebuild the existing project unnecessarily. Inspect its current architecture, database, authentication, components, routes, and existing functionality before making changes.

Preserve useful working functionality and improve it systematically.

Treat this document as the complete product specification. Create an implementation plan, identify dependencies, and implement the requirements in logical phases within the existing project.

Do not silently omit requirements or replace real functionality with decorative placeholders.

---

## 2. REMOVE ALL FINANCIAL FEATURES

The existing application is excessively focused on finances. This must change completely.

Remove all visible financial features, including:

- Financial dashboard.
- Income tracking.
- Expense tracking.
- Budgets.
- Savings goals.
- Account balances.
- Bill management.
- Financial charts.
- Financial navigation items.
- Financial quick actions.
- Financial notifications.
- Product price tracking.
- Shopping cost calculations.

The application must not feel like a financial management tool.

Preserve existing financial database structures only if they already exist and can be safely retained for future use.

Disable unused financial routes and functionality.

Do not perform destructive database migrations without explicit approval.

Keep the architecture modular so that a financial module could optionally be introduced in the future.

---

## 3. BRAND IDENTITY

Application name: **OurHome**

Brand personality:

- Warm.
- Personal.
- Elegant.
- Calm.
- Modern.
- Family-oriented.
- Premium.
- Emotionally welcoming.

Create an original minimalist monogram logo combining the letters O and H.

The logo should have:

- Refined geometric construction.
- Balanced proportions.
- An elegant ivory monogram on a deep olive background.
- A recognizable silhouette at small sizes.
- A premium application icon.
- Light and dark variants.
- SVG assets.
- Appropriate PWA icons.

Avoid generic house logos, stock icons used as branding, and overly decorative illustrations.

---

## 4. DESIGN SYSTEM

Design direction: Premium Lifestyle combined with modern Apple-inspired interface design and Scandinavian warmth.

The interface must have its own original identity rather than copying another application.

### Primary color palette

- Deep olive: #263F35
- Muted sage: #91A58C
- Warm ivory: #F6F2E9
- Sand beige: #D8C3A8
- Dusty rose: #C68E8E

Use complementary muted colors where necessary to distinguish calendar events, categories, and widgets.

Maintain appropriate contrast and accessibility.

### Visual requirements

- Premium editorial-style photography.
- Refined typography.
- Consistent spacing system.
- Carefully balanced visual hierarchy.
- Soft borders.
- Subtle shadows.
- Rounded cards.
- Restrained glass-like effects.
- Smooth transitions.
- Elegant micro-interactions.
- Beautiful empty states.
- Consistent iconography.
- Clear touch feedback.
- Responsive layouts.
- Comfortable reading experience.

Avoid:

- Generic Lovable dashboard aesthetics.
- Excessive gradients.
- Oversized headings.
- Heavy black outlines.
- Excessive white space.
- Unnecessary badges.
- Excessively dense layouts.
- Repetitive cards with identical appearances.
- Distracting animations.
- Decorative elements that reduce usability.

Use typography that supports Georgian, Swedish, and English correctly.

Use a high-quality Georgian-compatible font such as Noto Sans Georgian where appropriate.

Support system light and dark mode, manual theme selection, and independent appearance preferences for each user.

---

## 5. RESPONSIVE EXPERIENCE

Build a mobile-first application optimized for iPhones, while maintaining a fully functional desktop experience.

### Mobile

- Native-app-like experience.
- Floating or refined bottom navigation.
- Safe-area support.
- Accessible touch targets.
- Smooth scrolling.
- Contextual bottom sheets.
- Proper keyboard handling.
- Responsive forms.
- No horizontal overflow.
- No content hidden behind navigation.
- Appropriate behavior on small screens.

### Desktop

- Elegant sidebar navigation.
- Responsive content grid.
- Appropriate maximum content widths.
- Larger calendar and recipe layouts.
- Efficient use of screen space.
- Desktop-friendly dialogs and forms.

Do not simply stretch mobile cards across the desktop screen.

### Accessibility

- Keyboard navigation.
- Screen-reader labels.
- Accessible forms.
- Visible focus indicators.
- Reduced-motion support.
- Sufficient contrast.
- Meaningful error messages.

Use haptic feedback only when supported by the device and browser.

---

## 6. APPLICATION NAVIGATION

Primary mobile navigation:

1. Home
2. Shopping
3. Kitchen
4. Calendar
5. More

The Kitchen section contains:

- Recipe library.
- Weekly meal planner.
- Favorites.
- My recipes.
- Cooking history.
- Ingredient dictionary.

The More section contains:

- Private letters.
- Important dates and countdowns.
- Saved links.
- Profile.
- Appearance.
- Notifications.
- Language.
- Data export.
- Application settings.

Include a universal contextual quick-add action.

Quick-add options:

- Shopping item.
- Calendar event.
- Recipe.
- Planned meal.
- Private letter.
- Important date.
- Saved link.

Include universal search accessible from the home screen and other relevant sections.

---

## 7. HOME DASHBOARD

Completely redesign the existing home screen.

The home screen must not display any financial information.

Create a beautiful, dynamic, emotionally welcoming dashboard.

### Header

Include:

- OurHome monogram.
- Application name.
- Localized current date.
- Universal search.
- Notification center.
- Current user's profile photo.

### Personalized hero

Create a visually rich hero section supporting:

- Custom family photo upload.
- Optional seasonal background.
- Time-sensitive greeting.
- Personalized display name.
- Important upcoming countdown.

Greetings should change naturally according to local time.

Examples:

- Good morning.
- Good afternoon.
- Good evening.

Translate greetings naturally into Georgian, Swedish, and English.

Use readable text overlays and appropriate image contrast.

Do not use stock family photographs that could be mistaken for the user's actual family.

### Dynamic dashboard widgets

Include customizable widgets for:

- Shopping list preview.
- Today's calendar events.
- Upcoming family plans.
- Today's planned breakfast, lunch, dinner, or dessert.
- Featured Georgian recipe.
- Random recipe inspiration.
- Unread private letters.
- Important date countdown.
- Recently saved recipes.
- Quick actions.

Use different visual compositions rather than making every widget look identical.

The dashboard should feel like a premium lifestyle application, not an administrative control panel.

### Dashboard personalization

Each user must independently be able to:

- Reorder widgets.
- Hide widgets.
- Restore hidden widgets.
- Select preferred widgets.
- Customize the hero image.
- Choose appearance preferences.
- Enable or disable seasonal themes.
- Restore the default dashboard.

Persist preferences across sessions and devices.

### Seasonal themes

Support subtle optional seasonal themes:

- Winter.
- Spring.
- Summer.
- Autumn.
- Christmas.
- New Year.
- Other appropriate holiday themes.

Seasonal styling must remain tasteful and must not interfere with readability.

---

## 8. SHARED SHOPPING LISTS

Build a complete, reliable shared shopping experience.

### Multiple shopping lists

Support multiple independent lists.

Examples:

- ICA.
- Lidl.
- Willys.
- Coop.
- Household products.
- Custom shopping lists.

Allow users to:

- Create lists.
- Rename lists.
- Reorder lists.
- Archive lists.
- Delete lists with confirmation.
- Move items between lists.
- Duplicate lists.

### Shopping item fields

Each shopping item supports:

- Product name.
- Optional Georgian name.
- Optional Swedish name.
- Quantity.
- Measurement unit.
- Category.
- Store.
- Optional notes.
- Optional product photograph.
- Optional external product URL.
- Created-by user.
- Creation timestamp.
- Purchased status.
- Purchased-by user.
- Purchase timestamp.

Do not include prices or financial calculations.

### Product photography

Allow users to:

- Upload a photograph from their device.
- Capture a photograph using the camera where supported.
- Preview photographs.
- Replace photographs.
- Remove photographs.
- Open photographs in a larger viewer.

Display attractive product thumbnails inside shopping lists.

Images must be compressed appropriately while preserving visual quality.

### Shopping categories

Provide customizable categories such as:

- Fruits.
- Vegetables.
- Meat.
- Fish.
- Dairy.
- Bread.
- Drinks.
- Frozen food.
- Household products.
- Personal care.
- Other.

Translate category labels into all supported languages.

### Shopping functionality

Implement:

- Real-time synchronization.
- Purchased and unpurchased states.
- Quick item creation.
- Editing.
- Deletion.
- Undo after accidental completion or deletion.
- Search.
- Category grouping.
- Purchased-item history.
- Frequently purchased products.
- Quick re-add from history.
- Clear completed items with confirmation.
- Display of who added or purchased an item.

### Shopping mode

Create a dedicated in-store shopping mode with:

- Large touch targets.
- High readability.
- Quick completion.
- Clear product images.
- Category grouping.
- Minimal distractions.
- Optional hiding of completed products.

### Offline support

Allow shopping lists to remain usable during temporary internet loss.

Implement:

- Appropriate local caching.
- Offline item creation.
- Offline editing.
- Offline completion.
- Pending synchronization indicators.
- Synchronization when connectivity returns.
- Conflict handling.
- Duplicate prevention.

Never silently overwrite another household member's newer changes.

Clear sensitive local data when signing out.

### Sharing

Allow users to copy or share shopping lists as plain text using supported device sharing functionality.

---

## 9. FAMILY CALENDAR

Create a polished, functional shared calendar.

### Calendar views

Support:

- Daily view.
- Weekly view.
- Monthly view.
- Upcoming events agenda.

Use Monday as the first day of the week.

Default timezone: Europe/Stockholm.

Correctly handle daylight saving time.

### Event fields

Each event supports:

- Title.
- Description.
- Start date.
- Start time.
- End date.
- End time.
- All-day status.
- Category.
- Color.
- Location.
- Map link.
- Visibility.
- Assigned household member.
- Recurrence.
- Multiple reminders.
- Comments.
- Optional photographs.
- Optional document attachments.

### Event visibility

Support:

- Shared household events.
- Personal events visible only to their owner.

Personal events must be protected by backend access policies, not merely hidden in the interface.

### Event categories

Include:

- Family.
- Work.
- Medical appointment.
- Birthday.
- Anniversary.
- Travel.
- Personal.
- Holiday.
- Other.

Allow custom categories and colors.

Each household member should have an identifiable calendar color.

### Recurring events

Support:

- Daily.
- Weekly.
- Monthly.
- Yearly.
- Custom recurrence where practical.

Allow editing:

- A single occurrence.
- Future occurrences.
- Entire recurring series.

### Reminders

Support multiple reminders per event.

Examples:

- At event time.
- 15 minutes before.
- 1 hour before.
- 1 day before.
- Custom reminder.

Use reliable backend scheduling where necessary.

### Calendar integrations

Support exporting individual events and appropriate calendar selections as valid ICS files.

Provide Google Calendar event creation links where appropriate.

Support Apple Calendar import through standard calendar formats.

Do not claim automatic two-way external calendar synchronization unless it is actually implemented.

### Holidays

Include optional Swedish and Georgian public holiday calendars.

Use reliable holiday sources or maintained holiday datasets.

Handle movable holidays correctly.

Do not invent holiday dates.

### Important dates

Support:

- Birthdays.
- Wedding anniversaries.
- Relationship anniversaries.
- Custom important dates.

Provide automatic countdowns and annual recurrence.

---

## 10. KITCHEN — GEORGIAN & INTERNATIONAL CUISINE

The Kitchen section is a central feature of OurHome.

Create a visually outstanding culinary experience inspired by premium editorial cooking applications.

### Recipe library targets

Design the database and application to support:

- At least 300 verified Georgian recipes.
- At least 200 verified international recipes.
- Additional personal recipes.
- Future expansion without architectural changes.

These are content targets, not permission to generate fictional verified recipes.

### Recipe content integrity

Do not invent recipes, sources, source URLs, verification dates, nutritional values, or cultural origins.

Do not mark AI-generated instructions as verified.

Do not fabricate hundreds of placeholder recipes.

If the researched dataset has not yet been imported, provide an elegant empty or awaiting-import state.

Any sample content must be clearly labeled as demonstration content and separated from the verified library.

The actual recipe dataset will be independently researched, reviewed, and imported.

### Georgian cuisine categories

Include:

- Traditional Georgian cuisine.
- Kakhetian cuisine.
- Megrelian cuisine.
- Imeretian cuisine.
- Adjarian cuisine.
- Gurian cuisine.
- Rachian cuisine.
- Svan cuisine.
- Other regional Georgian cuisine.
- Meat dishes.
- Fish dishes.
- Soups.
- Salads.
- Bread.
- Khachapuri varieties.
- Pastries.
- Desserts.
- Vegetarian dishes.
- Fasting dishes.
- Sauces.
- Breakfast.
- Festive dishes.

### International cuisine categories

Include:

- Italian.
- Swedish.
- French.
- Mediterranean.
- Asian.
- Turkish.
- Other international cuisines.

Allow additional cuisines and categories later.

### Recipe data structure

Each recipe must support:

- Unique identifier.
- Localized title.
- Localized description.
- Cuisine.
- Region.
- Categories.
- Cover image.
- Optional additional images.
- Preparation time.
- Cooking time.
- Total time.
- Difficulty.
- Base serving count.
- Structured ingredients.
- Ordered cooking instructions.
- Optional images for individual steps.
- Optional step timers.
- Equipment requirements.
- Allergen information.
- Ingredient substitutions.
- Swedish ingredient alternatives.
- Optional instructional video URL.
- Source name.
- Source URL.
- Additional supporting sources.
- Verification status.
- Verification date.
- Verification notes.
- Image attribution and usage information.
- Creation and update timestamps.

Support Georgian, Swedish, and English content.

When a translation is unavailable, use an explicitly indicated fallback rather than inventing a translation or leaving the interface broken.

### Ingredient structure

Store ingredients as structured data.

Each ingredient supports:

- Canonical ingredient identifier.
- Georgian name.
- Swedish name.
- English name.
- Quantity.
- Measurement unit.
- Preparation note.
- Optional status.
- Ingredient group.
- Alternative ingredients.
- Scaling behavior.

Support appropriate units such as:

- Grams.
- Kilograms.
- Milliliters.
- Liters.
- Teaspoons.
- Tablespoons.
- Pieces.
- Cups where required by the source.

Preserve source quantities and original units where important.

### Recipe browsing

Create a visually rich recipe discovery page with:

- Large recipe photographs.
- Featured recipes.
- Georgian cuisine highlights.
- International cuisine.
- Dessert section.
- Quick recipes.
- Recently added recipes.
- Favorite recipes.
- Random recipe discovery.

Avoid displaying every recipe in identical small generic cards.

Use refined editorial layouts with attractive image ratios.

### Recipe search and filters

Allow searching by:

- Georgian recipe name.
- Swedish recipe name.
- English recipe name.
- Ingredient.
- Cuisine.
- Region.
- Category.

Support filters for:

- Preparation time.
- Total cooking time.
- Difficulty.
- Cuisine.
- Region.
- Available ingredients.
- Vegetarian dishes.
- Fasting dishes.
- Favorites.

Implement ingredient matching using structured recipe data.

Show which ingredients are available and which are missing.

Do not require paid AI APIs.

### Recipe detail page

Include:

- Large high-quality cover photograph.
- Recipe title.
- Description.
- Cuisine and region.
- Preparation and cooking times.
- Difficulty.
- Serving selector.
- Interactive ingredient checklist.
- Cooking instructions.
- Cooking mode button.
- Favorite button.
- Personal rating.
- Personal comments.
- Source information.
- Verification status.
- Optional video instruction link.
- Allergen information.
- Ingredient substitutions.

Do not present allergen information as a guarantee of safety.

### Serving calculator

Allow users to adjust serving quantities.

Recalculate scalable ingredient amounts accurately.

Preserve non-scalable instructions and quantities such as:

- Salt to taste.
- Oil for frying.
- Garnish.
- Ingredients with special scaling behavior.

Display sensible rounded quantities without introducing significant inaccuracies.

### Shopping integration

Allow users to:

- Select individual ingredients.
- Select all ingredients.
- Exclude ingredients already available.
- Choose a destination shopping list.
- Add selected ingredients directly to that list.

Merge compatible duplicate ingredients only when their identity and units are compatible.

Do not combine incompatible units incorrectly.

---

## 11. COOKING MODE

Create a dedicated distraction-free cooking experience.

### Cooking interface

Include:

- Large readable instructions.
- One cooking step at a time.
- Current step number.
- Total step count.
- Progress indicator.
- Previous and next controls.
- Ingredient reference.
- Optional step photograph.
- Large touch targets.
- Easy exit and resume.

Persist cooking progress where practical.

### Timers

Support multiple independent timers simultaneously.

Each timer supports:

- Custom label.
- Duration.
- Start.
- Pause.
- Resume.
- Reset.
- Cancel.
- Completion alert.

Use persisted target timestamps so timers can recover correctly after page reloads.

Do not rely exclusively on a running JavaScript interval.

Provide notifications or sound alerts where supported.

Do not claim guaranteed background timer delivery on unsupported devices.

### Screen wake lock

Use the Screen Wake Lock API where supported to prevent the display from sleeping during cooking.

Handle browser permission changes, page visibility changes, and unsupported devices gracefully.

Provide a clear fallback.

### Cooking completion

After completing a recipe, allow users to:

- Mark the recipe as cooked.
- Add a personal rating.
- Add notes.
- Upload a photograph of their result.
- View previous cooking history.

---

## 12. GEORGIAN–SWEDISH INGREDIENT DICTIONARY

Create a searchable ingredient dictionary specifically useful for Georgian cooking in Sweden.

Each dictionary entry supports:

- Georgian name.
- Swedish name.
- English name.
- Optional photograph.
- Common alternative names.
- Relevant ingredient category.
- Explanation where necessary.
- Suitable local substitutes.
- Source information where appropriate.

Integrate the dictionary with:

- Shopping lists.
- Recipe ingredients.
- Recipe search.
- Ingredient-based discovery.

Allow users to quickly copy a Swedish ingredient name while shopping.

Distinguish exact translations from approximate substitutes.

Do not falsely present different ingredients as equivalent.

---

## 13. PERSONAL RECIPES

Allow both users to create their own recipes.

Support:

- Recipe title.
- Description.
- Cuisine.
- Categories.
- Ingredients.
- Quantities.
- Serving count.
- Preparation time.
- Cooking time.
- Step-by-step instructions.
- Cover photograph.
- Additional photographs.
- Personal notes.
- Optional source URL.

Allow users to edit, duplicate, archive, and delete personal recipes.

Personal recipes should be clearly distinguished from independently verified library recipes.

Support saving recipes from external websites by URL.

Do not automatically copy copyrighted photographs or full protected recipe text from external websites.

Allow manual entry and appropriate user-provided content.

---

## 14. WEEKLY MEAL PLANNER

Build a beautiful weekly family meal planner integrated with the Kitchen and Shopping sections.

### Meal slots

Each day supports:

- Breakfast.
- Lunch.
- Dinner.
- Dessert.

Allow optional empty meal slots.

### Planning functionality

Users can:

- Add recipes from the library.
- Add personal recipes.
- Add custom meal names.
- Adjust planned serving quantities.
- Move meals between days.
- Replace meals.
- Remove meals.
- Duplicate meals.
- Copy a previous week's meal plan.
- Browse previous and future weeks.

Support drag-and-drop on compatible devices.

Provide an accessible alternative for mobile and keyboard users.

### Automatic meal suggestions

Provide automatic weekly meal suggestions using existing recipe database entries.

Allow preferences such as:

- Georgian cuisine.
- International cuisine.
- Mixed cuisine.
- Quick meals.
- Vegetarian meals.
- Fasting meals.

Do not generate fictional recipes.

Do not require paid AI services.

### Weekly shopping list generation

Allow generating a shared shopping list from selected planned meals.

Provide:

- Ingredient aggregation.
- Serving-based quantity adjustment.
- Compatible unit conversion.
- Duplicate handling.
- Ingredient review before adding.
- Exclusion of ingredients already available.
- Destination shopping list selection.

### Dashboard integration

Display today's planned meals on the home screen.

Allow quick access to the recipe and cooking mode.

---

## 15. PRIVATE LETTERS

Create an emotionally meaningful private communication space exclusively for the two household members.

This should feel like a collection of personal letters rather than a generic messaging application.

### Visual experience

Use:

- Elegant digital envelopes.
- Refined paper textures.
- Warm typography.
- Tasteful stationery designs.
- Subtle envelope-opening animations.
- Optional photographs.
- Personal background styles.

Avoid excessive romantic decorations and childish visual elements.

### Letter creation

Allow users to:

- Select the other household member as recipient.
- Add a title.
- Write a letter.
- Choose stationery style.
- Attach photographs.
- Save drafts.
- Preview the letter.
- Send immediately.
- Schedule the letter for a future date and time.

### Scheduled letters

Scheduled letters must remain inaccessible to the recipient before the release time.

Enforce this restriction at the backend level.

Do not merely hide the letter in the frontend.

Use trusted server time.

The recipient must not be able to retrieve scheduled letter content or attachments early through direct API requests or storage URLs.

Allow the sender to edit or cancel an unreleased scheduled letter.

After release, preserve the letter as a meaningful received artifact.

### Letter archive

Include:

- Received letters.
- Sent letters.
- Drafts.
- Scheduled letters.
- Unread status.
- Read status.
- Opening date.
- Search where appropriate.

Keep drafts private to their author.

Only the sender and authorized recipient may access a released letter.

### Notifications

Notify the recipient when a new letter becomes available.

Respect notification privacy preferences.

Never include private letter content in lock-screen notifications unless explicitly enabled by the recipient.

---

## 16. IMPORTANT DATES & COUNTDOWNS

Create beautiful countdown cards for:

- Birthdays.
- Wedding anniversaries.
- Relationship anniversaries.
- Holidays.
- Upcoming trips.
- Custom family milestones.

Each countdown supports:

- Title.
- Date.
- Optional time.
- Optional photograph.
- Color or visual theme.
- Annual recurrence.
- Reminder settings.
- Dashboard visibility.

Calculate countdowns correctly using the configured timezone.

Handle leap years and past dates gracefully.

---

## 17. SAVED LINKS

Create a lightweight shared saved-links collection.

Support saving:

- Product links.
- Recipe links.
- Useful household links.
- Other relevant websites.

Each saved link supports:

- URL.
- Title.
- Optional notes.
- Category.
- Optional image.
- Created-by user.
- Creation date.

Allow opening, editing, searching, and deleting saved links.

Validate URLs.

Do not automatically retrieve or reproduce protected content.

If automatic metadata fetching is implemented, use a secure server-side approach with appropriate URL validation and protection against server-side request forgery.

---

## 18. UNIVERSAL SEARCH

Implement universal search across authorized content.

Search should include:

- Shopping items.
- Shopping lists.
- Calendar events.
- Recipes.
- Ingredients.
- Personal recipes.
- Saved links.
- Important dates.
- Accessible private letters.

Group results by content type.

Provide useful empty states and recent searches.

Respect the user's selected language.

Support Georgian, Swedish, and English search terms.

Never expose:

- Another user's private calendar events.
- Another user's drafts.
- Unreleased scheduled letters.
- Unauthorized attachments.

Search authorization must be enforced at the database or backend level.

---

## 19. NOTIFICATIONS

Implement an in-app notification center.

Support notifications for:

- Calendar reminders.
- New private letters.
- Scheduled letter availability.
- Important date reminders.

Shopping and meal notifications should not be enabled by default.

### Notification preferences

Each user can independently configure:

- Notification types.
- Push notification permission.
- Quiet hours.
- Private notification previews.
- Reminder preferences.

Default notification previews should avoid exposing sensitive personal information.

### Push notifications

Implement standards-based web push where supported.

For iOS, account for installed PWA requirements and browser limitations.

Use appropriate service workers, push subscriptions, and secure backend scheduling.

Do not request notification permission immediately on first visit.

Explain the benefit before asking for permission.

Provide in-app notification fallback when push notifications are unavailable.

Never claim that notifications work on unsupported devices.

---

## 20. PHOTO & DOCUMENT MANAGEMENT

Support appropriate photo and attachment uploads throughout the application.

Upload locations include:

- Profile photos.
- Dashboard hero photos.
- Shopping item photos.
- Recipe photos.
- Personal recipe photos.
- Cooking result photos.
- Calendar event attachments.
- Private letter attachments.
- Countdown photos.

Support camera capture and gallery selection where available.

Implement:

- Upload progress.
- Image previews.
- File type validation.
- File size limits.
- Image compression.
- Appropriate image orientation.
- Thumbnail generation where practical.
- Image replacement.
- Attachment removal.
- Clear error handling.

Support common image formats and PDF attachments where relevant.

Handle unsupported HEIC or other image formats gracefully.

Remove unnecessary image location metadata where practical.

Private files must be stored in private storage buckets.

Use short-lived authorized access URLs or authenticated file access.

Do not expose permanent public URLs for private household files.

Enforce access restrictions for personal events, drafts, and scheduled letters.

---

## 21. LOCALIZATION

Support three languages:

- Georgian — ka
- Swedish — sv
- English — en

Each household member must independently select their preferred language.

Translate:

- Navigation.
- Buttons.
- Forms.
- Dialogs.
- Validation messages.
- Notifications.
- Empty states.
- Settings.
- Categories.
- Calendar labels.
- Dashboard greetings.
- Cooking mode controls.

Use natural, human-readable translations.

Avoid literal machine-like Georgian translations.

Do not mix Georgian and English interface labels when a Georgian translation is available.

Use locale-aware formatting for:

- Dates.
- Times.
- Numbers.
- Ingredient quantities.
- Plural forms.

Use appropriate 24-hour time formatting.

Preserve user-generated text in its original language.

---

## 22. AUTHENTICATION & PRIVATE HOUSEHOLD

The application is intended for exactly two authorized adult users.

Inspect the existing authentication and backend configuration before making changes.

Use the existing secure backend where suitable, such as Supabase or the supported Lovable backend.

Do not create a second unnecessary backend.

### Authentication requirements

- Secure authentication.
- Invite-only access.
- No unrestricted public registration.
- One private household.
- Exactly two authorized household member accounts.
- Secure session handling.
- Password recovery or appropriate authentication recovery.
- Logout.
- Persistent user preferences.

Do not hardcode passwords or credentials.

Do not create fake household members.

Provide a secure process for configuring the two authorized accounts.

If email addresses or configuration details are required, request them at the appropriate setup stage.

### Authorization

All household data must be protected using backend authorization.

Implement Row Level Security or equivalent access controls for every private table.

Verify household membership on all relevant reads and writes.

Do not trust client-supplied household identifiers without server-side authorization.

Protect personal records according to ownership and visibility.

Ensure unauthorized visitors cannot retrieve household information even if they know the application URL.

Never rely exclusively on frontend route guards.

Never expose service-role credentials or privileged backend keys in frontend code.

---

## 23. DATABASE ARCHITECTURE

Create or adapt a normalized, maintainable database structure.

Suggested entities:

- households
- household_members
- profiles
- user_preferences
- dashboard_widgets
- shopping_lists
- shopping_items
- shopping_item_history
- calendar_events
- event_recurrence
- event_reminders
- event_comments
- important_dates
- countdown_preferences
- cuisines
- recipe_categories
- recipes
- recipe_translations
- ingredients
- ingredient_translations
- ingredient_substitutions
- recipe_ingredients
- recipe_steps
- recipe_sources
- recipe_images
- recipe_favorites
- recipe_ratings
- recipe_notes
- cooking_history
- meal_plans
- meal_plan_items
- letters
- letter_attachments
- saved_links
- notifications
- notification_preferences
- push_subscriptions
- attachments

Adapt these names and structures to the existing database where appropriate.

Do not create duplicate tables unnecessarily.

Use:

- Appropriate primary keys.
- Foreign keys.
- Indexes.
- Database constraints.
- Creation timestamps.
- Update timestamps.
- Ownership information.
- Household identifiers.
- Appropriate visibility rules.

Store timestamps consistently and display them using the user's timezone.

Implement real-time subscriptions only where useful.

Ensure subscriptions do not expose unauthorized data.

---

## 24. RECIPE IMPORT SYSTEM

Build a reliable import system for independently researched recipe datasets.

Support structured JSON and CSV imports.

JSON should be the preferred format for complex recipes containing ingredients, steps, translations, images, and multiple sources.

For CSV, support a documented format capable of representing related recipe records without losing structure.

### Import workflow

1. Select an import file.
2. Validate file structure.
3. Validate required fields.
4. Preview imported recipes.
5. Identify missing information.
6. Detect potential duplicates.
7. Display validation errors.
8. Confirm import.
9. Save valid records.
10. Display import results.

Support batch imports.

Prevent accidental duplicate imports.

Use appropriate transaction handling or clear partial-failure reporting.

Do not overwrite existing personal recipes without confirmation.

### Verification status

Support explicit statuses such as:

- Draft.
- Unverified.
- Source checked.
- Verified.

Verification must be based on actual documented review.

Do not automatically assign verified status simply because a source URL exists.

Do not imply that a recipe has been physically tested unless that is documented.

Keep source attribution and verification metadata visible.

Provide a downloadable import template or example schema.

The import system must support at least 500 recipes without requiring a redesign.

---

## 25. PWA & INSTALLATION

Make OurHome installable as a Progressive Web App.

Include:

- Valid web application manifest.
- Application name.
- Short name.
- Monogram icons.
- Appropriate icon sizes.
- Maskable icons.
- Theme colors.
- Standalone display.
- Service worker.
- Appropriate launch behavior.
- iOS safe-area support.
- Offline fallback.
- Update handling.

Provide simple installation instructions for:

- iPhone.
- Android.
- Desktop browsers.

Do not require App Store publication.

Do not cache private API responses indiscriminately.

Use a secure, carefully scoped offline strategy.

Clear appropriate local data on logout.

Handle application updates without unnecessarily losing user input.

---

## 26. DATA EXPORT & BACKUP

Provide a secure data export feature.

Allow authorized users to export their accessible household data in structured formats such as JSON or CSV where appropriate.

Include:

- Shopping lists.
- Calendar events.
- Personal recipes.
- Meal plans.
- Important dates.
- Saved links.
- Authorized letters.

Respect personal ownership and visibility.

Do not include another user's private records, drafts, or unreleased scheduled letters.

Explain that exported files may contain sensitive information.

Provide confirmation before exporting sensitive content.

Do not describe a simple export as a complete disaster-recovery backup unless restoration and attachment recovery are actually supported.

---

## 27. PERFORMANCE

Optimize for fast everyday use.

Implement:

- Lazy-loaded routes where appropriate.
- Optimized images.
- Thumbnail loading.
- Efficient database queries.
- Appropriate indexes.
- Pagination or incremental loading for large recipe collections.
- Debounced search.
- Loading skeletons.
- Minimal unnecessary re-rendering.
- Appropriate caching.
- Efficient real-time subscriptions.

The recipe library must remain responsive with 500 or more recipes.

Avoid unnecessary dependencies.

Do not introduce paid AI services or paid external APIs unless explicitly approved.

Use existing supported infrastructure wherever possible.

---

## 28. ERROR HANDLING & UX QUALITY

Every visible interactive element must work.

Implement:

- Meaningful loading states.
- Empty states.
- Form validation.
- Clear error messages.
- Retry options.
- Offline indicators.
- Success feedback.
- Confirmation dialogs for destructive actions.
- Undo where appropriate.
- Unsaved-change warnings.
- Accessible dialogs.
- Reliable navigation.
- Appropriate keyboard behavior.

Do not use fake buttons.

Do not simulate backend functionality with temporary frontend-only state when persistent functionality is required.

Do not claim that a feature is complete if it only has a visual interface.

If a feature depends on unavailable configuration, clearly identify the missing dependency.

---

## 29. TESTING & ACCEPTANCE CRITERIA

Before considering implementation complete, verify the following scenarios.

### Authentication

- Authorized users can sign in.
- Unauthorized users cannot access household data.
- Public registration is restricted.
- Signing out clears appropriate local data.

### Shopping

- One user adds a product with a photograph.
- The second user sees the product.
- Purchase status synchronizes.
- History records the correct user.
- Offline changes synchronize after reconnecting.
- Conflicting updates do not silently destroy data.

### Calendar

- Shared events appear for both users.
- Personal events remain private.
- Recurring events behave correctly.
- Timezone and daylight saving calculations are correct.
- Reminders use the correct event time.
- ICS exports are valid.

### Recipes

- Valid recipe imports succeed.
- Invalid imports display useful errors.
- Duplicate imports are detected.
- Serving calculations are accurate.
- Ingredient search works.
- Recipe source information is visible.
- Unverified recipes are not presented as verified.
- Favorites and personal notes persist.

### Cooking

- Cooking progress can be resumed where supported.
- Multiple timers operate independently.
- Timer timestamps recover correctly after reload.
- Screen wake lock handles unsupported browsers gracefully.

### Meal planner

- Meals can be added, moved, and removed.
- Previous weeks can be copied.
- Ingredient quantities are aggregated correctly.
- Shopping list generation does not create unnecessary duplicates.

### Private letters

- Drafts remain private.
- Immediate letters become available to the recipient.
- Scheduled letters cannot be accessed before release.
- Scheduled attachments cannot be accessed early.
- Released letters appear correctly.
- Notifications respect privacy preferences.

### Photos and files

- Uploads work.
- Invalid files are rejected.
- Private files are inaccessible to unauthorized users.
- Attachment replacement and deletion work correctly.

### Localization

- Georgian interface is complete and readable.
- Swedish interface is complete and readable.
- English interface is complete and readable.
- User language preferences remain independent.
- Date and time formatting is correct.

### Responsive design

Test on:

- Small iPhone viewport.
- Large iPhone viewport.
- Tablet.
- Desktop.
- Light mode.
- Dark mode.

### Security

Review backend access policies for all private tables and storage objects.

Test access using both household accounts and an unauthorized session.

Do not claim security verification without performing the relevant checks.

---

## 30. IMPLEMENTATION ORDER

Implement in logical phases:

Phase 1:
- Inspect existing project.
- Identify existing backend and authentication.
- Remove visible financial features.
- Establish design system and navigation.
- Redesign home dashboard.

Phase 2:
- Secure household authentication.
- Database authorization.
- Private photo storage.
- User preferences.

Phase 3:
- Shared shopping lists.
- Real-time synchronization.
- Offline shopping.
- Family calendar.

Phase 4:
- Recipe database.
- Recipe browsing.
- Recipe detail pages.
- Recipe import system.
- Ingredient dictionary.
- Personal recipes.

Phase 5:
- Cooking mode.
- Multiple timers.
- Meal planner.
- Shopping integration.

Phase 6:
- Private letters.
- Scheduled letter release.
- Countdowns.
- Saved links.
- Universal search.

Phase 7:
- Notifications.
- Localization.
- PWA.
- Data export.
- Performance optimization.

Phase 8:
- Functional testing.
- Security review.
- Responsive design review.
- Final polish.

Preserve working features between phases.

Avoid unnecessary large-scale rewrites.

If the entire specification cannot be implemented in one execution, maintain a clear implementation checklist and continue in logical batches.

---

## 31. FINAL DELIVERY REQUIREMENTS

At the end of implementation, provide a clear report containing:

- Completed features.
- Partially completed features.
- Unimplemented features.
- Database changes.
- Authentication configuration status.
- Storage configuration status.
- Security policies implemented.
- Recipe import schema.
- External configuration requirements.
- Notification support and limitations.
- Offline support and limitations.
- Tests performed.
- Known issues.
- Remaining setup steps.

Do not mark unfinished functionality as complete.

Do not populate the verified recipe library with invented content.

Do not enable paid services without approval.

Do not publish the application until I explicitly approve publication.

The final goal is a beautiful, secure, reliable, premium private family application that two people can genuinely use every day.

Prioritize quality, privacy, functionality, and long-term maintainability over superficial visual complexity.

Begin by inspecting the existing OurHome project and preparing the implementation plan for this complete specification.