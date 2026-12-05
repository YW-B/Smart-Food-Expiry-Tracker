import {
  addItemNotification,
  deleteItem,
  getAllItems,
  getItemById,
  getItemsByExpiry,
  removeItemNotification,
  updateItem,
} from '@/database/itemDb';

// Fake db: kol function bterga3 data sabta 3ashan nshoof el query et3amalet ezay.
function makeFakeDb() {
  return {
    getAllAsync: jest.fn().mockResolvedValue([{ id: 1, name: 'Milk' }]),
    getFirstAsync: jest.fn().mockResolvedValue({ id: 3, name: 'Bread' }),
    runAsync: jest.fn().mockResolvedValue({ changes: 1 }),
  };
}

describe('itemDb', () => {
  test('getItemsByExpiry joins the category and orders by expiry date', async () => {
    const db = makeFakeDb();
    const items = await getItemsByExpiry(db);

    expect(items).toEqual([{ id: 1, name: 'Milk' }]);
    const sql = db.getAllAsync.mock.calls[0][0];
    expect(sql).toContain('JOIN Category');
    expect(sql).toContain('ORDER BY Item.expiryDate');
  });

  test('getAllItems joins the category without ordering', async () => {
    const db = makeFakeDb();
    await getAllItems(db);

    const sql = db.getAllAsync.mock.calls[0][0];
    expect(sql).toContain('JOIN Category');
    expect(sql).not.toContain('ORDER BY');
  });

  test('getItemById passes the id as a parameter', async () => {
    const db = makeFakeDb();
    const item = await getItemById(db, 3);

    expect(item).toEqual({ id: 3, name: 'Bread' });
    expect(db.getFirstAsync.mock.calls[0][0]).toContain('WHERE Item.id = ?');
    expect(db.getFirstAsync.mock.calls[0][1]).toBe(3);
  });

  test('updateItem sends the values in the same order as the SQL', async () => {
    const db = makeFakeDb();
    await updateItem(db, 7, {
      name: 'Yogurt',
      categoryId: 2,
      quantity: 4,
      expiryDate: '2026-12-20',
      status: 'Active',
    });

    const [sql, ...values] = db.runAsync.mock.calls[0];
    expect(sql).toContain('UPDATE Item');
    expect(values).toEqual(['Yogurt', 2, 4, '2026-12-20', 'Active', 7]);
  });

  test('addItemNotification inserts without duplicates', async () => {
    const db = makeFakeDb();
    await addItemNotification(db, 7, '2026-12-06');

    const [sql, itemId, notifyDate] = db.runAsync.mock.calls[0];
    expect(sql).toContain('INSERT OR IGNORE INTO Notification');
    expect(itemId).toBe(7);
    expect(notifyDate).toBe('2026-12-06');
  });

  test('removeItemNotification deletes by item id', async () => {
    const db = makeFakeDb();
    await removeItemNotification(db, 7);

    expect(db.runAsync).toHaveBeenCalledWith(
      'DELETE FROM Notification WHERE itemId = ?',
      7
    );
  });

  test('deleteItem deletes only the item row (notification goes by cascade)', async () => {
    const db = makeFakeDb();
    await deleteItem(db, 7);

    expect(db.runAsync).toHaveBeenCalledTimes(1);
    expect(db.runAsync).toHaveBeenCalledWith('DELETE FROM Item WHERE id = ?', 7);
  });

  test('errors from the database reach the screen', async () => {
    const db = makeFakeDb();
    db.getAllAsync.mockRejectedValue(new Error('disk error'));

    await expect(getAllItems(db)).rejects.toThrow('disk error');
  });
});
