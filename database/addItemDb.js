import { getTodayDatabaseDate } from '@/utils/dateHelpers';

export async function getCategories(db) {
  // Hena bngeb el categories mn el database.
  return db.getAllAsync('SELECT * FROM Category ORDER BY name');
}

export async function findDuplicateItem(db, name, categoryId, expiryDate) {
  // Hena bnshoof fe item Active be nafs el esm w el category w el expiry wala la.
  return db.getFirstAsync(
    `SELECT id FROM Item
     WHERE status = 'Active'
       AND name = ? COLLATE NOCASE
       AND categoryId = ?
       AND expiryDate = ?`,
    name,
    categoryId,
    expiryDate
  );
}

export async function insertItem(db, item) {
  // Hena bn7faz el item fel SQLite.
  const result = await db.runAsync(
    `INSERT INTO Item
      (name, categoryId, quantity, unit, expiryDate, barcode, status, createdAt)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    item.name,
    item.categoryId,
    item.quantity,
    item.unit,
    item.expiryDate,
    item.barcode,
    'Active',
    getTodayDatabaseDate()
  );

  return result.lastInsertRowId;
}

export async function insertNotificationRow(db, itemId) {
  await db.runAsync(
    `INSERT OR IGNORE INTO Notification (itemId, notifyDate, isSent, isRead)
           VALUES (?, ?, 1, 0)`,
    itemId,
    getTodayDatabaseDate()
  );
}
