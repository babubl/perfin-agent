// ─── Insights Mini ───
import React from 'react';
import { AlertTriangle, AlertCircle, CheckCircle, Info } from 'lucide-react';

const icons = {
  danger: AlertTriangle,
  warn: AlertCircle,
  success: CheckCircle,
  info: Info,
};

const styles = {
  danger: 'bg-coral/6 border-coral/15 text-coral/80',
  warn: 'bg-gold/6 border-gold/15 text-gold/80',
  success: 'bg-mint/6 border-mint/15 text-mint/80',
  info: 'bg-sky/6 border-sky/15 text-sky/80',
};

export default function InsightsMini({ insights }) {
  return (
    <div className="space-y-1.5">
      <p className="label-xs px-1">Alerts</p>
      {insights.slice(0, 4).map((ins, i) => {
        const Icon = icons[ins.type] || Info;
        const style = styles[ins.type] || styles.info;
        return (
          <div key={i} className={`flex items-start gap-2 px-2.5 py-2 rounded-lg border ${style}`}>
            <Icon size={12} className="flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-[10px] font-medium leading-tight">{ins.title}</p>
              {ins.detail && <p className="text-[9px] opacity-70 mt-0.5">{ins.detail}</p>}
            </div>
          </div>
        );
      })}
    </div>
  );
}
