import { expect, test } from 'bun:test';
import { dashboardDestination, signInDestination } from './dashboardDestination.ts';

test('confirmed admins land on the admin dashboard', () => {
  expect(dashboardDestination(true)).toBe('/admin/dashboard');
});

test('non-admin accounts keep their regular dashboard', () => {
  expect(dashboardDestination(false)).toBe('/dashboard');
});

test('admin sign-in opens the admin dashboard without the regular dashboard first', () => {
  expect(signInDestination(true, '/dashboard')).toBe('/admin/dashboard');
});

test('customer sign-in keeps the regular dashboard', () => {
  expect(signInDestination(false, '/dashboard')).toBe('/dashboard');
});

test('sign-in preserves a quote destination', () => {
  expect(signInDestination(false, '/quote/FETUUY67CDHH')).toBe('/quote/FETUUY67CDHH');
});