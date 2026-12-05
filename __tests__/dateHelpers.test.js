import {
  getCardDate,
  getDatabaseDate,
  getDaysLeft,
  getDisplayDate,
  getTodayDatabaseDate,
} from '@/utils/dateHelpers';

describe('getDatabaseDate', () => {
  test('converts DD / MM / YYYY to YYYY-MM-DD', () => {
    expect(getDatabaseDate('05 / 12 / 2026')).toBe('2026-12-05');
  });

  test('accepts a date that is already YYYY-MM-DD', () => {
    expect(getDatabaseDate('2026-12-05')).toBe('2026-12-05');
  });

  test('pads one-digit day and month', () => {
    expect(getDatabaseDate('1/2/2027')).toBe('2027-02-01');
  });

  test('ignores spaces around the text', () => {
    expect(getDatabaseDate('  31 / 12 / 2026  ')).toBe('2026-12-31');
  });

  test('accepts 29 February in a leap year', () => {
    expect(getDatabaseDate('29 / 02 / 2028')).toBe('2028-02-29');
  });

  test('rejects 29 February in a normal year', () => {
    expect(getDatabaseDate('29 / 02 / 2027')).toBeNull();
  });

  test('rejects impossible dates', () => {
    expect(getDatabaseDate('31 / 04 / 2026')).toBeNull();
    expect(getDatabaseDate('2026-13-01')).toBeNull();
  });

  test('rejects text that is not a date', () => {
    expect(getDatabaseDate('tomorrow')).toBeNull();
    expect(getDatabaseDate('12 / 2026')).toBeNull();
    expect(getDatabaseDate('')).toBeNull();
  });
});

describe('getDisplayDate', () => {
  test('converts YYYY-MM-DD to DD / MM / YYYY', () => {
    expect(getDisplayDate('2026-03-07')).toBe('07 / 03 / 2026');
  });

  test('returns an empty string when there is no date', () => {
    expect(getDisplayDate('')).toBe('');
    expect(getDisplayDate(null)).toBe('');
  });
});

describe('getCardDate', () => {
  test('shows the short month name', () => {
    expect(getCardDate('2026-12-05')).toBe('05 Dec 2026');
    expect(getCardDate('2027-01-31')).toBe('31 Jan 2027');
  });

  test('returns an empty string when there is no date', () => {
    expect(getCardDate(undefined)).toBe('');
  });
});

describe('getDaysLeft and getTodayDatabaseDate', () => {
  beforeEach(() => {
    jest.useFakeTimers();
    jest.setSystemTime(new Date(2026, 11, 6, 15, 30));
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  test('today gives 0 days left', () => {
    expect(getDaysLeft('2026-12-06')).toBe(0);
  });

  test('tomorrow gives 1 and yesterday gives -1', () => {
    expect(getDaysLeft('2026-12-07')).toBe(1);
    expect(getDaysLeft('2026-12-05')).toBe(-1);
  });

  test('counts across the end of the year', () => {
    expect(getDaysLeft('2027-01-01')).toBe(26);
  });

  test('counts across a leap day', () => {
    jest.setSystemTime(new Date(2028, 1, 28, 9, 0));
    expect(getDaysLeft('2028-03-01')).toBe(2);
  });

  test('getTodayDatabaseDate uses the local date', () => {
    expect(getTodayDatabaseDate()).toBe('2026-12-06');
  });
});
