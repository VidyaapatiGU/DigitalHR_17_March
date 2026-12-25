import test from 'node:test';
import assert from 'node:assert/strict';
import { buildMusterRollData } from '../src/utils/musterRoll.js';

test('matches muster details by employee code and totals attendance, weekly offs, and absences', () => {
  const report = buildMusterRollData({
    year: 2026,
    month: 10,
    daysInMonth: 31,
    weeklyOffDays: ['Sunday'],
    attendanceRows: [
      {
        emp_no: 'EMP-002',
        email: 'isha@example.test',
        name: 'Isha Rao',
        present: 25,
        absentDaysSL: '02/10/2026, 05/10/2026',
      },
    ],
    employees: [
      { emp_no: 'EMP-001', gender: 'Male', fatherHusband_name: 'Wrong profile' },
      { emp_no: 'EMP-002', gender: 'Female', fatherHusband_name: 'Rao' },
    ],
  });

  assert.equal(report.rows[0].employee.gender, 'Female');
  assert.equal(report.rows[0].employee.fatherHusband_name, 'Rao');
  assert.equal(report.rows[0].totalPresent, 25);
  assert.equal(report.statusTotals.P, 25);
  assert.equal(report.statusTotals['W/O'], 4);
  assert.equal(report.statusTotals.A, 2);
});

test('does not attach another employee when an attendance row cannot be matched', () => {
  const report = buildMusterRollData({
    year: 2026,
    month: 10,
    daysInMonth: 31,
    attendanceRows: [{ emp_no: 'MISSING', email: 'missing@example.test', name: 'Unknown' }],
    employees: [{ emp_no: 'EMP-001', email: 'known@example.test', gender: 'Male' }],
  });

  assert.equal(report.rows[0].employee, null);
});

test('matches attendance through the employee id when a code or email is unavailable', () => {
  const report = buildMusterRollData({
    year: 2026,
    month: 10,
    daysInMonth: 31,
    attendanceRows: [{ emp_id: 'employee-2', name: 'Isha Rao' }],
    employees: [
      { _id: 'employee-1', gender: 'Male' },
      { _id: 'employee-2', gender: 'Female' },
    ],
  });

  assert.equal(report.rows[0].employee.gender, 'Female');
});

test('uses each employee weekly-off schedule and keeps row totals consistent with daily marks', () => {
  const report = buildMusterRollData({
    year: 2026,
    month: 10,
    daysInMonth: 31,
    weeklyOffDays: ['Sunday'],
    attendanceRows: [
      {
        emp_no: 'EMP-003',
        name: 'Rohan Verma',
        present: 21,
        totalWorkingDays: 22,
        numberOfLOP: 1,
        absentDaysLOP: '02/10/2026',
      },
    ],
    employees: [{ emp_no: 'EMP-003', weeklyOff: ['Saturday', 'Sunday'] }],
  });

  assert.deepEqual(report.rows[0].validationErrors, []);
  assert.equal(report.rows[0].totalPresent, 21);
  assert.equal(report.rows[0].totalWeeklyOff, 9);
  assert.equal(report.rows[0].totalAbsent, 1);
  assert.equal(report.statusTotals.P, 21);
  assert.equal(report.statusTotals['W/O'], 9);
  assert.equal(report.statusTotals.A, 1);
});

test('reports inconsistent attendance instead of exporting fabricated present days', () => {
  const report = buildMusterRollData({
    year: 2026,
    month: 10,
    daysInMonth: 31,
    attendanceRows: [
      {
        emp_no: 'EMP-004',
        name: 'Meera Shah',
        present: 23,
        totalWorkingDays: 27,
        numberOfCL: 1,
        absentDaysCL: '02/10/2026',
      },
    ],
    employees: [{ emp_no: 'EMP-004', weeklyOff: ['Sunday'] }],
  });

  assert.ok(report.rows[0].validationErrors.some((error) => error.includes('present days plus listed leave dates')));
});

test('uses the employee holiday assignment as the weekly off in the muster roll', () => {
  const report = buildMusterRollData({
    year: 2026,
    month: 10,
    daysInMonth: 31,
    weeklyOffDays: ['Sunday'],
    employeeHolidayAssignments: [
      { employeeId: 'employee-5', employeeName: 'Asha Das', holidayDay: 'Saturday' },
    ],
    attendanceRows: [
      {
        emp_no: 'EMP-005',
        name: 'Asha Das',
        present: 25,
        totalWorkingDays: 26,
        absentDaysLOP: '02/10/2026',
        numberOfLOP: 1,
      },
    ],
    employees: [{ _id: 'employee-5', emp_no: 'EMP-005', weeklyOff: ['Sunday'] }],
  });

  assert.deepEqual(report.rows[0].validationErrors, []);
  assert.equal(report.rows[0].totalWeeklyOff, 5);
  assert.equal(report.statusTotals['W/O'], 5);
  assert.equal(report.statusTotals.P, 25);
  assert.equal(report.statusTotals.A, 1);
});
