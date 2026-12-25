const normalizeKey = (value) => String(value || '').trim();

const leaveDaysForPeriod = (value, year, month, maxDays) => {
  const tokens = Array.isArray(value)
    ? value
    : String(value || '').split(/[\s,;|]+/).filter(Boolean);
  const days = new Set();

  for (const token of tokens) {
    const text = String(token).trim();
    let day = Number.NaN;
    const dmy = text.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
    const iso = text.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);

    if (dmy && Number(dmy[2]) === month && Number(dmy[3]) === year) day = Number(dmy[1]);
    else if (iso && Number(iso[1]) === year && Number(iso[2]) === month) day = Number(iso[3]);
    else if (/^\d{1,2}$/.test(text)) day = Number(text);

    if (Number.isInteger(day) && day >= 1 && day <= maxDays) days.add(day);
  }

  return days;
};

const employeeLookup = (employees, field, normalize = normalizeKey) =>
  new Map(
    employees
      .filter((employee) => employee?.[field] != null && normalize(employee[field]))
      .map((employee) => [normalize(employee[field]), employee])
  );

const employeeId = (employee) => normalizeKey(employee?._id || employee?.user_id);

/** Build day-level muster entries from saved monthly attendance and employee records. */
export const buildMusterRollData = ({
  attendanceRows = [],
  employees = [],
  year,
  month,
  daysInMonth,
  weeklyOffDays = ['Sunday'],
}) => {
  const byEmployeeCode = employeeLookup(employees, 'emp_no');
  const byEmail = employeeLookup(employees, 'email', (email) => normalizeKey(email).toLowerCase());
  const byId = new Map(employees.filter(employeeId).map((employee) => [employeeId(employee), employee]));
  const defaultWeeklyOff = new Set(weeklyOffDays.map((day) => normalizeKey(day).toLowerCase()));
  const dailyCounts = Array.from({ length: daysInMonth }, () => ({ P: 0, 'W/O': 0, A: 0 }));

  const rows = attendanceRows.filter(Boolean).map((attendance) => {
    const employee =
      byId.get(normalizeKey(attendance.emp_id || attendance.employee_id)) ||
      byEmployeeCode.get(normalizeKey(attendance.emp_no)) ||
      byEmail.get(normalizeKey(attendance.email).toLowerCase()) ||
      null;
    const absentDays = new Set([
      ...leaveDaysForPeriod(attendance.absentDaysCL, year, month, daysInMonth),
      ...leaveDaysForPeriod(attendance.absentDaysSL, year, month, daysInMonth),
      ...leaveDaysForPeriod(attendance.absentDaysPL, year, month, daysInMonth),
      ...leaveDaysForPeriod(attendance.absentDaysLOP, year, month, daysInMonth),
    ]);
    const employeeWeeklyOff = Array.isArray(employee?.weeklyOff) && employee.weeklyOff.length
      ? new Set(employee.weeklyOff.map((day) => normalizeKey(day).toLowerCase()))
      : defaultWeeklyOff;
    const dailyAttendance = Array.from({ length: daysInMonth }, (_, index) => {
      const day = index + 1;
      const dayName = new Date(Date.UTC(year, month - 1, day)).toLocaleString('en-US', {
        weekday: 'long',
        timeZone: 'UTC',
      }).toLowerCase();
      const status = employeeWeeklyOff.has(dayName) ? 'W/O' : absentDays.has(day) ? 'A' : 'P';
      dailyCounts[index][status] += 1;
      return status;
    });

    return {
      attendance,
      employee,
      dailyAttendance,
      totalPresent: Math.max(0, Number(attendance.present) || 0),
    };
  });

  const statusTotals = dailyCounts.reduce(
    (totals, day) => ({
      P: totals.P + day.P,
      'W/O': totals['W/O'] + day['W/O'],
      A: totals.A + day.A,
    }),
    { P: 0, 'W/O': 0, A: 0 }
  );

  return { rows, dailyCounts, statusTotals };
};
