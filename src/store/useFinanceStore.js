// ─── useFinanceStore ───
// Memoized computed values. Components consume this, never run calculations directly.

import { useMemo } from 'react';
import { useFinance } from './FinanceContext';
import {
  calcNetWorth,
  calcAssetAllocation,
  calcIncome,
  calcBudget,
  calcDebtSummary,
  calcEmergencyFund,
  calcHealthScore,
  calcAllGoals,
  generateInsights,
} from '@/services/calculations';

export function useFinanceStore() {
  const data = useFinance();
  const { assets, liabilities, profile, budget, goals } = data;

  const netWorth = useMemo(() => calcNetWorth(assets, liabilities), [assets, liabilities]);

  const allocation = useMemo(() => calcAssetAllocation(assets), [assets]);

  const income = useMemo(() => calcIncome(profile, budget), [profile, budget]);

  const budgetCalc = useMemo(() => calcBudget(budget, profile?.salary), [budget, profile?.salary]);

  const debtSummary = useMemo(() => calcDebtSummary(liabilities, profile?.salary), [liabilities, profile?.salary]);

  const emergencyFund = useMemo(() => {
    const expenses = budgetCalc.expenses || (profile?.salary || 0) * 0.6;
    return calcEmergencyFund(assets, expenses);
  }, [assets, budgetCalc.expenses, profile?.salary]);

  const goalProjections = useMemo(() => calcAllGoals(goals), [goals]);

  const healthScore = useMemo(() => calcHealthScore(data), [data]);

  const insights = useMemo(() => generateInsights(data), [data]);

  return {
    // Raw
    profile, assets, liabilities, goals, budget,
    hasData: data._hasData,
    // Computed
    netWorth, allocation, income, budgetCalc, debtSummary,
    emergencyFund, goalProjections, healthScore, insights,
    // Full data ref (for agent context)
    fullData: data,
  };
}
