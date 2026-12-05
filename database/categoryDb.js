// Kol el queries elli btest3mel el Category table.

export async function getCategoriesWithCount(db) {
  return db.getAllAsync(`
    SELECT Category.id, Category.name, COUNT(Item.id) AS count
    FROM Category
    LEFT JOIN Item ON Category.id = Item.categoryId
    GROUP BY Category.id, Category.name
    ORDER BY Category.name
  `);
}

export async function getAllCategories(db) {
  return db.getAllAsync('SELECT * FROM Category ORDER BY name');
}

export async function categoryNameExists(db, name, excludeId = 0) {
  const duplicate = await db.getFirstAsync(
    `SELECT id FROM Category
     WHERE name = ? COLLATE NOCASE AND id != ?`,
    name,
    excludeId
  );
  return Boolean(duplicate);
}

export async function addCategory(db, name) {
  return db.runAsync('INSERT INTO Category (name) VALUES (?)', name);
}

export async function renameCategory(db, categoryId, name) {
  return db.runAsync(
    'UPDATE Category SET name = ? WHERE id = ?',
    name,
    categoryId
  );
}

export async function deleteCategory(db, categoryId) {
  return db.runAsync('DELETE FROM Category WHERE id = ?', categoryId);
}
