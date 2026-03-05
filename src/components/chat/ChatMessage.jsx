// ─── Chat Message ───
// Renders all message types: user text, agent text, parsed data, suggestions.

import React, { useMemo } from 'react';
import { Bot, User, AlertTriangle, CheckCircle, Info, Loader2 } from 'lucide-react';
import { formatINR } from '@/utils/formatters';
import { assetTypes } from '@/config/theme';

// ─── Markdown Parser ───
function parseMarkdown(text) {
  if (!text) return null;
  const lines = text.split('\n');
  return lines.map((line, i) => {
    const key = `l-${i}`;
    if (i > 0 && lines[i - 1] !== '') {
      // Add spacing between paragraphs
    }

    // Bullet points
    const bullet = line.match(/^[•\-]\s+(.*)$/);
    if (bullet) {
      return <div key={key} className="flex items-start gap-2 ml-1 my-0.5"><span className="text-mint/50 mt-1 text-[7px]">●</span><span>{inlineParse(bullet[1])}</span></div>;
    }

    // Numbered
    const num = line.match(/^(\d+)[.)]\s+(.*)$/);
    if (num) {
      return <div key={key} className="flex items-start gap-2 ml-1 my-0.5"><span className="text-mint/50 font-mono text-[11px] min-w-[16px]">{num[1]}.</span><span>{inlineParse(num[2])}</span></div>;
    }

    // Empty line = paragraph break
    if (line.trim() === '') return <div key={key} className="h-2" />;

    return <div key={key} className="my-0.5">{inlineParse(line)}</div>;
  });
}

function inlineParse(text) {
  const parts = [];
  let rest = text;
  let idx = 0;

  while (rest.length > 0) {
    const boldMatch = rest.match(/\*\*(.+?)\*\*/);
    const codeMatch = rest.match(/`(.+?)`/);

    let first = null, type = null;
    if (boldMatch && (!codeMatch || boldMatch.index <= codeMatch.index)) { first = boldMatch; type = 'bold'; }
    else if (codeMatch) { first = codeMatch; type = 'code'; }

    if (!first) { parts.push(rest); break; }
    if (first.index > 0) parts.push(rest.slice(0, first.index));

    if (type === 'bold') parts.push(<strong key={idx} className="font-semibold text-slate-100">{first[1]}</strong>);
    else parts.push(<code key={idx} className="px-1 py-0.5 rounded bg-ink-600/60 text-mint text-[11px] font-mono">{first[1]}</code>);

    rest = rest.slice(first.index + first[0].length);
    idx++;
  }
  return parts;
}

// ─── Message Types ───

function AgentAvatar() {
  return (
    <div className="w-7 h-7 rounded-lg bg-mint/10 border border-mint/20 flex items-center justify-center flex-shrink-0">
      <Bot size={14} className="text-mint" />
    </div>
  );
}

function UserAvatar() {
  return (
    <div className="w-7 h-7 rounded-lg bg-ink-600 border border-ink-500 flex items-center justify-center flex-shrink-0">
      <User size={14} className="text-slate-400" />
    </div>
  );
}

export default function ChatMessage({ message, onSuggestionClick }) {
  const { role, type, content, suggestions, parsedData, summary } = message;

  // User message
  if (role === 'user') {
    return (
      <div className="flex gap-2.5 justify-end animate-fade-in">
        <div className="max-w-[80%] px-4 py-2.5 rounded-2xl rounded-tr-sm bg-sky/10 border border-sky/20 text-sm text-slate-200 leading-relaxed">
          {content?.length > 300 ? (
            <div>
              <p className="text-xs text-slate-400 mb-1">📊 Pasted financial data ({content.length} chars)</p>
              <p className="text-[11px] text-slate-500 line-clamp-3 font-mono">{content.slice(0, 200)}...</p>
            </div>
          ) : content}
        </div>
        <UserAvatar />
      </div>
    );
  }

  // Status/loading message
  if (type === 'status') {
    return (
      <div className="flex gap-2.5 animate-fade-in">
        <AgentAvatar />
        <div className="flex items-center gap-2 px-4 py-2.5 rounded-2xl rounded-tl-sm bg-ink-700/40 border border-ink-500/20">
          <Loader2 size={14} className="text-mint animate-spin" />
          <span className="text-sm text-slate-400">{parseMarkdown(content)}</span>
        </div>
      </div>
    );
  }

  // Error message
  if (type === 'error') {
    return (
      <div className="flex gap-2.5 animate-slide-up">
        <AgentAvatar />
        <div className="max-w-[85%] px-4 py-3 rounded-2xl rounded-tl-sm bg-coral/5 border border-coral/15 text-sm text-coral/80 leading-relaxed">
          {parseMarkdown(content)}
        </div>
      </div>
    );
  }

  // Parsed data message — show inline summary
  if (type === 'parsed' && summary) {
    return (
      <div className="flex gap-2.5 animate-slide-up">
        <AgentAvatar />
        <div className="max-w-[90%] space-y-2">
          <div className="px-4 py-3 rounded-2xl rounded-tl-sm bg-ink-700/40 border border-ink-500/20 text-sm text-slate-300 leading-relaxed">
            {parseMarkdown(content)}
          </div>
          {/* Mini asset breakdown */}
          <ParsedDataPreview summary={summary} />
        </div>
      </div>
    );
  }

  // Agent message (chat, analysis, clarify, reaction)
  return (
    <div className="flex gap-2.5 animate-slide-up">
      <AgentAvatar />
      <div className="max-w-[85%] space-y-2">
        <div className="px-4 py-3 rounded-2xl rounded-tl-sm bg-ink-700/40 border border-ink-500/20 text-sm text-slate-300 leading-relaxed">
          {parseMarkdown(content)}
        </div>
        {/* Suggestion chips */}
        {suggestions && suggestions.length > 0 && (
          <div className="flex flex-wrap gap-1.5 pl-1">
            {suggestions.map((s, i) => (
              <button
                key={i}
                onClick={() => onSuggestionClick?.(s)}
                className="chip"
              >
                {s.label}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Inline Data Preview ───
function ParsedDataPreview({ summary }) {
  const { totalAssets, totalLiabilities, netWorth, salary, assetCount, groups } = summary;
  const sortedGroups = Object.entries(groups || {}).sort((a, b) => b[1].total - a[1].total);
  const totalForPct = totalAssets || 1;

  return (
    <div className="glass p-3 space-y-2.5">
      {/* Net worth hero */}
      <div className="flex items-center justify-between">
        <span className="label-xs">Net Worth</span>
        <span className="metric-val text-lg text-mint">{formatINR(netWorth, true)}</span>
      </div>

      {/* Allocation bars */}
      <div className="space-y-1.5">
        {sortedGroups.slice(0, 6).map(([type, data]) => {
          const config = assetTypes[type] || {};
          const pct = (data.total / totalForPct) * 100;
          return (
            <div key={type}>
              <div className="flex items-center justify-between text-[11px] mb-0.5">
                <span className="text-slate-400">{config.label || type} <span className="text-slate-500">({data.items.length})</span></span>
                <span className="font-mono text-slate-300">{formatINR(data.total, true)} <span className="text-slate-500">{Math.round(pct)}%</span></span>
              </div>
              <div className="h-1.5 rounded-full bg-ink-600/50 overflow-hidden">
                <div className="h-full rounded-full transition-all duration-700" style={{ width: `${pct}%`, background: config.color || '#94A3B8' }} />
              </div>
            </div>
          );
        })}
      </div>

      {/* Quick stats */}
      <div className="flex items-center gap-3 pt-1 border-t border-ink-500/20 text-[10px] text-slate-500">
        <span>{assetCount} assets</span>
        {salary > 0 && <span>Salary: {formatINR(salary, true)}/mo</span>}
        {totalLiabilities > 0 ? <span className="text-coral">Debt: {formatINR(totalLiabilities, true)}</span> : <span className="text-mint">Debt-free</span>}
      </div>
    </div>
  );
}

// ─── Typing Indicator ───
export function TypingIndicator() {
  return (
    <div className="flex gap-2.5 animate-fade-in">
      <AgentAvatar />
      <div className="px-4 py-3 rounded-2xl rounded-tl-sm bg-ink-700/40 border border-ink-500/20">
        <div className="flex gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-mint/50 animate-pulse-dot" />
          <span className="w-1.5 h-1.5 rounded-full bg-mint/50 animate-pulse-dot" style={{ animationDelay: '0.2s' }} />
          <span className="w-1.5 h-1.5 rounded-full bg-mint/50 animate-pulse-dot" style={{ animationDelay: '0.4s' }} />
        </div>
      </div>
    </div>
  );
}
