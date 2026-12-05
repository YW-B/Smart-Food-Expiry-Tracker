/* global describe, test, expect */
import { validateItem } from '../utils/validation';

// Values sa7 3ashan kol test ye8ayar 7aga wa7da bas.
const goodValues = {
  name: 'Milk',
  category: 'Dairy',
  quantity: '2',
  unit: 'L',
  expiryDate: '2099-12-31',
};

describe('validateItem', () => {
  test('valid input has no errors', () => {
    expect(validateItem(goodValues)).toEqual({});
  });

  test('valid input also accepts DD / MM / YYYY', () => {
    const errors = validateItem({ ...goodValues, expiryDate: '31 / 12 / 2099' });
    expect(errors).toEqual({});
  });

  test('empty name gives a name error', () => {
    const errors = validateItem({ ...goodValues, name: '' });
    expect(Object.keys(errors)).toEqual(['name']);
  });

  test('one letter name gives a name error', () => {
    const errors = validateItem({ ...goodValues, name: 'M' });
    expect(Object.keys(errors)).toEqual(['name']);
  });

  test('name longer than 40 characters gives a name error', () => {
    const errors = validateItem({ ...goodValues, name: 'a'.repeat(41) });
    expect(Object.keys(errors)).toEqual(['name']);
  });

  test('missing category gives a category error', () => {
    const errors = validateItem({ ...goodValues, category: '' });
    expect(Object.keys(errors)).toEqual(['category']);
  });

  test('quantity 0 gives a quantity error', () => {
    const errors = validateItem({ ...goodValues, quantity: '0' });
    expect(Object.keys(errors)).toEqual(['quantity']);
  });

  test('negative quantity gives a quantity error', () => {
    const errors = validateItem({ ...goodValues, quantity: '-3' });
    expect(Object.keys(errors)).toEqual(['quantity']);
  });

  test('text quantity gives a quantity error', () => {
    const errors = validateItem({ ...goodValues, quantity: 'abc' });
    expect(Object.keys(errors)).toEqual(['quantity']);
  });

  test('bad date format gives an expiry date error', () => {
    const errors = validateItem({ ...goodValues, expiryDate: '31-12-2099' });
    expect(Object.keys(errors)).toEqual(['expiryDate']);
  });

  test('impossible date 2026-02-31 gives an expiry date error', () => {
    const errors = validateItem({ ...goodValues, expiryDate: '2026-02-31' });
    expect(Object.keys(errors)).toEqual(['expiryDate']);
  });

  test('past date gives an expiry date error', () => {
    const errors = validateItem({ ...goodValues, expiryDate: '2020-01-01' });
    expect(Object.keys(errors)).toEqual(['expiryDate']);
  });
});
