/**
 * Formats a value as a quoted CSV cell. Values that a spreadsheet would treat
 * as a formula (leading =, +, -, @, tab or carriage return) get a leading
 * apostrophe so they are shown as plain text.
 */
export function csvCell(value: unknown): string {
  let text = String(value ?? '');
  if (/^[=+\-@\t\r]/.test(text)) text = `'${text}`;
  return `"${text.replace(/"/g, '""')}"`;
}
