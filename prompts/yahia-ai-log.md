# AI Use Log - Yahia

Branch: yahia-phase2. Full prompt text: prompts/yahia-god-prompt.md

## Entry 1 - Section Y1 - Move SQL out of the screens
- Date: [human fills]
- Tool: [human fills]
- Prompt section used: Y1 (full text is saved in prompts/yahia-god-prompt.md)
- Prompt summary: Move every SQL query out of index, inventory, statistics, categories and item-details into database files, keeping the SQL text and the behaviour the same.
- Output:
  - database/itemDb.js (new): getItemsByExpiry, getAllItems, getItemById, updateItem, addItemNotification, removeItemNotification, deleteItem
  - database/categoryDb.js (new): getCategoriesWithCount, getAllCategories, categoryNameExists, addCategory, renameCategory, deleteCategory
  - database/statsDb.js (new): getFinishedItemsSince
  - app/(tabs)/index.jsx, app/(tabs)/inventory.jsx, app/(tabs)/statistics.jsx, app/categories.jsx, app/item-details.jsx: call the new functions instead of db.runAsync / db.getAllAsync / db.getFirstAsync
- Verification done: grep for db.runAsync, db.getAllAsync and db.getFirstAsync in the five screens: no matches. npx expo lint: no warnings.
- Note: the prompt said deleteItem should delete the Notification row first. The existing code only deletes the Item row and the Notification row is removed by ON DELETE CASCADE, so the existing behaviour was kept.
- Changes by me after the AI: [human fills]
- Manual checks I did: [human fills]
- Why this approach: Keeping all queries in one folder means each screen only handles the UI, and the queries can be tested without opening the app.

## Entry 2 - Section Y2 - Cleanup
- Date: [human fills]
- Tool: [human fills]
- Prompt section used: Y2 (full text is saved in prompts/yahia-god-prompt.md)
- Prompt summary: Delete data/sampleData.js if unused, remove unused code, make lint clean.
- Output:
  - data/sampleData.js: deleted (no file imported it)
- Verification done: grep for "sampleData" in app, components, utils, database, constants: no matches. npx expo lint: no warnings.
- Changes by me after the AI: [human fills]
- Manual checks I did: [human fills]
- Why this approach: The screens read from SQLite since the last merge, so the sample data file was dead code.

## Entry 3 - Section Y3 - Real barcode scanner
- Date: [human fills]
- Tool: [human fills]
- Prompt section used: Y3 (full text is saved in prompts/yahia-god-prompt.md)
- Prompt summary: Replace the mock scanner with expo-camera, handle permission, send only scannedBarcode to add-item, real torch button.
- Output:
  - package.json, package-lock.json: expo-camera ~58.0.14
  - app.json: expo-camera plugin with a camera permission message (microphone off)
  - app/scanner.jsx: CameraView with barcodeScannerSettings (EAN, UPC, Code 128, QR), useCameraPermissions, permission denied message with Allow Camera button, useRef guard against double scans, enableTorch for the flash button, router.replace to /add-item with scannedBarcode
  - constants/theme.js: added a shared spacing scale
- Verification done: Read the Expo SDK 58 camera docs (useCameraPermissions, CameraView, barcodeTypes, enableTorch, config plugin keys). npx expo lint: no warnings. Checked app/add-item.jsx already reads params.scannedBarcode.
- Note: `npx expo install` could not reach the Expo version server from the work environment, so the SDK 58 version was installed with npm using the version the docs list.
- Changes by me after the AI: [human fills]
- Manual checks I did: [human fills]
- Why this approach: expo-camera is the Expo module for camera and barcode reading and works in Expo Go, so no extra library is needed.

## Entry 4 - Section Y4 - Search, filter and sort in Inventory
- Date: [human fills]
- Tool: [human fills]
- Prompt section used: Y4 (and Y5 for this screen) (full text is saved in prompts/yahia-god-prompt.md)
- Prompt summary: Search by name, filter by category with All, sort by expiry/name/quantity, useMemo, FlatList, result count, "No items match" message.
- Output:
  - app/(tabs)/inventory.jsx: ScrollView changed to FlatList; search by item name; status pills kept (All, Expiring Soon, Expired); new category pills built from the items; sort picker using SimplePickerModal (Expiry Date, Name, Quantity); visible list computed with useMemo; result count; empty inventory and "No items match" states with a Clear Filters button; loading and error with Retry
- Verification done: npx expo lint: no warnings.
- Changes by me after the AI: [human fills]
- Manual checks I did: [human fills]
- Why this approach: useMemo recalculates the list only when the search, filters, sort or items change, and FlatList only renders the rows on screen.

## Entry 5 - Section Y5 - Loading, empty and error states
- Date: [human fills]
- Tool: [human fills]
- Prompt section used: Y5 (full text is saved in prompts/yahia-god-prompt.md)
- Prompt summary: try/catch around loading, loading indicator, empty state and error with Retry on index, categories, item-details and statistics.
- Output:
  - components/StateView.jsx (new): one component for loading, empty and error messages with an optional button
  - app/(tabs)/index.jsx: loading, error with Retry, "No food items yet" with Add Item button
  - app/categories.jsx: load error shown on screen with Retry instead of an alert; loading and empty states
  - app/item-details.jsx: error with Retry instead of an alert; loading uses StateView
  - app/(tabs)/statistics.jsx: error with Retry, loading, "Nothing finished this week/month/year" message
- Verification done: npx expo lint: no warnings.
- Changes by me after the AI: [human fills]
- Manual checks I did: [human fills]
- Why this approach: One shared component keeps the four screens consistent and avoids copying the same layout four times.

## Entry 6 - Section Y6 - UI polish
- Date: [human fills]
- Tool: [human fills]
- Prompt section used: Y6 (full text is saved in prompts/yahia-god-prompt.md)
- Prompt summary: Consistent spacing, 44 px touch targets, theme colours only, no removed component props.
- Output:
  - components/ScreenHeader.jsx: back button 44 px; long doc comment replaced by nothing (short comments kept)
  - components/FoodItemCard.jsx: new optional prop badgeTone ('danger' shows a red badge); accessibility label
  - app/(tabs)/inventory.jsx: expired items use the red badge
  - app/(tabs)/index.jsx: "expires today", "1 day left", "N days left" text
  - app/categories.jsx: "edit"/"del" renamed to "Edit"/"Delete", 44 px buttons, shared spacing
  - app/item-details.jsx: "cal" button renamed to "+7 days", shared spacing
  - app/(tabs)/statistics.jsx: shared spacing
- Verification done: npx expo lint: no warnings. No existing prop of any shared component was removed or renamed.
- Changes by me after the AI: [human fills]
- Manual checks I did: [human fills]
- Why this approach: Small, safe changes that make the screens consistent without breaking Mostafa's screens, which use the same components.

## Entry 7 - Section Y7 - Automated tests
- Date: [human fills]
- Tool: [human fills]
- Prompt section used: Y7 (full text is saved in prompts/yahia-god-prompt.md)
- Prompt summary: Set up jest-expo, test every date helper and the itemDb functions with a fake db.
- Output:
  - package.json, package-lock.json: jest-expo ~58.0.16, jest ^30, @react-native/jest-preset ^0.88.1 (required peer dependency of jest-expo 58), "test": "jest", jest preset jest-expo
  - __tests__/dateHelpers.test.js (new): 17 tests (valid, padded, leap day, impossible dates, text, empty, today/tomorrow/yesterday, year end, fixed clock)
  - __tests__/itemDb.test.js (new): 8 tests with a jest.fn() fake db (SQL text, parameter order, delete by cascade, errors passed up)
- Verification done: npm test (jest): 2 suites, 25 tests passed. npx expo lint: no warnings. npx tsc --noEmit: no errors.
- Changes by me after the AI: [human fills]
- Manual checks I did: [human fills]
- Why this approach: Unit tests on the date logic and database functions run in about a second and do not need a phone.

## Not finished / needs from teammate
- Not run on a real phone or emulator yet. Scanner, torch and permission flow must be checked on a device.
- Integration steps after merging with mostafa-phase2 are listed in the merge guide of the prompt (syncReminders in item-details, defaultSort setting).

## Entry 8 - Section Y8 - Google Maps: nearby supermarkets
- Date: [human fills]
- Tool: [human fills]
- Prompt used:
  > In our Smart Food Expiry Tracker app (Expo SDK 58, React Native, JavaScript .jsx, Expo Router, expo-sqlite), add a "Nearby Supermarkets" screen that uses a Google API. Use expo-location to get the phone's position and the Google Places API (New) Nearby Search web service to find supermarkets and grocery stores within 3 km, nearest first. Put the HTTP call in services/placesApi.js with a function that builds the request body, a function that turns the response into simple store objects, and one async function that sends the request with the key in the X-Goog-Api-Key header and a field mask for id, name, address and location. Read the key from EXPO_PUBLIC_GOOGLE_MAPS_API_KEY in .env.local (never commit the key) and throw MISSING_KEY if it is empty. Put the distance calculation in utils/distance.js. The screen app/nearby-stores.jsx shows a react-native-maps MapView with a marker per store and a FlatList under it with the name, address, distance and a button that opens Google Maps directions. Handle location permission denied, missing key, network errors and no results with our StateView component and a Retry button. Add a button on the Home screen to open it. Write Jest tests for the request body, the parsing, the headers, the missing key and the error message, using a mocked fetch. Reuse ScreenHeader, StateView and constants/theme.js, short comments only, no git commands.
- Output:
  - services/placesApi.js (new): buildNearbyBody, parsePlaces, searchNearbySupermarkets
  - utils/distance.js (new): getDistanceKm (Haversine), formatDistance
  - app/nearby-stores.jsx (new): location permission, map with markers, store list, directions button, loading / denied / error / empty states
  - app/(tabs)/index.jsx: "Find Nearby Supermarkets" button
  - app/_layout.tsx: nearby-stores route
  - app.json: expo-location plugin with a location permission message
  - app.config.js (new): passes the key to the react-native-maps plugin for builds
  - .env.example (new): shows the variable name; the real key stays in .env.local, which is ignored by Git
  - package.json, package-lock.json: react-native-maps 1.29.11, expo-location ~58.0.19 (versions from Expo SDK 58's bundled module list)
  - __tests__/placesApi.test.js (6 tests), __tests__/distance.test.js (4 tests)
- Verification done: npm test: 5 suites, 47 tests passed. npx expo lint and npx tsc --noEmit: no problems. npx expo config resolved both plugins and the key. npx expo export --platform android: bundle built successfully. Not yet run on a device with a real key.
- Changes by me after the AI: The first version loaded the stores inside useEffect, which ESLint flagged (react-hooks/set-state-in-effect); it was changed to useFocusEffect like the other screens. [add your own changes]
- Manual checks I did: [human fills]
- Why this approach: The brief requires a Google API. Finding nearby supermarkets fits the app because users often need to replace food that expired, and the Places API returns real shops with their location. Keeping the HTTP call in services/ keeps the screen free of API code, the same as SQL in database/.

## Entry 9 - Section Y9 - Fix: nearby supermarkets error on the emulator
- Date: [human fills]
- Tool: [human fills]
- Prompt used:
  > On the Android emulator the Nearby Supermarkets screen shows "Could not load nearby supermarkets. Check your internet connection" even though the location is set to Madinaty in the emulator's extended controls. The message hides the real cause. Make the screen show the real error, use getLastKnownPositionAsync if getCurrentPositionAsync fails and show a clear message if there is no location at all, and if the Places API (New) request is refused, try the older Nearby Search endpoint (maps/api/place/nearbysearch/json) with the same key before failing. Update the Jest tests for both paths.
- Output:
  - app/nearby-stores.jsx: falls back to the last known location; separate message when there is no location; shows the real error and logs it to the terminal with console.warn
  - services/placesApi.js: parseLegacyPlaces and a fallback to the older Nearby Search endpoint when the new one fails; both error messages are passed to the screen if both fail
  - __tests__/placesApi.test.js: tests for the legacy parser, the fallback and the combined error (now 9 tests)
- Verification done: npm test: 5 suites, 49 tests passed. npx expo lint: no problems. [retest on the emulator]
- Changes by me after the AI: [human fills]
- Manual checks I did: [human fills]
- Why this approach: A generic message made the problem impossible to diagnose; showing Google's own message tells us whether the key, the API or the location is the problem.
