# PROMPT FOR YAHIA (branch: yahia-phase2)

You are working on the repo YW-B/Smart-Food-Expiry-Tracker. The human already created and checked out the branch `yahia-phase2`.

Log file: prompts/yahia-ai-log.md (create it with the heading "AI Use Log - Yahia" if missing).
Prompt file name for the log: yahia-god-prompt.md

## 0. PROJECT AND RULES (read fully before touching anything)

Project: "Smart Food Expiry Tracker", Expo SDK 58 + React Native, JavaScript (.jsx), Expo Router, expo-sqlite. It is university coursework (Mobile App Development, Phase 2). The repo already works: all screens read from SQLite through useSQLiteContext(). Do not rewrite it. Improve it.

Code rules
- Student level only. Use only: function components, props, useState, useEffect, useMemo, useRef, FlatList, StyleSheet, Expo Router, expo-sqlite. No Redux, no classes, no MVVM, no dependency injection, no TypeScript conversion, no new libraries except the ones this prompt explicitly allows.
- Match the existing code: same folder style, same components (ScreenHeader, SimpleButton, SimpleInput, SimplePickerModal, FoodItemCard, NumberCard), colours from constants/theme.js.
- Comments: short one-line Franco/Arabizi comments like the existing ones ("Hena bnsh8al el ..."), only where really needed. No long comment blocks, no JSDoc, no emojis, no banner comments.
- Move SQL word for word when refactoring. Do not change behaviour unless the section says so.
- Before using expo-camera, expo-notifications or jest-expo, read the Expo SDK 58 docs for that package (https://docs.expo.dev/versions/v58.0.0/). Do not rely on memory, APIs changed. Install packages only with `npx expo install <package>`.
- After every section run `npx expo lint` and fix every warning in files you touched.

Git and file rules (strict)
- NEVER run git commit, git push, git add, git branch, git checkout or git config. The human does all git manually.
- Do NOT create or edit any assistant instruction or config file (any *.md file written for an AI tool, hidden tool folders such as .cursor, .gemini, .github, or the existing AGENTS.md). The existing AGENTS.md is left alone.
- Do NOT put the name of any AI tool, "AI-generated", "Co-Authored-By" or "Generated with" in any code file, comment, README or commit text you suggest. The only place AI use is described is the log file below.
- Only create or edit files in YOUR OWNERSHIP LIST. If a task needs a file you do not own, do not edit it. Write a line under "Needs from teammate" in your log instead.

Logging (mandatory)
- Keep a log file (path given below). After finishing EACH section, append one entry in exactly this format:

  ## Entry <number> - Section <ID> - <section title>
  - Date: [human fills]
  - Tool: [human fills]
  - Prompt section used: <ID> (full text is saved in prompts/<prompt file name>)
  - Prompt summary: <1 to 3 lines of what the section asked>
  - Output: <list of files created or changed, one line each, what changed>
  - Verification done: <only commands you actually ran and their real result, for example "npx expo lint: 0 warnings". Never invent a result.>
  - Changes by me after the AI: [human fills]
  - Manual checks I did: [human fills]
  - Why this approach: <1 or 2 plain sentences>

- If you could not finish something, say so in the entry. Do not hide it.

YOUR OWNERSHIP LIST (edit only these)
app/(tabs)/index.jsx, app/(tabs)/inventory.jsx, app/(tabs)/statistics.jsx, app/categories.jsx, app/item-details.jsx, app/scanner.jsx, components/*, constants/theme.js, data/sampleData.js (delete if unused), package.json and app.json (only for the packages below), and these NEW files: database/itemDb.js, database/categoryDb.js, database/statsDb.js, __tests__/dateHelpers.test.js, __tests__/itemDb.test.js, prompts/yahia-ai-log.md.
NOT YOURS (never edit): app/add-item.jsx, app/(tabs)/settings.jsx, app/(tabs)/notifications.jsx, database/database.js, app/_layout.tsx, app/(tabs)/_layout.jsx. Mostafa edits the first three at the same time.
Allowed new packages: expo-camera (runtime), jest and jest-expo (dev). Nothing else.

### Y1. Move SQL out of the screens
Today these screens run SQL directly: categories.jsx, item-details.jsx, inventory.jsx, (tabs)/index.jsx, (tabs)/statistics.jsx. Create:
- database/itemDb.js: one exported async function per existing query on Item, each taking `db` as the first argument (for example getAllItems, getItemById, updateItem, deleteItem). deleteItem must keep today's order (delete the Notification row, then the Item row).
- database/categoryDb.js: getAllCategories, addCategory, deleteCategory, categoryNameExists, renameCategory (use whatever categories.jsx does today).
- database/statsDb.js: the query statistics.jsx uses.
Then change the five screens to import and call these functions. The screens must contain no `db.runAsync`, `db.getAllAsync` or `db.getFirstAsync` after this. Keep the SQL text unchanged. Behaviour of every screen must stay identical.

### Y2. Cleanup
- Search the project for imports of data/sampleData.js. If none, delete the file.
- Remove unused imports, unused variables and dead code in the files you own.
- Run `npx expo lint` until it shows no warnings in your files.

### Y3. Real barcode scanner
Run `npx expo install expo-camera` and add its plugin entry to app.json with a short camera permission text. Rewrite app/scanner.jsx so it uses the camera:
- Ask for camera permission. If it is denied, show a clear message and a button to ask again, and keep the "Enter manually" button working.
- Scan barcodes. On the first successful scan, go to the add-item screen with `router.replace({ pathname: '/add-item', params: { scannedBarcode: <value> } })`. Send ONLY scannedBarcode (no product name, there is no product database). Use a useRef flag so one scan cannot fire twice.
- The flash button must really turn the torch on and off.
- Keep the screen header and the layout style of the current file.

### Y4. Search, filter and sort in Inventory
In app/(tabs)/inventory.jsx add: a text search by item name, a filter by category (with "All"), and a sort choice (expiry date, name, quantity). Use useMemo to compute the visible list and keep FlatList. Show the result count. Show a "No items match" message when the list is empty because of the filters.

### Y5. Loading, empty and error states
For index.jsx, inventory.jsx, categories.jsx, item-details.jsx and statistics.jsx: wrap the data loading in try/catch, show a loading indicator while loading, a friendly empty state when there is no data, and an error message with a Retry button if loading fails. Never leave a blank screen.

### Y6. UI polish
Make the 9 screens look consistent: same spacing scale, card style, font sizes, button heights (minimum 44 px touch targets), colours only from constants/theme.js, readable contrast, safe-area padding. You may add OPTIONAL props to existing components. Do not remove or rename any existing prop of ScreenHeader, SimpleButton, SimpleInput, SimplePickerModal, FoodItemCard, NumberCard, because Mostafa's screens use them. Do not edit his three screens.

### Y7. Automated tests
Run `npx expo install jest-expo jest` (as dev dependencies, follow the Expo SDK 58 testing docs). Set the jest preset to jest-expo in package.json and add the script `"test": "jest"`.
- __tests__/dateHelpers.test.js: test every exported function in utils/dateHelpers.js with normal, edge and invalid inputs (for example today, tomorrow, yesterday, a leap day).
- __tests__/itemDb.test.js: test the functions in database/itemDb.js with a fake `db` object made from jest.fn(). Check the SQL runs with the right parameters and that deleteItem deletes the Notification row before the Item row.
No UI tests. Run `npm test` until every test passes.

### FINAL OUTPUT (print this when you finish)
1. A table: section ID, files created or changed.
2. The exact manual git commands for the human, one commit per section group, with short commit messages in the repo's Franco style (for example `feat: nan2alna el SQL mn el screens l database/`). Use `git add` with explicit file paths, never `git add .`. End with `git push -u origin yahia-phase2`.
3. A list of anything you could not finish or any file you wanted to edit but do not own.


## MERGE GUIDE (the same text is in both teammates' prompts)

Two people work in parallel on two branches: yahia-phase2 (Yahia) and mostafa-phase2 (Mostafa). The files are split so they do not collide.

File ownership
| Area | Yahia | Mostafa |
|---|---|---|
| Screens | app/(tabs)/index.jsx, inventory.jsx, statistics.jsx, app/categories.jsx, app/item-details.jsx, app/scanner.jsx | app/add-item.jsx, app/(tabs)/settings.jsx, app/(tabs)/notifications.jsx |
| New files | database/itemDb.js, database/categoryDb.js, database/statsDb.js, __tests__/dateHelpers.test.js, __tests__/itemDb.test.js | database/settingsDb.js, database/notificationDb.js, database/addItemDb.js, utils/validation.js, utils/reminders.js, __tests__/validation.test.js |
| Shared UI | components/*, constants/theme.js | none (new components go in a new file with a new name) |
| Log | prompts/yahia-ai-log.md | prompts/mostafa-ai-log.md |
| Do not touch (nobody) | database/database.js, app/_layout.tsx, app/(tabs)/_layout.jsx | same |
| Both edit (will conflict) | package.json, package-lock.json, app.json | same |

Agreements (do not change these names)
- Route params into /add-item from the scanner: `scannedBarcode` (string). `scannedName` stays optional and the scanner will not send it.
- Settings table is `Setting (key TEXT PRIMARY KEY, value TEXT NOT NULL)`. Keys: `expiryAlerts` ("true" or "false"), `remindDays` ("1","2","3","5" or "7"), `defaultSort`.
- Mostafa's reminders file exports `syncReminders(db)` which reads the settings itself.

How to merge (human steps, in this order)
1. Merge Yahia's PR into main first (it has the biggest refactor).
2. In mostafa-phase2 run `git merge main`. Expect conflicts only in package.json, package-lock.json and app.json.
   - package.json: keep BOTH sides (expo-camera, jest, jest-expo from Yahia plus expo-notifications from Mostafa, and the test script/jest config).
   - app.json: keep BOTH plugin entries (expo-camera and expo-notifications).
   - package-lock.json: finish package.json first, then run `npm install` and commit the regenerated lock file.
3. Then do these integration steps on mostafa-phase2 (Mostafa or Yahia, one person):
   a. Scan a barcode and check add-item fills the barcode field.
   b. In app/item-details.jsx, after a successful update or delete, add `await syncReminders(db);` and `import { syncReminders } from '@/utils/reminders';` so reminders follow edits and deletes.
   c. In database/addItemDb.js, replace the duplicated category query with `getAllCategories` from database/categoryDb.js (optional cleanup).
   d. If nothing imports `createExpiryNotifications` from database/database.js any more (grep for it), delete that function.
   e. Optional: make inventory.jsx read the `defaultSort` setting through database/settingsDb.js.
4. Run `npx expo lint`, `npm test`, and start the app on a phone. Fix problems, commit, open the PR to main.