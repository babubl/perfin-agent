// ─── Storage Service ───

const DATA_KEY = 'perfin_data';
const CHAT_KEY = 'perfin_chat';

export const saveData = (data) => {
  try { localStorage.setItem(DATA_KEY, JSON.stringify({ v: 1, ts: Date.now(), data })); return true; } catch { return false; }
};

export const loadData = () => {
  try { const raw = localStorage.getItem(DATA_KEY); if (!raw) return null; return JSON.parse(raw).data; } catch { return null; }
};

export const clearData = () => {
  try { localStorage.removeItem(DATA_KEY); localStorage.removeItem(CHAT_KEY); return true; } catch { return false; }
};

export const saveChatHistory = (messages) => {
  try { localStorage.setItem(CHAT_KEY, JSON.stringify(messages.slice(-50))); } catch {} // Keep last 50
};

export const loadChatHistory = () => {
  try { const raw = localStorage.getItem(CHAT_KEY); return raw ? JSON.parse(raw) : []; } catch { return []; }
};

export const exportJSON = (data) => {
  const blob = new Blob([JSON.stringify({ app: 'PerFin Agent', exported: new Date().toISOString(), data }, null, 2)], { type: 'application/json' });
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob);
  a.download = `perfin-backup-${new Date().toISOString().slice(0, 10)}.json`;
  document.body.appendChild(a); a.click(); document.body.removeChild(a);
};
