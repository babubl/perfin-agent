// ─── Net Worth Mini ───
import React from 'react';
import { formatINR } from '@/utils/formatters';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';

export default function NetWorthMini({ netWorth, salary }) {
  const { totalAssets, totalLiabilities, netWorth: nw } = netWorth;

  return (
    <div className="glass p-3">
      <p className="label-xs mb-1">Net Worth</p>
      <p className="metric-val text-xl text-mint">{formatINR(nw, true)}</p>

      <div className="flex items-center gap-4 mt-2">
        <div>
          <p className="text-[9px] text-slate-500">Assets</p>
          <p className="metric-val text-xs text-slate-300">{formatINR(totalAssets, true)}</p>
        </div>
        {totalLiabilities > 0 ? (
          <div>
            <p className="text-[9px] text-slate-500">Liabilities</p>
            <p className="metric-val text-xs text-coral">{formatINR(totalLiabilities, true)}</p>
          </div>
        ) : (
          <div className="flex items-center gap-1 px-2 py-0.5 rounded bg-mint/8 border border-mint/15">
            <span className="text-[9px] text-mint font-medium">Debt-free</span>
          </div>
        )}
        {salary > 0 && (
          <div className="ml-auto">
            <p className="text-[9px] text-slate-500">Salary</p>
            <p className="metric-val text-xs text-slate-300">{formatINR(salary, true)}/mo</p>
          </div>
        )}
      </div>
    </div>
  );
}
