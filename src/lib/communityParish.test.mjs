import { expect, test } from 'bun:test';
import { getCommunityParish } from './communityParish.ts';

test('Rhyne Park automatically selects St. James', () => {
  expect(getCommunityParish('rhyne_park')).toBe('St. James');
});

test('other communities keep Trelawny as their parish', () => {
  expect(getCommunityParish('coral_spring')).toBe('Trelawny');
});
