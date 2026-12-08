import { formatDistance, getDistanceKm } from '@/utils/distance';

describe('getDistanceKm', () => {
  test('the same point is 0 km away', () => {
    expect(getDistanceKm(30.0444, 31.2357, 30.0444, 31.2357)).toBe(0);
  });

  test('Cairo to Alexandria is about 180 km', () => {
    const km = getDistanceKm(30.0444, 31.2357, 31.2001, 29.9187);
    expect(km).toBeGreaterThan(175);
    expect(km).toBeLessThan(185);
  });
});

describe('formatDistance', () => {
  test('shows metres under 1 km', () => {
    expect(formatDistance(0.45)).toBe('450 m');
  });

  test('shows kilometres with one decimal from 1 km', () => {
    expect(formatDistance(2.345)).toBe('2.3 km');
  });
});
