import { getDatabaseDate, getTodayDatabaseDate } from './dateHelpers';

// El function di btraga3 object feeh el errors, w law fady yb2a kol 7aga tamam.
export function validateItem(values) {
  const errors = {};

  const name = String(values.name ?? '').trim();
  if (name === '') {
    errors.name = 'Please enter an item name.';
  } else if (name.length < 2 || name.length > 40) {
    errors.name = 'The name must be 2 to 40 characters.';
  }

  if (!values.category) {
    errors.category = 'Please select a food category.';
  }

  const quantityText = String(values.quantity ?? '').trim();
  const quantity = Number(quantityText);
  if (quantityText === '' || !Number.isFinite(quantity) || quantity <= 0) {
    errors.quantity = 'Enter a number greater than 0.';
  }

  if (!values.unit) {
    errors.unit = 'Please select a unit.';
  }

  const expiryText = String(values.expiryDate ?? '').trim();
  const databaseDate = expiryText === '' ? null : getDatabaseDate(expiryText);
  if (expiryText === '') {
    errors.expiryDate = 'Please enter an expiry date.';
  } else if (!databaseDate) {
    errors.expiryDate = 'Enter a real date like 2026-12-31 or 31 / 12 / 2026.';
  } else if (databaseDate < getTodayDatabaseDate()) {
    errors.expiryDate = 'The expiry date cannot be in the past.';
  }

  return errors;
}
