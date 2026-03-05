// ─── Goals Mini ───
import React from 'react';
import { formatINR } from '@/utils/formatters';
import { ProgressBar } from '@/components/shared/MiniChart';
import { CheckCircle, AlertTriangle } from 'lucide-react';

export default function GoalsMini({ goals }) {
  const onTrack = goals.filter(g => g.projection?.onTrack).length;

  return (
    <div className="glass p-3">
      <div className="flex items-center justify-between mb-2">
        <p className="label-xs">Goals</p>
        <span className={`text-[10px] font-mono ${onTrack === goals.length ? 'text-mint' : 'text-gold'}`}>
          {onTrack}/{goals.length} on track
        </span>
      </div>
      <div className="space-y-2">
        {goals.slice(0, 4).map((g) => {
          const p = g.projection;
          const color = p?.onTrack ? '#34D399' : '#FBBF24';
          return (
            <div key={g.id || g.name}>
              <div className="flex items-center justify-between text-[10px] mb-0.5">
                <span className="text-slate-400 truncate max-w-[55%]">{g.name}</span>
                <div className="flex items-center gap-1">
                  {p?.onTrack ? <CheckCircle size={9} className="text-mint" /> : <AlertTriangle size={9} className="text-gold" />}
                  <span className="font-mono text-slate-300">{formatINR(g.targetAmount, true)}</span>
                </div>
              </div>
              <ProgressBar value={p?.progressPct || 0} color={color} height={3} />
            </div>
          );
        })}
      </div>
    </div>
  );
}
