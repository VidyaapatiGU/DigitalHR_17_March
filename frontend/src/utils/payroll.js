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

export const PF_WAGE_CEILING = 25000;
export const ESI_WAGE_CEILING = 21000;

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
 * Policy values (PF ceiling, ESI threshold/rate and LWF amount) are kept here
 * so every view applies the same arithmetic and rounding rules.
 */
export const calculatePayroll = ({
  components = {},
  periodDays,
  payableDays,
  esiEligible = false,
  lwfEligible = false,
  lwfAmount = 10,
  tdsOther = 0,
  advances = 0,
  otEarnings = 0,
  reimbursement = 0,
  incentives = 0,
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
  const pfBasic = Math.min(PF_WAGE_CEILING, Math.max(0, statutoryWageBase));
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
  const esi =
    esiEligible && esiWages <= ESI_WAGE_CEILING ? roundCurrency(esiWages * 0.0075) : 0;
  const employerEsi =
    esiEligible && esiWages <= ESI_WAGE_CEILING ? roundCurrency(esiWages * 0.0325) : 0;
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
