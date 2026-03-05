// ─── Agent Brain ───
// This is the core of PerFin. It decides what to do, when to speak,
// and drives the entire user experience.
//
// States: greeting → parsing → clarifying → analyzing → conversing
// On every data change: recalculate → compare → react if significant

import { aiChat } from './ai';
import { parseFinancialData, readFileAsText } from './parser';
import { ANALYSIS_PROMPT, CHAT_PROMPT, CLARIFY_PROMPT } from '@/config/prompts';
import { formatINR } from '@/utils/formatters';
import { assetTypes } from '@/config/theme';

/**
 * Generate the initial greeting message
 */
export function getGreeting() {
  return {
    role: 'agent',
    type: 'greeting',
    content: `Hey! I'm **Artha**, your AI financial advisor.

I can understand your finances from **any format** — paste your Excel data, upload a file, or just tell me in plain text like *"salary 3L, have stocks worth 8L in Zerodha"*.

What would you like to do?`,
    suggestions: [
      { label: '📊 Paste my investment data', action: 'prompt', value: 'I want to paste my investment data' },
      { label: '📎 Upload Excel/CSV file', action: 'upload' },
      { label: '💬 Tell you about my finances', action: 'prompt', value: 'Let me tell you about my finances' },
    ],
    timestamp: Date.now(),
  };
}

/**
 * Process user input — the main decision engine.
 * Returns an array of agent messages to display.
 */
export async function processUserInput(input, currentData, chatHistory) {
  const messages = [];

  // ─── Is this raw financial data? ───
  if (looksLikeFinancialData(input)) {
    messages.push({
      role: 'agent', type: 'status',
      content: '🔍 Analyzing your financial data...',
      timestamp: Date.now(),
    });

    try {
      const parsed = await parseFinancialData(input);
      
      // Build summary of what was found
      const summary = buildParsedSummary(parsed);
      messages.push({
        role: 'agent', type: 'parsed',
        content: summary.text,
        parsedData: parsed,
        summary: summary.stats,
        timestamp: Date.now(),
      });

      // Now run proactive analysis
      const analysis = await runAnalysis(parsed);
      messages.push({
        role: 'agent', type: 'analysis',
        content: analysis,
        timestamp: Date.now(),
      });

      // Ask clarifying questions
      const clarification = await askClarifications(parsed);
      if (clarification) {
        messages.push({
          role: 'agent', type: 'clarify',
          content: clarification,
          suggestions: [
            { label: '📝 Let me add more details', action: 'prompt', value: 'I want to add more details' },
            { label: '✅ Looks good, let\'s continue', action: 'prompt', value: 'The data looks correct, continue' },
          ],
          timestamp: Date.now(),
        });
      }

      return { messages, newData: parsed };
    } catch (err) {
      messages.push({
        role: 'agent', type: 'error',
        content: `I had trouble parsing that. Error: ${err.message}\n\nTry pasting it again, or upload as a file. I work best with tabular data (Excel/CSV format).`,
        timestamp: Date.now(),
      });
      return { messages, newData: null };
    }
  }

  // ─── Is this a file? ───
  if (input.file) {
    messages.push({
      role: 'agent', type: 'status',
      content: `📎 Reading **${input.file.name}**...`,
      timestamp: Date.now(),
    });

    try {
      const text = await readFileAsText(input.file);
      const parsed = await parseFinancialData(text);
      const summary = buildParsedSummary(parsed);
      
      messages.push({
        role: 'agent', type: 'parsed',
        content: summary.text,
        parsedData: parsed,
        summary: summary.stats,
        timestamp: Date.now(),
      });

      const analysis = await runAnalysis(parsed);
      messages.push({
        role: 'agent', type: 'analysis',
        content: analysis,
        timestamp: Date.now(),
      });

      return { messages, newData: parsed };
    } catch (err) {
      messages.push({
        role: 'agent', type: 'error',
        content: `Couldn't process that file: ${err.message}`,
        timestamp: Date.now(),
      });
      return { messages, newData: null };
    }
  }

  // ─── Normal conversation — use AI with full financial context ───
  try {
    const contextStr = currentData ? `\n\nUSER'S FINANCIAL DATA:\n${JSON.stringify(buildContext(currentData), null, 2)}` : '\n\nNo financial data loaded yet.';
    
    const recentHistory = chatHistory
      .filter(m => m.role === 'user' || m.role === 'agent')
      .slice(-8)
      .map(m => ({ role: m.role === 'agent' ? 'assistant' : 'user', content: m.content }));

    const response = await aiChat(
      CHAT_PROMPT + contextStr,
      [...recentHistory, { role: 'user', content: input }],
      1500,
    );

    messages.push({
      role: 'agent', type: 'chat',
      content: response,
      timestamp: Date.now(),
    });
  } catch (err) {
    messages.push({
      role: 'agent', type: 'error',
      content: `Sorry, I couldn't process that: ${err.message}`,
      timestamp: Date.now(),
    });
  }

  return { messages, newData: null };
}

/**
 * React to data changes — called when dashboard data updates
 */
export function reactToDataChange(oldData, newData) {
  if (!oldData || !newData) return null;

  const oldNW = calcSimpleNetWorth(oldData);
  const newNW = calcSimpleNetWorth(newData);
  const diff = newNW - oldNW;
  const pctChange = oldNW > 0 ? Math.abs(diff / oldNW) : 0;

  // Only react to significant changes (>1%)
  if (pctChange < 0.01) return null;

  const direction = diff > 0 ? 'increased' : 'decreased';
  return {
    role: 'agent', type: 'reaction',
    content: `📊 Your net worth just ${direction} by **${formatINR(Math.abs(diff), true)}** to **${formatINR(newNW, true)}**.`,
    timestamp: Date.now(),
  };
}

// ═══════════════════════════════════════
// INTERNAL HELPERS
// ═══════════════════════════════════════

function looksLikeFinancialData(text) {
  if (typeof text !== 'string') return false;
  const indicators = [
    /₹\s*[\d,]+/,           // ₹ amounts
    /\d+[,.]\d{2,}/,        // Numbers with commas
    /salary|income|invest|stock|mutual|fund|fd|ppf|epf|nps|gold|property|loan|emi|sip/i,
    /zerodha|groww|icici|sbi|hdfc|axis|kotak|bandhan/i,
    /lakh|crore|cr\b/i,
    /equity|debt|cash/i,
  ];
  const matches = indicators.filter(re => re.test(text)).length;
  // If 3+ indicators match AND text is longer than 50 chars, it's likely data
  return matches >= 2 && text.length > 50;
}

function buildParsedSummary(parsed) {
  const assets = parsed.assets || [];
  const liabilities = parsed.liabilities || [];
  const salary = parsed.profile?.salary || 0;

  // Group by type
  const groups = {};
  assets.forEach(a => {
    const type = a.type || 'other';
    if (!groups[type]) groups[type] = { items: [], total: 0 };
    groups[type].items.push(a);
    groups[type].total += a.value || 0;
  });

  const totalAssets = assets.reduce((s, a) => s + (a.value || 0), 0);
  const totalLiabilities = liabilities.reduce((s, l) => s + (l.outstanding || 0), 0);
  const netWorth = totalAssets - totalLiabilities;

  let text = `✅ I've analyzed your data. Here's what I found:\n\n`;
  text += `**Net Worth: ${formatINR(netWorth, true)}**\n\n`;

  if (salary) text += `💰 Monthly Salary: **${formatINR(salary, true)}**\n\n`;

  // Asset breakdown
  const sortedGroups = Object.entries(groups).sort((a, b) => b[1].total - a[1].total);
  sortedGroups.forEach(([type, group]) => {
    const config = assetTypes[type] || { label: type };
    const pct = totalAssets > 0 ? Math.round((group.total / totalAssets) * 100) : 0;
    text += `• **${config.label}**: ${formatINR(group.total, true)} (${pct}%) — ${group.items.length} items\n`;
  });

  if (liabilities.length > 0) {
    text += `\n🔴 **Loans**: ${formatINR(totalLiabilities, true)} across ${liabilities.length} items\n`;
  } else {
    text += `\n✅ **Debt-free!** No loans detected.\n`;
  }

  return {
    text,
    stats: { totalAssets, totalLiabilities, netWorth, salary, assetCount: assets.length, groups },
  };
}

async function runAnalysis(parsed) {
  try {
    const context = JSON.stringify(buildContext(parsed), null, 2);
    return await aiChat(ANALYSIS_PROMPT, [
      { role: 'user', content: `Analyze this portfolio:\n${context}` }
    ], 1500);
  } catch {
    // Fallback: rule-based analysis
    return buildRuleBasedAnalysis(parsed);
  }
}

async function askClarifications(parsed) {
  try {
    const context = JSON.stringify(parsed, null, 2);
    return await aiChat(CLARIFY_PROMPT, [
      { role: 'user', content: `Here is the parsed data. Ask 2-3 clarifying questions:\n${context}` }
    ], 500);
  } catch {
    // Fallback
    const missing = [];
    if (!(parsed.liabilities?.length > 0)) missing.push('any loans or EMIs');
    if (!parsed.profile?.salary) missing.push('your monthly income');
    if (missing.length === 0) return null;
    return `A few things I'd like to know to give you better advice:\n\n` +
      missing.map(m => `• Do you have ${m}?`).join('\n') +
      `\n• What are your monthly expenses roughly?\n• Do you have term life or health insurance?`;
  }
}

function buildRuleBasedAnalysis(parsed) {
  const assets = parsed.assets || [];
  const totalAssets = assets.reduce((s, a) => s + (a.value || 0), 0);
  
  // Concentration check
  const groups = {};
  assets.forEach(a => {
    const t = a.type || 'other';
    groups[t] = (groups[t] || 0) + (a.value || 0);
  });
  const sorted = Object.entries(groups).sort((a, b) => b[1] - a[1]);
  const topType = sorted[0];
  const topPct = totalAssets > 0 ? (topType?.[1] || 0) / totalAssets : 0;

  let analysis = `**Quick Analysis:**\n\n`;

  if (topPct > 0.5) {
    const label = assetTypes[topType[0]]?.label || topType[0];
    analysis += `⚠️ **${label} is ${Math.round(topPct * 100)}% of your portfolio** — that's heavy concentration. Ideally no single asset class should exceed 40%.\n\n`;
  }

  // Liquid assets check
  const liquid = assets.filter(a => ['cash', 'fd'].includes(a.type)).reduce((s, a) => s + (a.value || 0), 0);
  const salary = parsed.profile?.salary || 0;
  if (salary > 0) {
    const months = liquid / salary;
    if (months < 6) {
      analysis += `⚠️ **Emergency fund: ${months.toFixed(1)} months** of salary in liquid assets. Target is 6 months (${formatINR(salary * 6, true)}).\n\n`;
    }
  }

  // Positive notes
  if (!(parsed.liabilities?.length > 0)) {
    analysis += `✅ **Debt-free** — that's a strong foundation.\n\n`;
  }

  if (totalAssets > 1e7) {
    analysis += `💪 **Net worth above ₹1 Cr** — you're in a strong financial position. Now it's about optimizing allocation and tax efficiency.\n`;
  }

  return analysis;
}

function buildContext(data) {
  const assets = data.assets || [];
  const totalAssets = assets.reduce((s, a) => s + (a.value || 0), 0);
  const groups = {};
  assets.forEach(a => {
    const t = a.type || 'other';
    if (!groups[t]) groups[t] = 0;
    groups[t] += a.value || 0;
  });

  return {
    profile: data.profile || {},
    netWorth: totalAssets - (data.liabilities || []).reduce((s, l) => s + (l.outstanding || 0), 0),
    totalAssets,
    allocation: Object.entries(groups).map(([type, value]) => ({
      type, label: assetTypes[type]?.label || type, value, pct: totalAssets > 0 ? Math.round((value / totalAssets) * 100) : 0,
    })).sort((a, b) => b.value - a.value),
    assets: assets.map(a => ({ name: a.name, type: a.type, value: a.value, medium: a.medium })),
    liabilities: data.liabilities || [],
    goals: data.goals || [],
    budget: data.budget || {},
  };
}

function calcSimpleNetWorth(data) {
  const assets = (data.assets || []).reduce((s, a) => s + (a.value || 0), 0);
  const liabilities = (data.liabilities || []).reduce((s, l) => s + (l.outstanding || 0), 0);
  return assets - liabilities;
}
