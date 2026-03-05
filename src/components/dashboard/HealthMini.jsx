// ─── Health Mini ───
import React from 'react';
import { HealthRing } from '@/components/shared/MiniChart';

export default function HealthMini({ score }) {
  const color = score >= 80 ? '#34D399' : score >= 60 ? '#38BDF8' : score >= 40 ? '#FBBF24' : '#FB7185';
  const label = score >= 80 ? 'Excellent' : score >= 60 ? 'Good' : score >= 40 ? 'Fair' : 'Critical';

  return (
    <div className="flex items-center gap-2">
      <HealthRing score={score} size={32} strokeWidth={3} />
      <div>
        <p className="text-[9px] text-slate-500">Health</p>
        <p className="text-[10px] font-medium" style={{ color }}>{label}</p>
      </div>
    </div>
  );
}
