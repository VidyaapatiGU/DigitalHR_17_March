const normalizeKey = (value) => String(value ?? '').trim();
const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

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
const presentCount = (attendance) => Number(attendance?.present);
const explicitCount = (value) => value != null && String(value).trim() !== '' && Number.isFinite(Number(value));

export const getEmployeeWeeklyOffDays = (
  employee,
  defaultWeeklyOff = ['Sunday'],
  employeeHolidayAssignments = []
) => {
  const id = employeeId(employee);
  const name = normalizeKey(employee?.name).toLowerCase();
  const assignment = employeeHolidayAssignments.find((candidate) =>
    (id && normalizeKey(candidate?.employeeId) === id) ||
    (name && normalizeKey(candidate?.employeeName).toLowerCase() === name)
  );
  const assignedHoliday = normalizeKey(assignment?.holidayDay);
  if (assignedHoliday) return [assignedHoliday];
  if (Array.isArray(employee?.weeklyOff) && employee.weeklyOff.length) return employee.weeklyOff;
  return defaultWeeklyOff;
};

export const getScheduledDaysForEmployee = ({
  employee,
  year,
  month,
  weeklyOffDays = ['Sunday'],
  employeeHolidayAssignments = [],
}) => {
  const weeklyOff = new Set(
    getEmployeeWeeklyOffDays(employee, weeklyOffDays, employeeHolidayAssignments)
      .map((day) => normalizeKey(day).toLowerCase())
  );
  const daysInMonth = new Date(year, month, 0).getDate();
  return Array.from({ length: daysInMonth }, (_, index) => index + 1).filter((day) => {
    const dayName = WEEKDAYS[new Date(Date.UTC(year, month - 1, day)).getUTCDay()].toLowerCase();
    return !weeklyOff.has(dayName);
  });
};

/** Build validated day-level muster entries from monthly attendance and employee records. */
export const buildMusterRollData = ({
  attendanceRows = [],
  employees = [],
  year,
  month,
  daysInMonth,
  weeklyOffDays = ['Sunday'],
  employeeHolidayAssignments = [],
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
    const leaveCategories = [
      ['CL', attendance.absentDaysCL, attendance.numberOfCL],
      ['SL', attendance.absentDaysSL, attendance.numberOfSL],
      ['PL', attendance.absentDaysPL, attendance.numberOfPL],
      ['LOP', attendance.absentDaysLOP, attendance.numberOfLOP],
    ].map(([label, rawDates, rawCount]) => ({
      label,
      dates: leaveDaysForPeriod(rawDates, year, month, daysInMonth),
      count: rawCount,
    }));
    const leaveDateOwners = new Map();
    const absentDays = new Set();
    const validationErrors = [];
    const employeeWeeklyOff = new Set(
      getEmployeeWeeklyOffDays(employee, Array.from(defaultWeeklyOff), employeeHolidayAssignments)
        .map((day) => normalizeKey(day).toLowerCase())
    );
    const offDays = new Set();

    for (let day = 1; day <= daysInMonth; day += 1) {
      const dayName = WEEKDAYS[new Date(Date.UTC(year, month - 1, day)).getUTCDay()].toLowerCase();
      if (employeeWeeklyOff.has(dayName)) offDays.add(day);
    }

    for (const category of leaveCategories) {
      if (explicitCount(category.count) && Number(category.count) !== category.dates.size) {
        validationErrors.push(`${category.label} count does not match its listed dates`);
      }
      for (const day of category.dates) {
        if (leaveDateOwners.has(day)) {
          validationErrors.push(`day ${day} is listed under more than one leave type`);
        } else {
          leaveDateOwners.set(day, category.label);
        }
        if (offDays.has(day)) validationErrors.push(`day ${day} is listed as leave on a weekly off`);
        absentDays.add(day);
      }
    }

    const expectedWorkingDays = daysInMonth - offDays.size;
    const hasStoredWorkingDays =
      attendance.totalWorkingDays != null && String(attendance.totalWorkingDays).trim() !== '';
    const storedWorkingDays = Number(attendance.totalWorkingDays);
    const workingDays = hasStoredWorkingDays && Number.isFinite(storedWorkingDays) && storedWorkingDays >= 0
      ? storedWorkingDays
      : expectedWorkingDays;
    const present = presentCount(attendance);
    if (!Number.isFinite(present) || present < 0 || present > workingDays) {
      validationErrors.push('present days must be between zero and total working days');
    }
    if (workingDays !== expectedWorkingDays) {
      validationErrors.push(`total working days (${workingDays}) do not match the employee weekly-off schedule (${expectedWorkingDays})`);
    }
    if (Number.isFinite(present) && present + absentDays.size !== workingDays) {
      validationErrors.push(`present days plus listed leave dates (${present + absentDays.size}) do not equal total working days (${workingDays})`);
    }

    const dailyAttendance = Array.from({ length: daysInMonth }, (_, index) => {
      const day = index + 1;
      const status = offDays.has(day) ? 'W/O' : absentDays.has(day) ? 'A' : 'P';
      dailyCounts[index][status] += 1;
      return status;
    });

    return {
      attendance,
      employee,
      dailyAttendance,
      totalPresent: Number.isFinite(present) ? present : 0,
      totalAbsent: absentDays.size,
      totalWeeklyOff: offDays.size,
      validationErrors,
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
