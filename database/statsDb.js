// Query el statistics: el items elli et3amalet consumed aw discarded men tare5 mo3ayan.

export async function getFinishedItemsSince(db, startDate) {
  return db.getAllAsync(
    `SELECT status, createdAt FROM Item
     WHERE status IN ('Consumed', 'Discarded') AND createdAt >= ?`,
    startDate
  );
}
