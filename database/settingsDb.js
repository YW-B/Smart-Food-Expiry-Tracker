// El values el awwaleya law el user lessa mesh gharar 7aga.
const defaultSettings = {
  expiryAlerts: 'true',
  remindDays: '2',
  defaultSort: 'Expiry Date',
};

async function makeSettingTable(db) {
  // Bn3mel el table hena 3ashan mansh3'elsh database.js.
  await db.execAsync(
    'CREATE TABLE IF NOT EXISTS Setting (key TEXT PRIMARY KEY, value TEXT NOT NULL)'
  );
}

export async function getSettings(db) {
  await makeSettingTable(db);

  const savedRows = await db.getAllAsync('SELECT key, value FROM Setting');
  const settings = { ...defaultSettings };

  // Bnakhod bas el keys elli 3ndna 3ashan ay row ghareeb yetgaahal.
  for (const row of savedRows) {
    if (row.key in defaultSettings) {
      settings[row.key] = row.value;
    }
  }

  return settings;
}

export async function saveSetting(db, key, value) {
  await makeSettingTable(db);

  await db.runAsync(
    'INSERT OR REPLACE INTO Setting (key, value) VALUES (?, ?)',
    key,
    String(value)
  );
}
