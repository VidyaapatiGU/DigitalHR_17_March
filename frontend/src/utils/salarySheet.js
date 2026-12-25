import { createWorkbook } from './spreadsheet.js';

export const buildSalarySheetWorkbook = async (items) => {
  const groupHeaders = Array(36).fill('');
  groupHeaders[6] = 'Minimum Wage Rate';
  groupHeaders[16] = 'Minimum Rates of Wages Payable';
  groupHeaders[26] = 'Deductions';
  groupHeaders[33] = 'Employer Contribution';
  const headers = [
    groupHeaders,
    [
      'Name',
      'Father/ Husband Name',
      'Designation',
      'UAN No',
      'PF No',
      'ESIC No',
      'Basic',
      'DA',
      'HRA',
      'Food Allowance',
      'Conveyance',
      'Other Allow',
      'Gross',
      'Days In Month',
      'Total Attendance',
      'PF Basic',
      'Basic',
      'DA',
      'HRA',
      'Food Allowance',
      'Conveyance',
      'Other Allow',
      'OT Earning',
      'Reimbursement',
      'Incentives',
      'Gross Salary',
      'ESI',
      'PF',
      'LWF',
      'Advances',
      'TDS/Other',
      'Total Deduction',
      'Net Wages Paid',
      'Employer ESIC',
      'Date of Payment',
      'Signature or thumb impression of employee',
    ],
  ];
  const workbook = await createWorkbook();
  const worksheet = workbook.addWorksheet('Salary Sheet');
  worksheet.addRows(headers);
  worksheet.mergeCells(1, 7, 1, 13);
  worksheet.mergeCells(1, 17, 1, 26);
  worksheet.mergeCells(1, 27, 1, 32);

  worksheet.addRows(items.map((item) => [
    item.name,
    item.fatherHusband_name,
    item.designation,
    item.uan_no,
    item.pf_no,
    item.esic_no,
    item.minimum_basic,
    item.minimum_DA,
    item.minimum_hra,
    item.minimum_FoodAllow,
    item.minimum_conveyance,
    item.minimum_otherAllowance || 0,
    item.minimum_gross,
    item.daysInMonth,
    item.attendance,
    item.PF_basic,
    item.payableBasic,
    item.payableDA,
    item.payableHra,
    item.payableFoodAllow,
    item.payableConveyance,
    item.payableOtherAllowance,
    item.otEarnings,
    item.reimbursement,
    item.incentives,
    item.grossSalary,
    item.esi,
    item.pf,
    item.lwf,
    item.advances,
    item.tdsOther,
    item.totalDeduction,
    item.netWages,
    item.employerEsi,
    item.dateOfPayment || '',
    item.employeeSignature || '',
  ]));

  worksheet.columns = Array.from({ length: 36 }, (_, index) => ({
    width: index === 35 ? 32 : index < 3 ? 22 : index < 6 ? 18 : 16,
  }));
  for (const rowNumber of [1, 2]) {
    const row = worksheet.getRow(rowNumber);
    row.font = { bold: true, color: { argb: 'FFFFFFFF' } };
    row.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1D3764' } };
    row.alignment = { vertical: 'middle', horizontal: 'center', wrapText: true };
  }
  worksheet.getRow(1).height = 28;
  worksheet.getRow(2).height = 42;
  worksheet.views = [{ state: 'frozen', xSplit: 3, ySplit: 2 }];
  worksheet.autoFilter = { from: 'A2', to: 'AJ2' };
  return workbook;
};
