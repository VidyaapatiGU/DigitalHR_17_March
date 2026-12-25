import test from 'node:test';
import assert from 'node:assert/strict';
import ExcelJS from 'exceljs';
import { buildSalarySheetWorkbook } from '../src/utils/salarySheet.js';

test('exports statutory identity fields, employer ESIC, and a complete aligned salary row', async () => {
  const workbook = await buildSalarySheetWorkbook([{
    name: 'Asha Das',
    fatherHusband_name: 'Mohan Das',
    designation: 'HR Executive',
    uan_no: '100000000001',
    pf_no: 'MH/PUN/0000001/0001',
    esic_no: '3100000001',
    minimum_basic: 20000,
    minimum_DA: 2000,
    minimum_hra: 8000,
    minimum_FoodAllow: 600,
    minimum_conveyance: 1000,
    minimum_otherAllowance: 500,
    minimum_gross: 32100,
    daysInMonth: 27,
    attendance: 25,
    PF_basic: 25000,
    payableBasic: 18519,
    payableDA: 1852,
    payableHra: 7407,
    payableFoodAllow: 556,
    payableConveyance: 926,
    payableOtherAllowance: 463,
    otEarnings: 1000,
    reimbursement: 250,
    incentives: 500,
    grossSalary: 31473,
    esi: 236,
    pf: 3000,
    lwf: 10,
    advances: 300,
    tdsOther: 200,
    totalDeduction: 3746,
    netWages: 27727,
    employerEsi: 1023,
  }]);

  const buffer = await workbook.xlsx.writeBuffer();
  const restored = new ExcelJS.Workbook();
  await restored.xlsx.load(buffer);
  const worksheet = restored.getWorksheet('Salary Sheet');
  assert.equal(worksheet.getRow(2).cellCount, 36);
  assert.equal(worksheet.getRow(3).cellCount, 36);
  assert.equal(worksheet.getCell('D2').value, 'UAN No');
  assert.equal(worksheet.getCell('E2').value, 'PF No');
  assert.equal(worksheet.getCell('F2').value, 'ESIC No');
  assert.equal(worksheet.getCell('D3').value, '100000000001');
  assert.equal(worksheet.getCell('E3').value, 'MH/PUN/0000001/0001');
  assert.equal(worksheet.getCell('F3').value, '3100000001');
  assert.equal(worksheet.getCell('AH2').value, 'Employer ESIC');
  assert.equal(worksheet.getCell('AH3').value, 1023);
  assert.equal(worksheet.getCell('AJ2').value, 'Signature or thumb impression of employee');
});
