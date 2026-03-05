// ─── Mini Charts ───
// Lightweight SVG charts for dashboard panels.

import React from 'react';

export function MiniDonut({ data, size = 80, thickness = 10, centerText }) {
  const radius = (size - thickness) / 2;
  const circumference = 2 * Math.PI * radius;
  const total = data.reduce((s, d) => s + d.value, 0);

  let acc = 0;
  const segments = data.map((d) => {
    const pct = total > 0 ? d.value / total : 0;
    const offset = acc;
    acc += pct;
    return { ...d, pct, dashArray: `${pct * circumference} ${circumference}`, dashOffset: -(offset * circumference) };
  });

  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size/2} cy={size/2} r={radius} fill="none" stroke="rgba(30,41,59,0.4)" strokeWidth={thickness} />
        {segments.map((s, i) => (
          <circle key={i} cx={size/2} cy={size/2} r={radius} fill="none" stroke={s.color}
            strokeWidth={thickness} strokeDasharray={s.dashArray} strokeDashoffset={s.dashOffset}
            strokeLinecap="butt" style={{ opacity: 0.85 }} className="transition-all duration-500" />
        ))}
      </svg>
      {centerText && (
        <span className="absolute text-[10px] font-mono font-semibold text-slate-200">{centerText}</span>
      )}
    </div>
  );
}

export function ProgressBar({ value, color = '#34D399', height = 5 }) {
  const pct = Math.min(100, Math.max(0, value * 100));
  return (
    <div className="w-full rounded-full overflow-hidden" style={{ height, background: 'rgba(30,41,59,0.5)' }}>
      <div className="h-full rounded-full transition-all duration-500" style={{ width: `${pct}%`, background: color }} />
    </div>
  );
}

export function HealthRing({ score, size = 52, strokeWidth = 4 }) {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const progress = (score / 100) * circumference;
  const color = score >= 80 ? '#34D399' : score >= 60 ? '#38BDF8' : score >= 40 ? '#FBBF24' : '#FB7185';

  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size/2} cy={size/2} r={radius} fill="none" stroke="rgba(30,41,59,0.5)" strokeWidth={strokeWidth} />
        <circle cx={size/2} cy={size/2} r={radius} fill="none" stroke={color}
          strokeWidth={strokeWidth} strokeDasharray={circumference} strokeDashoffset={circumference - progress}
          strokeLinecap="round" className="transition-all duration-700"
          style={{ filter: `drop-shadow(0 0 4px ${color}40)` }} />
      </svg>
      <span className="absolute font-mono font-bold" style={{ fontSize: size * 0.26, color }}>{score}</span>
    </div>
  );
}
