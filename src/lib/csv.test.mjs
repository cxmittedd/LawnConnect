import { expect, test } from 'bun:test';
import { csvCell } from './csv.ts';

test('formula-like values are exported as plain text', () => {
  expect(csvCell('=HYPERLINK("http://x")')).toBe(`"'=HYPERLINK(""http://x"")"`);
  expect(csvCell('+1')).toBe(`"'+1"`);
  expect(csvCell('-1')).toBe(`"'-1"`);
  expect(csvCell('@cmd')).toBe(`"'@cmd"`);
});

test('ordinary values are only quoted', () => {
  expect(csvCell('Jane "JJ" Doe')).toBe('"Jane ""JJ"" Doe"');
  expect(csvCell('1500.00')).toBe('"1500.00"');
});
