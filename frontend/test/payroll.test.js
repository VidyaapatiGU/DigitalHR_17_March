import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculatePayroll,
  calculatePayableDays,
  calculatePfContributionWage,
  calculateStatutoryWageBase,
  isEsiCovered,
  prorateAmount,
} from '../src/utils/payroll.js';

test('prorates salary components without exceeding the pay period', () => {
  assert.equal(prorateAmount(30000, 30, 15), 15000);
  assert.equal(prorateAmount(30000, 30, 40), 30000);
  assert.equal(prorateAmount(30000, 0, 15), 0);
});

test('uses the attendance LOP count as the authoritative payable-day total', () => {
  assert.equal(
    calculatePayableDays({
      periodDays: 27,
      present: 25,
      numberOfSL: 1,
      numberOfLOP: 1,
      leaveBalances: { sl: { balance: '0' } },
    }),
    26
  );
});

test('does not let a stale leave balance override explicit LOP days', () => {
  assert.equal(
    calculatePayableDays({
      periodDays: 27,
      present: 24,
      numberOfCL: 2,
      numberOfLOP: 1,
      leaveBalances: { cl: { balance: '-1' } },
    }),
    25
  );
});

test('zero attendance with no paid leave does not receive a full month of pay', () => {
  assert.equal(
    calculatePayableDays({ periodDays: 27, present: 0, numberOfLOP: 0 }),
    0
  );
});

test('uses present days plus paid leave that is available in the employee balance', () => {
  assert.equal(
    calculatePayableDays({
      periodDays: 27,
      present: 24,
      numberOfCL: 2,
      numberOfLOP: 1,
      leaveBalances: { cl: { balance: '-1' } },
    }),
    25
  );
});

test('falls back to working days minus LOP when attendance is not provided', () => {
  assert.equal(calculatePayableDays({ periodDays: 30, numberOfLOP: 3 }), 27);
});

test('adds allowances above half of remuneration back into the wage base', () => {
  const wages = calculateStatutoryWageBase({ basic: 5000, hra: 15000 });
  assert.equal(wages, 10000);
});

test('includes overtime in the 50 percent wage-base calculation', () => {
  const wages = calculateStatutoryWageBase({ basic: 4000, hra: 16000, otEarnings: 2000 });
  assert.equal(wages, 11000);
});

test('caps PF wages at the current ceiling and calculates the employee share', () => {
  const payroll = calculatePayroll({
    components: { basic: 30000 },
    periodDays: 30,
    payableDays: 30,
  });

  assert.equal(payroll.statutoryWageBase, 30000);
  assert.equal(payroll.pfBasic, 25000);
  assert.equal(payroll.pf, 3000);
});

test('uses the historical PF ceiling before September 2026', () => {
  const payroll = calculatePayroll({
    components: { basic: 30000 },
    periodDays: 30,
    payableDays: 30,
    monthYear: '2026-08-01',
  });

  assert.equal(payroll.pfBasic, 15000);
  assert.equal(payroll.pf, 1800);
});

test('splits September 2026 PF wages across the 15k and 25k ceiling periods', () => {
  assert.equal(calculatePfContributionWage(20000, '2026-09-01'), 17333);
  assert.equal(calculatePfContributionWage(30000, '2026-09-01'), 19667);
});

test('uses the revised PF ceiling from October 2026', () => {
  assert.equal(calculatePfContributionWage(30000, '2026-10-01'), 25000);
});

test('does not calculate PF or ESIC when the client has disabled the schemes', () => {
  const payroll = calculatePayroll({
    components: { basic: 12000 },
    periodDays: 30,
    payableDays: 30,
    pfEligible: false,
    esiEligible: false,
  });

  assert.equal(payroll.pfBasic, 0);
  assert.equal(payroll.pf, 0);
  assert.equal(payroll.esi, 0);
  assert.equal(payroll.employerEsi, 0);
});

test('applies employee and employer ESIC rates at the wage ceiling', () => {
  const payroll = calculatePayroll({
    components: { basic: 21000 },
    periodDays: 30,
    payableDays: 30,
    esiEligible: true,
  });

  assert.equal(payroll.esiWages, 21000);
  assert.equal(payroll.esi, 158);
  assert.equal(payroll.employerEsi, 683);
});

test('continues ESIC for an enrolled employee whose wages cross the ceiling', () => {
  const payroll = calculatePayroll({
    components: { basic: 22000 },
    periodDays: 30,
    payableDays: 30,
    esiEligible: true,
  });

  assert.equal(payroll.esi, 165);
  assert.equal(payroll.employerEsi, 715);
});

test('exempts the employee share at ₹176 average daily wages but keeps employer ESIC', () => {
  const payroll = calculatePayroll({
    components: { basic: 4576 },
    periodDays: 30,
    payableDays: 10,
    esiEligible: true,
  });

  assert.equal(payroll.averageDailyWage, 176);
  assert.equal(payroll.esiEmployeeContributionExempt, true);
  assert.equal(payroll.esi, 0);
  assert.equal(payroll.employerEsi, 50);
});

test('deducts employee ESIC once average daily wages exceed ₹176', () => {
  const payroll = calculatePayroll({
    components: { basic: 4577 },
    periodDays: 30,
    payableDays: 30,
    esiEligible: true,
  });

  assert.ok(payroll.averageDailyWage > 176);
  assert.equal(payroll.esiEmployeeContributionExempt, false);
  assert.equal(payroll.esi, 34);
});

test('recognizes existing ESIC enrollment from an IP number when the flag is absent', () => {
  assert.equal(isEsiCovered({ ip_number: '1234567890' }, { esic_enable: true }), true);
  assert.equal(isEsiCovered({ esic_no: '9876543210' }, { esic_enable: true }), true);
  assert.equal(isEsiCovered({ ip_number: '1234567890' }, { esic_enable: false }), false);
});

test('keeps incentives and reimbursements in gross pay but outside statutory wages', () => {
  const payroll = calculatePayroll({
    components: { basic: 10000 },
    periodDays: 30,
    payableDays: 30,
    incentives: 2000,
    reimbursement: 500,
  });

  assert.equal(payroll.statutoryWageBase, 10000);
  assert.equal(payroll.grossSalary, 12500);
});

test('includes other allowances and overtime in gross pay and deducts advances and other deductions', () => {
  const payroll = calculatePayroll({
    components: { basic: 10000, otherAllowance: 1000 },
    periodDays: 30,
    payableDays: 30,
    pfEligible: false,
    esiEligible: false,
    otEarnings: 1000,
    incentives: 500,
    reimbursement: 250,
    advances: 300,
    tdsOther: 200,
  });

  assert.equal(payroll.grossSalary, 12750);
  assert.equal(payroll.totalDeduction, 500);
  assert.equal(payroll.netWages, 12250);
});
