// Kol el queries elli btest3mel el Item table mawgooda hena badal ma tkoon gowwa el screens.

export async function getItemsByExpiry(db) {
  return db.getAllAsync(`
    SELECT Item.*, Category.name AS category
    FROM Item
    JOIN Category ON Item.categoryId = Category.id
    ORDER BY Item.expiryDate
  `);
}

export async function getAllItems(db) {
  return db.getAllAsync(`
    SELECT Item.*, Category.name AS category
    FROM Item
    JOIN Category ON Item.categoryId = Category.id
  `);
}

export async function getItemById(db, itemId) {
  return db.getFirstAsync(
    `SELECT Item.*, Category.name AS category
     FROM Item
     JOIN Category ON Item.categoryId = Category.id
     WHERE Item.id = ?`,
    itemId
  );
}

export async function updateItem(db, itemId, item) {
  return db.runAsync(
    `UPDATE Item
     SET name = ?, categoryId = ?, quantity = ?, expiryDate = ?, status = ?
     WHERE id = ?`,
    item.name,
    item.categoryId,
    item.quantity,
    item.expiryDate,
    item.status,
    itemId
  );
}

export async function addItemNotification(db, itemId, notifyDate) {
  return db.runAsync(
    `INSERT OR IGNORE INTO Notification (itemId, notifyDate, isSent, isRead)
     VALUES (?, ?, 1, 0)`,
    itemId,
    notifyDate
  );
}

export async function removeItemNotification(db, itemId) {
  return db.runAsync('DELETE FROM Notification WHERE itemId = ?', itemId);
}

// El notification beta3 el item betetmese7 lewa7daha 3ashan ON DELETE CASCADE.
export async function deleteItem(db, itemId) {
  return db.runAsync('DELETE FROM Item WHERE id = ?', itemId);
}
