// ─── AI Service ───
// Primary: Puter.js (free, no key needed — user authenticates via Puter popup)
// Fallback: Custom API key (Anthropic/OpenAI) if user provides one
// The app WORKS without any key — Puter handles auth.

const CUSTOM_PROVIDERS = {
  anthropic: {
    url: 'https://api.anthropic.com/v1/messages',
    model: 'claude-sonnet-4-20250514',
    format: (system, messages, maxTokens) => ({
      headers: (key) => ({ 'Content-Type': 'application/json', 'x-api-key': key, 'anthropic-version': '2023-06-01' }),
      body: { model: 'claude-sonnet-4-20250514', max_tokens: maxTokens, system, messages },
      extract: (data) => data.content?.filter(b => b.type === 'text').map(b => b.text).join('\n') || '',
    }),
  },
  openai: {
    url: 'https://api.openai.com/v1/chat/completions',
    model: 'gpt-4o',
    format: (system, messages, maxTokens) => ({
      headers: (key) => ({ 'Content-Type': 'application/json', 'Authorization': `Bearer ${key}` }),
      body: { model: 'gpt-4o', max_tokens: maxTokens, messages: [{ role: 'system', content: system }, ...messages] },
      extract: (data) => data.choices?.[0]?.message?.content || '',
    }),
  },
};

// Settings stored in memory (sessionStorage for persistence across refreshes)
let _settings = {
  provider: 'puter', // 'puter' | 'anthropic' | 'openai'
  apiKey: '',
  puterModel: 'gpt-4o',
};

try {
  const saved = sessionStorage.getItem('perfin_ai_settings');
  if (saved) _settings = { ..._settings, ...JSON.parse(saved) };
} catch {}

export function getAISettings() { return { ..._settings }; }

export function setAISettings(updates) {
  _settings = { ..._settings, ...updates };
  try { sessionStorage.setItem('perfin_ai_settings', JSON.stringify(_settings)); } catch {}
}

/**
 * Send a chat message to AI.
 * @param {string} systemPrompt
 * @param {Array<{role:string, content:string}>} messages
 * @param {number} maxTokens
 * @returns {Promise<string>}
 */
export async function aiChat(systemPrompt, messages, maxTokens = 1500) {
  // Route 1: Puter.js (default, free)
  if (_settings.provider === 'puter') {
    return puterChat(systemPrompt, messages, maxTokens);
  }

  // Route 2: Custom provider with API key
  const providerConfig = CUSTOM_PROVIDERS[_settings.provider];
  if (providerConfig && _settings.apiKey) {
    return customChat(providerConfig, systemPrompt, messages, maxTokens);
  }

  // Fallback to Puter if custom fails
  return puterChat(systemPrompt, messages, maxTokens);
}

async function puterChat(systemPrompt, messages, maxTokens) {
  if (typeof puter === 'undefined' || !puter?.ai?.chat) {
    throw new Error('Puter.js not loaded. Refresh the page or check your internet connection.');
  }

  // Puter.ai.chat accepts a simple string or messages array
  // Build a single prompt combining system + conversation
  const fullMessages = [
    { role: 'system', content: systemPrompt },
    ...messages,
  ];

  const response = await puter.ai.chat(fullMessages, {
    model: _settings.puterModel || 'gpt-4o',
    stream: false,
  });

  // Puter returns { message: { content: "..." } } or a string
  if (typeof response === 'string') return response;
  if (response?.message?.content) return response.message.content;
  if (response?.text) return response.text;
  
  // Try to extract from various response formats
  if (Array.isArray(response)) {
    return response.map(r => r?.message?.content || r?.text || '').join('\n');
  }

  throw new Error('Unexpected AI response format');
}

async function customChat(config, systemPrompt, messages, maxTokens) {
  const formatted = config.format(systemPrompt, messages, maxTokens);
  const key = _settings.apiKey.replace(/[^\x20-\x7E]/g, '').trim(); // sanitize

  const response = await fetch(config.url, {
    method: 'POST',
    headers: formatted.headers(key),
    body: JSON.stringify(formatted.body),
  });

  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    throw new Error(err?.error?.message || `API error ${response.status}`);
  }

  const data = await response.json();
  return formatted.extract(data);
}
