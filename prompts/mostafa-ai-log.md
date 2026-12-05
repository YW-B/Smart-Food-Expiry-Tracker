# AI Use Log - Mostafa

## Entry 1 - Section M1 - Settings that really save
- Date: [human fills]
- Tool: [human fills]
- Prompt section used: M1 (full text is saved in prompts/mostafa-god-prompt.md)
- Prompt summary: Create a Setting table helper (getSettings / saveSetting) with defaults, make the Settings screen load and save every change, and remove the fake Google Calendar rows and alerts.
- Output:
  - database/settingsDb.js (new): getSettings(db) and saveSetting(db, key, value). Creates the Setting table with CREATE TABLE IF NOT EXISTS before reading or writing. Defaults: expiryAlerts "true", remindDays "2", defaultSort "Expiry Date". Unknown keys are ignored when reading.
  - app/(tabs)/settings.jsx: loads saved settings when the screen opens and saves each change right away. Reminder picker now maps the label to the stored value ("1","2","3","5","7"); a "5 days before" option was added to match the agreed values. Removed the Google Calendar section (connect button, sync toggle, "Last synced" text) and its two fake Alert.alert calls (the "simulating connection" one and the "not connected" one). Kept the About alert because it shows real information. Removed the unused SimpleButton import and the unused lastSyncedText style.
- Verification done:
  - npx expo lint: 0 warnings, exit code 0 (the baseline before my changes was also 0). Note: I later found that `npx expo lint` does not scan the utils/, database/ or __tests__ folders, so database/settingsDb.js was re-checked at the end with `npx eslint` directly: 0 problems (see Entry 5).
  - Ran settingsDb.js against a real SQLite engine (Node node:sqlite behind a small adapter with the same method names as expo-sqlite, kept in /tmp, not in the repo): defaults returned when the table is empty; saving the same key twice overwrites it (remindDays "5" then "7" gave "7"); expiryAlerts saved as "false"; an unknown key was not returned.
  - NOT done: I did not run the app on a phone or emulator, so the screen itself (picker, toggle) is untested on a device.
- Changes by me after the AI: [human fills]
- Manual checks I did: [human fills]
- Why this approach: The table is created inside settingsDb.js so database/database.js stays untouched, and each change is saved straight away so nothing is lost if the app closes. The calendar rows were removed because they only pretended to work.

## Entry 2 - Section M2 - Real reminders
- Date: [human fills]
- Tool: [human fills]
- Prompt section used: M2 (full text is saved in prompts/mostafa-god-prompt.md)
- Prompt summary: Install expo-notifications, add its plugin to app.json, read the SDK 58 docs and note what works in Expo Go, then write utils/reminders.js with askNotificationPermission() and syncReminders(db) plus a notification handler set once.
- Output:
  - package.json: added "expo-notifications": "~58.1.6" (installed with `npx expo install expo-notifications`; the version actually installed in node_modules is 58.1.11, which is the version the docs page recommends; package-lock.json was updated by npm too).
  - app.json: added the plugin entry ["expo-notifications", { "enableRemoteNotifications": false }] to the plugins list. The app only uses local reminders, so the remote (push) setup is switched off through the documented plugin option.
  - utils/reminders.js (new): sets the foreground notification handler once when the file loads; askNotificationPermission() creates the Android channel, checks the permission and asks only if needed, and returns true or false; syncReminders(db) reads the settings with getSettings, cancels all scheduled notifications, stops if expiryAlerts is "false", otherwise schedules one local notification per Active item at 09:00 on (expiryDate minus remindDays), skipping dates already in the past. Title is the item name, body is "Expires tomorrow" or "Expires in N days".
  - app/(tabs)/settings.jsx (extra wiring, not asked in M2 but needed so settings really change reminders): turning alerts on asks for permission, and changing the alert toggle or the remind days calls syncReminders(db) after saving.
- What the Expo SDK 58 docs say (read from https://docs.expo.dev/versions/v58.0.0/sdk/notifications.md):
  - Local (in-app scheduled) notifications still work in Expo Go. Remote push notifications on Android are not available in Expo Go since SDK 53 and need a development build, but this project does not use push.
  - The package supports Android and iOS only, so reminders.js returns early on web.
  - setNotificationHandler now uses shouldShowBanner and shouldShowList (shouldShowAlert is deprecated). On Android, shouldPlaySound: false stops the drop-down banner from showing, so the handler uses shouldPlaySound: true.
  - A schedule trigger is { type: SchedulableTriggerInputTypes.DATE, date }, and a channelId can be passed in the trigger.
  - On Android 13 and later the permission prompt does not appear until at least one notification channel exists, so the channel is created before asking.
  - Without the exact alarm permission, Android may deliver a scheduled notification a little late. I did not add that permission because 09:00 reminders do not need to be exact.
  - The docs page lists a recommended version of ~58.1.11; `npx expo install` wrote ~58.1.6 in package.json, and npm resolved that range to 58.1.11. I left it as the install command chose.
- Verification done:
  - npx expo lint: 0 warnings, exit code 0. At the time this did not cover utils/reminders.js (see Entry 5): running `npx eslint` on it directly later showed one real finding (import/namespace on Notifications.AndroidImportance). The enum does exist at runtime in the installed package, so it was a lint problem, not a runtime bug; I fixed it by importing AndroidImportance by name. The scheduling check below was re-run after that change with the same result.
  - Ran the real syncReminders and askNotificationPermission code against a real SQLite engine (node:sqlite adapter) with a recording mock of expo-notifications (files in /tmp, not in the repo). Results: with defaults, only a future reminder was scheduled (an item whose reminder time had already passed, an expired item and a Consumed item were all skipped); changing remindDays to 5 moved the date and body ("Expires in 5 days"); remindDays 1 gave "Expires tomorrow"; alerts off cancelled everything and scheduled nothing; cancelAllScheduledNotificationsAsync ran before every schedule; the permission prompt was shown once and not repeated on the second call; the foreground handler returned shouldShowBanner true.
  - NOT done: I did not run on a phone or Expo Go, so no real notification was seen on a device. This must be checked by hand (see "Manual checks").
- Known limit: iOS only keeps the soonest 64 scheduled local notifications, so a user with a very large inventory could have some reminders dropped on iOS.
- Changes by me after the AI: [human fills]
- Manual checks I did: [human fills]
- Why this approach: Everything is rescheduled from scratch on every sync so reminders never get duplicated or left behind after an item changes. The settings are read inside syncReminders so other screens only need to call one function.

## Entry 3 - Section M3 - Notifications screen
- Date: [human fills]
- Tool: [human fills]
- Prompt section used: M3 (full text is saved in prompts/mostafa-god-prompt.md)
- Prompt summary: Move every SQL query of the Notifications screen into database/notificationDb.js, add refreshNotificationRows(db, remindDays) that uses the remindDays setting instead of a fixed 7, call syncReminders(db) when the screen opens, and add loading, empty and error (Retry) states.
- Output:
  - database/notificationDb.js (new): refreshNotificationRows(db, remindDays) (same INSERT OR IGNORE ... SELECT as createExpiryNotifications, with the fixed 7 replaced by a ? bound to Number(remindDays)), getNotificationRows(db), markAllNotificationsRead(db), markNotificationRead(db, notificationId). The other three queries are copied unchanged.
  - app/(tabs)/notifications.jsx: no SQL inside the screen any more. It reads the settings, calls refreshNotificationRows with the saved remindDays, loads the rows, then asks for notification permission and calls syncReminders(db) (a failure there does not hide the list). Added a loading state (ActivityIndicator), an empty state ("No alerts yet"), and an error state with a message and a Retry button (try/catch around the load). Section headings (Today / Earlier) now only show when they have items.
  - Extra, not asked: the "Alerts On / Alerts Off" badge used to flip a local variable that did nothing. It now reads the real expiryAlerts setting, saves it when tapped, and calls syncReminders(db), so it matches the Settings screen.
  - database/database.js is untouched; createExpiryNotifications is still there but this screen no longer uses it.
- Verification done:
  - npx expo lint: 0 warnings, exit code 0. database/notificationDb.js was also re-checked with `npx eslint` directly at the end: 0 problems (see Entry 5).
  - Built the project's real schema with setupDatabase (database.js) in a real SQLite engine (node:sqlite adapter, in /tmp) and compared: with remindDays 7 the new refreshNotificationRows created exactly the same notification rows as the old createExpiryNotifications (Expired, Today, In2, In5, In7 items; the Consumed item and the item 9 days away were left out). With remindDays 2 only the expired, today and in-2-days items got rows. Running it twice did not create duplicates. markNotificationRead and markAllNotificationsRead changed the unread counts as expected (3 -> 2 -> 0).
  - NOT done: I did not open the screen on a phone, so the loading, empty and error layouts were not seen visually, and the Retry button was not tapped.
- Changes by me after the AI: [human fills]
- Manual checks I did: [human fills]
- Why this approach: One function per query keeps the screen about what is shown and makes the database code reusable. The old function is left in database.js on purpose, because the merge guide says to delete it only after checking that nothing else uses it.

## Entry 4 - Section M4 - Add Item: validation and SQL move
- Date: [human fills]
- Tool: [human fills]
- Prompt section used: M4 (full text is saved in prompts/mostafa-god-prompt.md)
- Prompt summary: Create validateItem(values) in utils/validation.js, move the Add Item SQL into database/addItemDb.js, and update app/add-item.jsx to show red errors under each field, block saving while errors exist, ask before saving a duplicate, keep the scannedBarcode / scannedName params, and call syncReminders(db) after a successful save.
- Output:
  - utils/validation.js (new): validateItem(values) returns an object of messages (empty object means valid), one key per field: name (required, 2 to 40 characters), category (required), quantity (a number greater than 0), unit (required) and expiryDate (real date, not in the past). It reuses getDatabaseDate and getTodayDatabaseDate from utils/dateHelpers.js. It imports dateHelpers with a relative path (./dateHelpers) instead of the @/ alias so the test file can load it without extra Jest path settings.
  - database/addItemDb.js (new): getCategories(db), findDuplicateItem(db, name, categoryId, expiryDate), insertItem(db, item) (returns the new id) and insertNotificationRow(db, itemId). The category query and the two INSERT queries are moved word for word. The duplicate query is new: an Active item with the same name (ignoring upper/lower case), the same category and the same expiry date.
  - app/add-item.jsx: no SQL inside the screen any more. Errors are computed with useMemo and shown as red text under each field (the category and unit boxes also get a red border) after the first tap on Save, and they update while the user fixes them. Save does nothing while any error exists. If a duplicate exists, an Alert asks "Add Anyway" or "Cancel". After a successful save the screen calls syncReminders(db); if that fails the item is still saved. The scannedBarcode and scannedName route params still fill the form. The "cal" button and the rest of the layout are unchanged.
- Decisions and behaviour changes to be aware of:
  - Unit stays required, because the old screen already required it, even though the prompt's rule list does not mention it.
  - The screen's date field is typed as DD / MM / YYYY, so validateItem accepts both YYYY-MM-DD and DD / MM / YYYY (both go through getDatabaseDate, which already supports both). Anything else, or an impossible date such as 2026-02-31, is an error.
  - New rules compared with the old screen: name length 2 to 40, and past expiry dates are now rejected (the old code accepted them). The old popup alerts for missing fields were replaced by the inline messages.
  - The notification row is still created only when the item expires within 7 days, as before; the Notifications screen now uses the remindDays setting when it refreshes.
- Verification done:
  - npx expo lint: 0 warnings, exit code 0; npx eslint on utils/validation.js, database/addItemDb.js and app/add-item.jsx: 0 problems; npx tsc --noEmit: exit code 0.
  - npx expo export --platform android: bundle built successfully, so all new imports (including @/ paths and expo-notifications) resolve.
  - Ran addItemDb.js on the project's real schema (setupDatabase, in a node:sqlite adapter under /tmp): categories come back sorted; insertItem stores the row with status Active and today's createdAt; the duplicate check finds the same item (also with different upper/lower case) and does not match another category, another date or an item whose status is Consumed; calling insertNotificationRow twice leaves one row.
  - validateItem was checked with the 12 tests in Entry 5 (all passed).
  - NOT done: I did not run the screen on a phone, so the red error layout, the duplicate Alert and the scanner hand-off were not seen on a device.
- Changes by me after the AI: [human fills]
- Manual checks I did: [human fills]
- Why this approach: The validation lives in a plain function so it can be tested without a screen, and the SQL lives in one file so the screen only decides what to show. The duplicate check asks first instead of blocking, because buying the same food twice is normal.

## Entry 5 - Section M5 - Tests for validation
- Date: [human fills]
- Tool: [human fills]
- Prompt section used: M5 (full text is saved in prompts/mostafa-god-prompt.md)
- Prompt summary: Write __tests__/validation.test.js for validateItem covering valid input, empty name, one-letter name, quantity 0, negative quantity, text quantity, bad date format, impossible date (2026-02-31) and past date. Do not install Jest.
- Output:
  - __tests__/validation.test.js (new): 12 tests. The 9 requested cases plus: DD / MM / YYYY is accepted, a name longer than 40 characters is rejected, and a missing category is rejected. Each failing case checks that exactly one field has an error. It starts with a `/* global describe, test, expect */` comment so ESLint knows the Jest names; I could not change eslint.config.js because I do not own it.
- Verification done:
  - Jest is not installed, as instructed, so I could NOT run the tests with Jest and no `npm test` was run. Instead I ran the same test file with a tiny describe/test/expect stand-in kept under /tmp (not in the repo) against the real validation code: 12 passed, 0 failed.
  - To check the tests can actually fail, I broke the rule in a /tmp copy twice (allowed quantity 0; allowed past dates). Each time exactly the matching test failed (11 passed, 1 failed), and after restoring the code all 12 passed again.
  - Final checks on all touched files: `npx eslint` on every created or changed .js/.jsx file: 0 problems; `npx expo lint`: 0 warnings; `npx tsc --noEmit`: exit code 0. Found while doing this: `npx expo lint` does not scan utils/, database/ or __tests__, which is why I also ran eslint directly.
  - STILL TO DO after merging Yahia's branch: run `npm test` and confirm the 12 tests pass under real Jest (the stand-in only supports the few matchers used here: toEqual and toBe).
- Changes by me after the AI: [human fills]
- Manual checks I did: [human fills]
- Why this approach: The date in the tests is 2099-12-31 for valid input and 2020-01-01 for the past, so the tests do not break as time passes. Checking that only the one expected field has an error proves one bad value does not cause extra errors.

## Needs from teammate
- Yahia (app/item-details.jsx, not my file): after a successful update (around the db.runAsync update, line ~117) and after a successful delete (around line ~160), add `await syncReminders(db);` and `import { syncReminders } from '@/utils/reminders';` so reminders follow edits and deletes (merge guide step 3b). Until then, an edited or deleted item can keep an old reminder until the user opens the Alerts tab, Settings or Add Item, which each call syncReminders.
- Yahia (jest setup): the package.json test script and jest config come from his branch. After merging, run `npm test`; __tests__/validation.test.js imports ../utils/validation with a relative path, so no alias mapping is needed for it.
- Merge guide step 3d: on my branch the only mention of createExpiryNotifications is its own definition in database/database.js, so it can be deleted after merge if a new grep of the merged code still shows no other use. I did not touch database.js.
- Merge guide step 3c (optional): database/addItemDb.js getCategories can be replaced by getAllCategories from database/categoryDb.js once Yahia's branch is merged.
- Merge guide step 3e (optional): app/(tabs)/inventory.jsx can read the defaultSort setting with getSettings from database/settingsDb.js. The saved values are "Expiry Date", "Item Name" and "Category"; inventory.jsx currently uses its own values (expiry, name, category) for its sort.
- Human: save the full prompt text as prompts/mostafa-god-prompt.md, because the log entries point to it and I was told not to create assistant instruction files.
