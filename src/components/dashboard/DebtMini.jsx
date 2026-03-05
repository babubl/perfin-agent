// ─── Debt Mini ───
import React from 'react';
import { formatINR, formatPct } from '@/utils/formatters';
import { ProgressBar } from '@/components/shared/MiniChart';

export default function DebtMini({ debtSummary }) {
  const { totalOutstanding, totalEMI, debtToIncome } = debtSummary;
  const dtiColor = debtToIncome <= 0.35 ? '#34D399' : debtToIncome <= 0.5 ? '#FBBF24' : '#FB7185';

  return (
    <div className="glass p-3">
      <p className="label-xs mb-1.5">Debt</p>
      <div className="flex items-center justify-between">
        <div>
          <p className="metric-val text-sm text-coral">{formatINR(totalOutstanding, true)}</p>
          <p className="text-[9px] text-slate-500">Outstanding</p>
        </div>
        <div className="text-right">
          <p className="metric-val text-sm text-slate-300">{formatINR(totalEMI, true)}/mo</p>
          <p className="text-[9px] text-slate-500">Total EMI</p>
        </div>
      </div>
      <div className="mt-2">
        <div className="flex items-center justify-between text-[9px] mb-1">
          <span className="text-slate-500">Debt-to-Income</span>
          <span className="font-mono" style={{ color: dtiColor }}>{formatPct(debtToIncome)}</span>
        </div>
        <ProgressBar value={Math.min(1, debtToIncome / 0.6)} color={dtiColor} height={4} />
      </div>
    </div>
  );
}
