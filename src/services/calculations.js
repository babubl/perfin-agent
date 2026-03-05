// ─── Financial Calculations Engine ───
// Pure functions. Works with the flexible data schema from the agent parser.

import { assetTypes } from '@/config/theme';
import { healthWeights, thresholds, computeTax } from '@/constants/financialRules';

// ════════════════════════════
// NET WORTH
// ════════════════════════════

export const calcNetWorth = (assets, liabilities) => {
  const totalAssets = (assets || []).reduce((s, a) => s + (a.value || 0), 0);
  const totalLiabilities = (liabilities || []).reduce((s, l) => s + (l.outstanding || 0), 0);
  return { totalAssets, totalLiabilities, netWorth: totalAssets - totalLiabilities };
};

// ════════════════════════════
// ASSET ALLOCATION
// ════════════════════════════

export const calcAssetAllocation = (assets) => {
  const total = (assets || []).reduce((s, a) => s + (a.value || 0), 0);
  if (total === 0) return [];

  const grouped = {};
  (assets || []).forEach((a) => {
    const type = a.type || 'other';
    grouped[type] = (grouped[type] || 0) + (a.value || 0);
  });

  return Object.entries(grouped)
    .map(([type, value]) => ({
      type,
      label: assetTypes[type]?.label || type,
      value,
      pct: value / total,
      color: assetTypes[type]?.color || '#94A3B8',
    }))
    .sort((a, b) => b.value - a.value);
};

// ════════════════════════════
// INCOME & BUDGET
// ════════════════════════════

export const calcIncome = (profile, budget) => {
  const salary = profile?.salary || 0;
  const otherMonthly = (budget?.otherIncome || 0);
  const monthly = salary + otherMonthly;
  const annual = monthly * 12 + (budget?.annualBonus || 0);
  return { salary, monthly, annual };
};

export const calcBudget = (budget, salary) => {
  const expenses = (budget?.expenses || []).reduce((s, e) => s + (e.amount || 0), 0);
  const monthlyIncome = salary || 0;
  const surplus = monthlyIncome - expenses;
  const savingsRate = monthlyIncome > 0 ? surplus / monthlyIncome : 0;
  return { expenses, monthlyIncome, surplus, savingsRate };
};

// ════════════════════════════
// DEBT
// ════════════════════════════

export const calcDebtSummary = (liabilities, monthlyIncome) => {
  const totalOutstanding = (liabilities || []).reduce((s, l) => s + (l.outstanding || 0), 0);
  const totalEMI = (liabilities || []).reduce((s, l) => s + (l.emi || 0), 0);
  const debtToIncome = monthlyIncome > 0 ? totalEMI / monthlyIncome : 0;
  return { totalOutstanding, totalEMI, debtToIncome };
};

// ════════════════════════════
// EMERGENCY FUND
// ════════════════════════════

export const calcEmergencyFund = (assets, monthlyExpenses) => {
  const liquid = (assets || [])
    .filter((a) => ['cash', 'fd'].includes(a.type))
    .reduce((s, a) => s + (a.value || 0), 0);
  const target = (monthlyExpenses || 0) * thresholds.emergencyMonths;
  const monthsCovered = monthlyExpenses > 0 ? liquid / monthlyExpenses : 0;
  const gap = Math.max(0, target - liquid);
  return { liquid, target, monthsCovered, gap };
};

// ════════════════════════════
// GOALS
// ════════════════════════════

export const calcGoalProjection = (goal) => {
  const now = new Date();
  const targetDate = new Date(goal.targetYear || 2035, 3, 1);
  const monthsRemaining = Math.max(0, (targetDate - now) / (1000 * 60 * 60 * 24 * 30.44));
  const monthlyReturn = (goal.expectedReturn || 0.10) / 12;

  const corpusFV = (goal.currentAmount || 0) * Math.pow(1 + monthlyReturn, monthsRemaining);
  let sipFV = 0;
  if (monthlyReturn > 0 && (goal.monthlySIP || 0) > 0) {
    sipFV = goal.monthlySIP * ((Math.pow(1 + monthlyReturn, monthsRemaining) - 1) / monthlyReturn) * (1 + monthlyReturn);
  }

  const projected = corpusFV + sipFV;
  const shortfall = Math.max(0, (goal.targetAmount || 0) - projected);
  const onTrack = projected >= (goal.targetAmount || 0);
  const progressPct = (goal.targetAmount || 0) > 0 ? Math.min(1, (goal.currentAmount || 0) / goal.targetAmount) : 0;

  return { projected: Math.round(projected), shortfall: Math.round(shortfall), onTrack, progressPct, monthsRemaining: Math.round(monthsRemaining) };
};

export const calcAllGoals = (goals) => {
  return (goals || []).map((g) => ({ ...g, projection: calcGoalProjection(g) }));
};

// ════════════════════════════
// HEALTH SCORE (0-100)
// ════════════════════════════

export const calcHealthScore = (data) => {
  const { assets, liabilities, profile, budget, goals } = data || {};
  const salary = profile?.salary || 0;
  let score = 0;

  // 1. Emergency Fund (20%)
  const budgetExpenses = (budget?.expenses || []).reduce((s, e) => s + (e.amount || 0), 0);
  const monthlyExpenses = budgetExpenses || salary * 0.6; // estimate if no budget
  const ef = calcEmergencyFund(assets, monthlyExpenses);
  const efScore = Math.min(1, ef.monthsCovered / thresholds.emergencyMonths);
  score += efScore * healthWeights.emergencyFund * 100;

  // 2. Debt-to-Income (20%)
  const debt = calcDebtSummary(liabilities, salary);
  let dtiScore = 1;
  if (debt.debtToIncome > 0.5) dtiScore = 0.2;
  else if (debt.debtToIncome > 0.35) dtiScore = 0.5;
  else if (debt.debtToIncome > 0.2) dtiScore = 0.8;
  score += dtiScore * healthWeights.debtToIncome * 100;

  // 3. Savings Rate (15%)
  const budgetCalc = calcBudget(budget, salary);
  let srScore = 0;
  if (budgetCalc.savingsRate >= 0.5) srScore = 1;
  else if (budgetCalc.savingsRate >= 0.3) srScore = 0.8;
  else if (budgetCalc.savingsRate >= 0.15) srScore = 0.5;
  else srScore = 0.2;
  // If no budget data, give neutral score
  if (!budget?.expenses?.length) srScore = 0.5;
  score += srScore * healthWeights.savingsRate * 100;

  // 4. Diversification (15%)
  const allocation = calcAssetAllocation(assets);
  const maxPct = allocation.length > 0 ? allocation[0].pct : 0;
  let divScore = 1;
  if (maxPct > 0.7) divScore = 0.2;
  else if (maxPct > 0.5) divScore = 0.4;
  else if (maxPct > thresholds.singleAssetMaxPct) divScore = 0.6;
  score += divScore * healthWeights.diversification * 100;

  // 5. Tax Efficiency (10%) — give neutral if no detailed data
  score += 0.5 * healthWeights.taxEfficiency * 100;

  // 6. Goal Progress (10%)
  const goalProjections = calcAllGoals(goals);
  const onTrack = goalProjections.filter((g) => g.projection.onTrack).length;
  const goalScore = (goals || []).length > 0 ? onTrack / goals.length : 0.5;
  score += goalScore * healthWeights.goalProgress * 100;

  // 7. Insurance (10%) — give low if no data (assume missing)
  const hasInsurance = data?.insurance?.term?.cover > 0;
  score += (hasInsurance ? 0.8 : 0.2) * healthWeights.insuranceCover * 100;

  return {
    overall: Math.round(score),
    breakdown: {
      emergencyFund: Math.round(efScore * 100),
      debtManagement: Math.round(dtiScore * 100),
      savingsRate: Math.round(srScore * 100),
      diversification: Math.round(divScore * 100),
      goalProgress: Math.round(goalScore * 100),
    },
  };
};

// ════════════════════════════
// INSIGHTS (rule-based, no AI)
// ════════════════════════════

export const generateInsights = (data) => {
  const insights = [];
  const { assets, liabilities, profile } = data || {};
  const salary = profile?.salary || 0;
  const allocation = calcAssetAllocation(assets);
  const nw = calcNetWorth(assets, liabilities);

  // Concentration
  if (allocation.length > 0 && allocation[0].pct > 0.5) {
    insights.push({
      type: allocation[0].pct > 0.7 ? 'danger' : 'warn',
      title: `${allocation[0].label} is ${Math.round(allocation[0].pct * 100)}% of portfolio`,
      detail: 'High concentration risk. Diversify gradually.',
    });
  }

  // Emergency fund
  if (salary > 0) {
    const ef = calcEmergencyFund(assets, salary * 0.6);
    if (ef.monthsCovered < 3) {
      insights.push({ type: 'danger', title: `Emergency fund: ${ef.monthsCovered.toFixed(1)} months`, detail: 'Target is 6 months of expenses in liquid assets.' });
    } else if (ef.monthsCovered < 6) {
      insights.push({ type: 'warn', title: `Emergency fund: ${ef.monthsCovered.toFixed(1)} months`, detail: 'Good start, target 6 months.' });
    }
  }

  // Debt-free positive
  if (!(liabilities?.length > 0)) {
    insights.push({ type: 'success', title: 'Debt-free', detail: 'No loans — strong foundation.' });
  }

  // No insurance
  if (!data?.insurance?.term?.cover) {
    insights.push({ type: 'warn', title: 'No term insurance data', detail: `Need ~${salary > 0 ? Math.round(salary * 12 * 10 / 1e7) : '?'}Cr cover (10x annual income).` });
  }

  return insights;
};
