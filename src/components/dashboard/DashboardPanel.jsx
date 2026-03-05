// ─── Dashboard Panel ───
// Right side of the split layout. Shows mini-cards that fill in
// as the agent learns about the user's finances.
// Empty state when no data, progressively reveals cards.

import React from 'react';
import { useFinanceStore } from '@/store/useFinanceStore';
import NetWorthMini from './NetWorthMini';
import AllocationMini from './AllocationMini';
import HealthMini from './HealthMini';
import DebtMini from './DebtMini';
import GoalsMini from './GoalsMini';
import InsightsMini from './InsightsMini';
import { Bot, MessageSquare } from 'lucide-react';

export default function DashboardPanel() {
  const { hasData, netWorth, allocation, healthScore, debtSummary, goalProjections, insights, profile } = useFinanceStore();

  // Empty state
  if (!hasData) {
    return (
      <div className="h-full flex flex-col items-center justify-center px-6 text-center">
        <div className="w-14 h-14 rounded-2xl bg-ink-700/50 border border-ink-500/30 flex items-center justify-center mb-4">
          <MessageSquare size={22} className="text-slate-600" />
        </div>
        <p className="text-sm font-medium text-slate-500 mb-1">Dashboard</p>
        <p className="text-xs text-slate-600 leading-relaxed max-w-[200px]">
          Your financial dashboard will appear here as Artha learns about your finances.
        </p>
        <div className="mt-6 space-y-2 w-full max-w-[200px]">
          {[1,2,3].map(i => (
            <div key={i} className="h-16 rounded-xl bg-ink-800/30 border border-ink-500/15 animate-pulse" style={{ animationDelay: `${i * 0.2}s` }} />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="h-full overflow-y-auto px-3 py-3 space-y-3">
      {/* Header */}
      <div className="flex items-center justify-between px-1">
        <p className="label-xs">{profile?.name ? `${profile.name}'s Dashboard` : 'Dashboard'}</p>
        <HealthMini score={healthScore.overall} />
      </div>

      {/* Net Worth */}
      <NetWorthMini netWorth={netWorth} salary={profile?.salary} />

      {/* Allocation */}
      {allocation.length > 0 && <AllocationMini allocation={allocation} total={netWorth.totalAssets} />}

      {/* Insights */}
      {insights.length > 0 && <InsightsMini insights={insights} />}

      {/* Debt */}
      {debtSummary.totalOutstanding > 0 && <DebtMini debtSummary={debtSummary} />}

      {/* Goals */}
      {goalProjections.length > 0 && <GoalsMini goals={goalProjections} />}
    </div>
  );
}
