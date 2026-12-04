import { expect, test } from 'bun:test';
import { dashboardDestination } from './dashboardDestination.ts';

test('confirmed admins land on the admin dashboard', () => {
  expect(dashboardDestination(true)).toBe('/admin/dashboard');
});

test('non-admin accounts keep their regular dashboard', () => {
  expect(dashboardDestination(false)).toBe('/dashboard');
});