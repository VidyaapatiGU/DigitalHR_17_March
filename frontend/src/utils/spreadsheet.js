const EXCEL_MIME = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';

const cellValue = (cell) => {
  const value = cell?.value;
  if (value == null) return '';
  if (value instanceof Date || typeof value !== 'object') return value;
  if (Array.isArray(value.richText)) return value.richText.map((part) => part.text || '').join('');
  if (Object.prototype.hasOwnProperty.call(value, 'result')) return value.result ?? '';
  if (Object.prototype.hasOwnProperty.call(value, 'text')) return value.text ?? '';
  return '';
};

const uniqueHeaders = (headerRow) => {
  const seen = new Map();
  return Array.from({ length: headerRow.cellCount }, (_, index) => {
    const value = String(cellValue(headerRow.getCell(index + 1)) ?? '').replace(/^\uFEFF/, '').trim();
    if (!value) return '';
    const count = (seen.get(value) || 0) + 1;
    seen.set(value, count);
    return count === 1 ? value : `${value}_${count}`;
  });
};

export const worksheetRowsToObjects = (worksheet) => {
  if (!worksheet || worksheet.rowCount < 1) return [];
  const headers = uniqueHeaders(worksheet.getRow(1));
  const results = [];

  worksheet.eachRow((row, rowNumber) => {
    if (rowNumber === 1) return;
    const object = {};
    let hasValue = false;
    headers.forEach((header, index) => {
      if (!header) return;
      const value = cellValue(row.getCell(index + 1));
      object[header] = value;
      if (value !== '' && value != null) hasValue = true;
    });
    if (hasValue) results.push(object);
  });

  return results;
};

export const parseCsvGrid = (content) => {
  const source = String(content ?? '').replace(/^\uFEFF/, '');
  const rows = [];
  let row = [];
  let field = '';
  let quoted = false;

  for (let index = 0; index < source.length; index += 1) {
    const character = source[index];
    if (quoted) {
      if (character === '"' && source[index + 1] === '"') {
        field += '"';
        index += 1;
      } else if (character === '"') {
        quoted = false;
      } else {
        field += character;
      }
      continue;
    }

    if (character === '"' && field === '') quoted = true;
    else if (character === ',') {
      row.push(field);
      field = '';
    } else if (character === '\n' || character === '\r') {
      if (character === '\r' && source[index + 1] === '\n') index += 1;
      row.push(field);
      if (row.some((value) => value !== '')) rows.push(row);
      row = [];
      field = '';
    } else field += character;
  }

  if (quoted) throw new Error('The CSV file contains an unclosed quoted field.');
  row.push(field);
  if (row.some((value) => value !== '')) rows.push(row);
  return rows;
};

const gridToObjects = (grid) => {
  if (!Array.isArray(grid) || grid.length < 2) return [];
  const headers = [];
  const used = new Map();
  for (const rawHeader of grid[0]) {
    const header = String(rawHeader ?? '').replace(/^\uFEFF/, '').trim();
    if (!header) {
      headers.push('');
      continue;
    }
    const count = (used.get(header) || 0) + 1;
    used.set(header, count);
    headers.push(count === 1 ? header : `${header}_${count}`);
  }

  return grid.slice(1).flatMap((values) => {
    const object = {};
    let hasValue = false;
    headers.forEach((header, index) => {
      if (!header) return;
      const value = values[index] ?? '';
      object[header] = value;
      if (value !== '') hasValue = true;
    });
    return hasValue ? [object] : [];
  });
};

export const readSpreadsheetFile = async (file) => {
  const extension = String(file?.name || '').split('.').pop().toLowerCase();
  if (extension === 'csv') return gridToObjects(parseCsvGrid(await file.text()));
  if (extension !== 'xlsx') {
    throw new Error('Choose a .xlsx workbook or .csv file. Legacy .xls files are not supported.');
  }

  const ExcelJS = (await import('exceljs')).default;
  const workbook = new ExcelJS.Workbook();
  await workbook.xlsx.load(await file.arrayBuffer());
  const worksheet = workbook.worksheets[0];
  if (!worksheet) throw new Error('The workbook has no data sheet.');
  return worksheetRowsToObjects(worksheet);
};

export const createWorkbook = async () => {
  const ExcelJS = (await import('exceljs')).default;
  return new ExcelJS.Workbook();
};

export const downloadWorkbook = async (workbook, filename) => {
  const buffer = await workbook.xlsx.writeBuffer();
  const blob = new Blob([buffer], { type: EXCEL_MIME });
  const { saveAs } = await import('file-saver');
  saveAs(blob, filename);
};
