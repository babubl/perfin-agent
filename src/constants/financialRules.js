// ─── Indian Financial Rules & Constants (FY 2025-26) ───

export const newRegimeSlabs = [
  { min: 0, max: 400000, rate: 0 },
  { min: 400000, max: 800000, rate: 0.05 },
  { min: 800000, max: 1200000, rate: 0.10 },
  { min: 1200000, max: 1600000, rate: 0.15 },
  { min: 1600000, max: 2000000, rate: 0.20 },
  { min: 2000000, max: 2400000, rate: 0.25 },
  { min: 2400000, max: Infinity, rate: 0.30 },
];

export const oldRegimeSlabs = [
  { min: 0, max: 250000, rate: 0 },
  { min: 250000, max: 500000, rate: 0.05 },
  { min: 500000, max: 1000000, rate: 0.20 },
  { min: 1000000, max: Infinity, rate: 0.30 },
];

export const benchmarks = {
  inflation: 0.06,
  equityReturn: 0.12,
  debtReturn: 0.07,
  goldReturn: 0.10,
  realEstateReturn: 0.08,
  ppfRate: 0.071,
  epfRate: 0.0815,
};

export const healthWeights = {
  emergencyFund: 0.20,
  debtToIncome: 0.20,
  savingsRate: 0.15,
  diversification: 0.15,
  taxEfficiency: 0.10,
  goalProgress: 0.10,
  insuranceCover: 0.10,
};

export const thresholds = {
  savingsRateGood: 0.30,
  debtToIncomeHealthy: 0.35,
  singleAssetMaxPct: 0.40,
  insuranceMultiple: 10,
  emergencyMonths: 6,
};

export const computeTax = (income, regime = 'new') => {
  const slabs = regime === 'new' ? newRegimeSlabs : oldRegimeSlabs;
  let tax = 0, remaining = income;
  for (const slab of slabs) {
    if (remaining <= 0) break;
    const taxable = Math.min(remaining, slab.max - slab.min);
    tax += taxable * slab.rate;
    remaining -= taxable;
  }
  return Math.round(tax * 1.04); // 4% cess
};
