// ─── Allocation Mini ───
import React from 'react';
import { MiniDonut } from '@/components/shared/MiniChart';
import { formatINR } from '@/utils/formatters';

export default function AllocationMini({ allocation, total }) {
  const donutData = allocation.slice(0, 8).map(a => ({ value: a.value, color: a.color, label: a.label }));
  const top = allocation[0];
  const isConcentrated = top && top.pct > 0.5;

  return (
    <div className="glass p-3">
      <p className="label-xs mb-2">Asset Allocation</p>
      <div className="flex items-start gap-3">
        <MiniDonut data={donutData} size={70} thickness={10} centerText={formatINR(total, true)} />
        <div className="flex-1 space-y-1">
          {allocation.slice(0, 5).map((a) => (
            <div key={a.type} className="flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: a.color }} />
                <span className="text-[10px] text-slate-400 truncate max-w-[90px]">{a.label}</span>
              </div>
              <span className="text-[10px] font-mono text-slate-300">{Math.round(a.pct * 100)}%</span>
            </div>
          ))}
        </div>
      </div>

      {isConcentrated && (
        <div className="mt-2 px-2 py-1 rounded-lg bg-gold/8 border border-gold/15">
          <p className="text-[9px] text-gold">⚠ {top.label} is {Math.round(top.pct * 100)}% — consider diversifying</p>
        </div>
      )}
    </div>
  );
}
