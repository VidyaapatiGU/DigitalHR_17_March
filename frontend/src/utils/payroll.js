export const toNumber = (value, fallback = 0) => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
};
export const roundCurrency = (value) => Math.round(toNumber(value));

export const clamp = (value, minimum, maximum) =>
  Math.min(Math.max(toNumber(value), minimum), maximum);

export const prorateAmount = (amount, periodDays, payableDays) => {
  const days = Math.max(0, toNumber(periodDays));
  if (days === 0) return 0;

  const daysPayable = clamp(payableDays, 0, days);
  return roundCurrency((toNumber(amount) / days) * daysPayable);
};

export const calculatePayableDays = ({
  periodDays,
  present,
  numberOfLOP = 0,
  numberOfCL = 0,
  numberOfSL = 0,
  numberOfPL = 0,
  leaveBalances = {},
}) => {
  const days = Math.max(0, toNumber(periodDays));
  if (days === 0) return 0;

  const presentInput = present;
  const hasPresentValue =
    presentInput != null &&
    String(presentInput).trim() !== '' &&
    Number.isFinite(Number(presentInput));
  const lopDays = clamp(numberOfLOP, 0, days);
  const paidLeaveDays = [
    ['cl', numberOfCL],
    ['sl', numberOfSL],
    ['pl', numberOfPL],
  ].reduce((total, [type, rawTaken]) => {
    const taken = Math.max(0, toNumber(rawTaken));
    const balance = toNumber(leaveBalances?.[type]?.balance);
    const eligible = Math.max(0, Math.min(taken, taken + balance));
    return {
      taken: total.taken + taken,
      eligible: total.eligible + eligible,
    };
  }, { taken: 0, eligible: 0 });
  const unpaidPaidLeaveDays = Math.max(0, paidLeaveDays.taken - paidLeaveDays.eligible);

  if (hasPresentValue) {
    const presentDays = clamp(presentInput, 0, days);
    const absentDays = Math.max(0, days - presentDays);
    const payableLeaveDays = Math.min(paidLeaveDays.eligible, absentDays);
    return Math.min(days, presentDays + payableLeaveDays);
  }

  // When the workbook omits `present`, the period total is the only reliable
  // attendance value. LOP and paid leave beyond the employee's available
  // balance are unpaid days within that total.
  return Math.max(0, days - lopDays - unpaidPaidLeaveDays);
};

export const PF_WAGE_CEILING = 25000;
export const PREVIOUS_PF_WAGE_CEILING = 15000;
export const PF_WAGE_CEILING_EFFECTIVE_MONTH = '2026-09';
export const ESI_WAGE_CEILING = 21000;
export const ESI_EMPLOYEE_EXEMPTION_DAILY_WAGE = 176;
const MONTHLY_WAGE_DIVISOR = 26;

const isEnabledFlag = (value) => {
  if (value === true || value === 1) return true;
  if (typeof value === 'string') {
    return ['true', 'yes', 'y', '1'].includes(value.trim().toLowerCase());
  }
  return false;
};

/**
 * A saved ESIC IP number also confirms that the employee is enrolled, including
 * records created before the separate `esi` flag was added to the employee form.
 */
export const isEsiCovered = (employee = {}, client = {}) => {
  if (client?.esic_enable === false) return false;
  const hasInsuranceNumber = Boolean(
    String(employee?.ip_number || employee?.esic_no || '').trim()
  );
  return isEnabledFlag(employee?.esi) || hasInsuranceNumber;
};

const normalizeMonthKey = (monthYear) => {
  if (!monthYear) return '';
  const match = String(monthYear).match(/^(\d{4})[-/](\d{1,2})/);
  if (match) return `${match[1]}-${String(match[2]).padStart(2, '0')}`;

  const parsedDate = new Date(monthYear);
  if (Number.isNaN(parsedDate.getTime())) return '';
  return `${parsedDate.getFullYear()}-${String(parsedDate.getMonth() + 1).padStart(2, '0')}`;
};

/**
 * Calculates PF contribution wages for a wage month. September 2026 is split
 * across the 16 days at the old ceiling and 14 days at the revised ceiling.
 * The source monthly wage is prorated evenly because daily payroll detail is
 * not stored in the attendance record.
 */
export const calculatePfContributionWage = (wageBase, monthYear) => {
  const wages = Math.max(0, toNumber(wageBase));
  const monthKey = normalizeMonthKey(monthYear);
  if (!monthKey || monthKey > PF_WAGE_CEILING_EFFECTIVE_MONTH) {
    return Math.min(wages, PF_WAGE_CEILING);
  }
  if (monthKey < PF_WAGE_CEILING_EFFECTIVE_MONTH) {
    return Math.min(wages, PREVIOUS_PF_WAGE_CEILING);
  }

  const firstPeriodWages = wages * (16 / 30);
  const secondPeriodWages = wages * (14 / 30);
  return roundCurrency(
    Math.min(firstPeriodWages, PREVIOUS_PF_WAGE_CEILING * (16 / 30)) +
      Math.min(secondPeriodWages, PF_WAGE_CEILING * (14 / 30))
  );
};

/**
 * Wage base under the 50% allowance rule. OT is included in remuneration;
 * performance incentives and reimbursements are kept outside this base.
 */
export const calculateStatutoryWageBase = ({
  basic = 0,
  da = 0,
  hra = 0,
  conveyance = 0,
  foodAllow = 0,
  otherAllowance = 0,
  otEarnings = 0,
}) => {
  const fixedWages = toNumber(basic) + toNumber(da);
  const allowances =
    toNumber(hra) +
    toNumber(conveyance) +
    toNumber(foodAllow) +
    toNumber(otherAllowance) +
    toNumber(otEarnings);
  const remuneration = fixedWages + allowances;
  return roundCurrency(fixedWages + Math.max(0, allowances - remuneration * 0.5));
};

/**
 * Calculates the common payroll components used by wage slips and exports.
 * Policy values and date-specific wage ceilings are kept here so every view
 * applies the same arithmetic and rounding rules.
 */
export const calculatePayroll = ({
  components = {},
  periodDays,
  payableDays,
  pfEligible = true,
  esiEligible = false,
  lwfEligible = false,
  lwfAmount = 10,
  tdsOther = 0,
  advances = 0,
  otEarnings = 0,
  reimbursement = 0,
  incentives = 0,
  monthYear,
}) => {
  const basic = toNumber(components.basic);
  const da = toNumber(components.da);
  const hra = toNumber(components.hra);
  const conveyance = toNumber(components.conveyance);
  const foodAllow = toNumber(components.foodAllow);

  const payableBasic = prorateAmount(basic, periodDays, payableDays);
  const payableDA = prorateAmount(da, periodDays, payableDays);
  const payableHra = prorateAmount(hra, periodDays, payableDays);
  const payableConveyance = prorateAmount(conveyance, periodDays, payableDays);
  const payableFoodAllow = prorateAmount(foodAllow, periodDays, payableDays);
  const payableOtherAllowance = prorateAmount(
    components.otherAllowance,
    periodDays,
    payableDays
  );

  const statutoryWageBase = calculateStatutoryWageBase({
    basic: payableBasic,
    da: payableDA,
    hra: payableHra,
    conveyance: payableConveyance,
    foodAllow: payableFoodAllow,
    otherAllowance: payableOtherAllowance,
    otEarnings,
  });
  // For monthly-rated employees, ESIC's low-wage exemption uses the full
  // monthly rate divided by 26, even when this month's pay is prorated.
  const monthlyStatutoryWageBase = calculateStatutoryWageBase({
    basic,
    da,
    hra,
    conveyance,
    foodAllow,
    otherAllowance: components.otherAllowance,
    otEarnings,
  });
  const averageDailyWage = monthlyStatutoryWageBase / MONTHLY_WAGE_DIVISOR;
  const esiEmployeeContributionExempt =
    averageDailyWage <= ESI_EMPLOYEE_EXEMPTION_DAILY_WAGE;
  const pfBasic = pfEligible ? calculatePfContributionWage(statutoryWageBase, monthYear) : 0;
  const pf = roundCurrency(pfBasic * 0.12);
  const grossSalary = roundCurrency(
    payableBasic +
      payableDA +
      payableHra +
      payableConveyance +
      payableFoodAllow +
      payableOtherAllowance +
      toNumber(otEarnings) +
      toNumber(incentives) +
      toNumber(reimbursement)
  );
  const esiWages = statutoryWageBase;
  // An enrolled employee remains covered through the contribution period if
  // wages cross the ceiling during it. Enrollment status is stored on the
  // employee record; don't silently stop contributions mid-period here.
  const esiCovered = Boolean(esiEligible);
  const esi = esiCovered && !esiEmployeeContributionExempt
    ? roundCurrency(esiWages * 0.0075)
    : 0;
  const employerEsi =
    esiCovered ? roundCurrency(esiWages * 0.0325) : 0;
  const payableDaysNumber = clamp(payableDays, 0, Math.max(0, toNumber(periodDays)));
  const lwf = lwfEligible && payableDaysNumber > 0 ? toNumber(lwfAmount) : 0;
  const totalDeduction = roundCurrency(
    esi + pf + lwf + toNumber(tdsOther) + toNumber(advances)
  );

  return {
    minimumBasic: basic,
    minimumHra: hra,
    minimumDA: da,
    minimumConveyance: conveyance,
    minimumFoodAllow: foodAllow,
    payableDays: payableDaysNumber,
    payableBasic,
    payableDA,
    payableHra,
    payableConveyance,
    payableFoodAllow,
    payableOtherAllowance,
    incentives: toNumber(incentives),
    statutoryWageBase,
    esiWages,
    averageDailyWage,
    esiEmployeeContributionExempt: esiCovered && esiEmployeeContributionExempt,
    pfBasic,
    pf,
    esi,
    employerEsi,
    lwf,
    otEarnings: toNumber(otEarnings),
    reimbursement: toNumber(reimbursement),
    tdsOther: toNumber(tdsOther),
    advances: toNumber(advances),
    grossSalary,
    totalDeduction,
    netWages: grossSalary - totalDeduction,
  };
};
