import test from 'node:test';
import assert from 'node:assert/strict';
import { parseCsvGrid, readSpreadsheetFile, worksheetRowsToObjects } from '../src/utils/spreadsheet.js';

test('parses CSV quotes, commas, embedded newlines, and BOM headers', () => {
  const rows = parseCsvGrid('\uFEFFname,remark\r\n"Meera, Shah","said ""hello"""\r\n"Rohan","two\nlines"');

  assert.deepEqual(rows, [
    ['name', 'remark'],
    ['Meera, Shah', 'said "hello"'],
    ['Rohan', 'two\nlines'],
  ]);
});

test('rejects CSV with an unclosed quoted field', () => {
  assert.throws(() => parseCsvGrid('name,remark\nRohan,"unfinished'), /unclosed quoted field/);
});

test('converts worksheet rows into objects with blank and duplicate headers handled', async () => {
  const ExcelJS = (await import('exceljs')).default;
  const workbook = new ExcelJS.Workbook();
  const worksheet = workbook.addWorksheet('Users');
  worksheet.addRow(['name', 'email', '', 'email']);
  worksheet.addRow(['Nisha Gad', 'nisha@example.test', '', 'second@example.test']);
  worksheet.addRow(['', '', '', '']);

  assert.deepEqual(worksheetRowsToObjects(worksheet), [{
    name: 'Nisha Gad',
    email: 'nisha@example.test',
    email_2: 'second@example.test',
  }]);
});

test('reads XLSX attendance dates and numeric values without losing their types', async () => {
  const ExcelJS = (await import('exceljs')).default;
  const workbook = new ExcelJS.Workbook();
  const worksheet = workbook.addWorksheet('Attendance');
  worksheet.addRow(['emp_code', 'present', 'leave_date']);
  worksheet.addRow(['EMP-001', 23, new Date(Date.UTC(2026, 9, 14))]);
  const written = await workbook.xlsx.writeBuffer();
  const bytes = new Uint8Array(written);
  const file = {
    name: 'October_attendance.xlsx',
    arrayBuffer: async () => bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength),
  };

  const rows = await readSpreadsheetFile(file);
  assert.equal(rows[0].emp_code, 'EMP-001');
  assert.equal(rows[0].present, 23);
  assert.ok(rows[0].leave_date instanceof Date);
  assert.equal(rows[0].leave_date.toISOString(), '2026-10-14T00:00:00.000Z');
});

test('reads CSV upload rows into named fields', async () => {
  const rows = await readSpreadsheetFile({
    name: 'clients.csv',
    text: async () => 'name,email\nAarav Mehta,aarav@example.test\n',
  });
  assert.deepEqual(rows, [{ name: 'Aarav Mehta', email: 'aarav@example.test' }]);
});
