export async function refreshNotificationRows(db, remindDays) {
  // Hena bn3mel alert wa7ed lel item elli expired aw hayexpire 5elal remindDays.
  await db.runAsync(
    `
    INSERT OR IGNORE INTO Notification (itemId, notifyDate, isSent, isRead)
    SELECT id, date('now', 'localtime'), 1, 0
    FROM Item
    WHERE status = 'Active'
      AND julianday(expiryDate) - julianday(date('now', 'localtime')) <= ?
  `,
    Number(remindDays)
  );
}

export async function getNotificationRows(db) {
  // Hena bngeb el alerts ma3 data el item mn el database.
  return db.getAllAsync(`
    SELECT Notification.*, Item.name, Item.expiryDate
    FROM Notification
    JOIN Item ON Notification.itemId = Item.id
    ORDER BY Notification.notifyDate DESC, Notification.id DESC
  `);
}

export async function markAllNotificationsRead(db) {
  // Hena bn3alem kol el notifications enha et2aret.
  await db.runAsync('UPDATE Notification SET isRead = 1');
}

export async function markNotificationRead(db, notificationId) {
  await db.runAsync(
    'UPDATE Notification SET isRead = 1 WHERE id = ?',
    notificationId
  );
}
