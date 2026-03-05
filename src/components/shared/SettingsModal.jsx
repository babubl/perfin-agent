// ─── Settings Modal ───
// AI provider selection: Puter (free) or custom API key.

import React, { useState, useEffect } from 'react';
import { getAISettings, setAISettings } from '@/services/ai';
import { X, Zap, Key } from 'lucide-react';

export default function SettingsModal({ isOpen, onClose }) {
  const [settings, setSettings] = useState(getAISettings);

  useEffect(() => {
    if (isOpen) setSettings(getAISettings());
  }, [isOpen]);

  const handleSave = () => {
    setAISettings(settings);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="absolute inset-0 bg-ink-950/80 backdrop-blur-sm" />
      <div className="relative w-full max-w-md glass p-5 animate-fade-in">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-semibold text-slate-100">AI Settings</h3>
          <button onClick={onClose} className="w-6 h-6 rounded-lg bg-ink-700 hover:bg-ink-600 flex items-center justify-center text-slate-500 hover:text-slate-300 transition-colors">
            <X size={12} />
          </button>
        </div>

        <div className="space-y-4">
          {/* Provider Selection */}
          <div>
            <p className="label-xs mb-2">AI Provider</p>
            <div className="space-y-2">
              {/* Puter */}
              <button
                onClick={() => setSettings(s => ({ ...s, provider: 'puter' }))}
                className={`w-full flex items-start gap-3 px-3 py-3 rounded-xl border text-left transition-all ${
                  settings.provider === 'puter' ? 'border-mint/30 bg-mint/5' : 'border-ink-500/30 bg-ink-800/30 hover:border-ink-500/50'
                }`}
              >
                <Zap size={16} className={settings.provider === 'puter' ? 'text-mint mt-0.5' : 'text-slate-500 mt-0.5'} />
                <div>
                  <p className={`text-xs font-medium ${settings.provider === 'puter' ? 'text-mint' : 'text-slate-300'}`}>Puter.js (Free)</p>
                  <p className="text-[10px] text-slate-500 mt-0.5">No API key needed. Uses GPT-4o. Authenticates via Puter popup.</p>
                </div>
              </button>

              {/* Anthropic */}
              <button
                onClick={() => setSettings(s => ({ ...s, provider: 'anthropic' }))}
                className={`w-full flex items-start gap-3 px-3 py-3 rounded-xl border text-left transition-all ${
                  settings.provider === 'anthropic' ? 'border-violet/30 bg-violet/5' : 'border-ink-500/30 bg-ink-800/30 hover:border-ink-500/50'
                }`}
              >
                <Key size={16} className={settings.provider === 'anthropic' ? 'text-violet mt-0.5' : 'text-slate-500 mt-0.5'} />
                <div>
                  <p className={`text-xs font-medium ${settings.provider === 'anthropic' ? 'text-violet' : 'text-slate-300'}`}>Anthropic (Claude)</p>
                  <p className="text-[10px] text-slate-500 mt-0.5">Requires API key from console.anthropic.com</p>
                </div>
              </button>

              {/* OpenAI */}
              <button
                onClick={() => setSettings(s => ({ ...s, provider: 'openai' }))}
                className={`w-full flex items-start gap-3 px-3 py-3 rounded-xl border text-left transition-all ${
                  settings.provider === 'openai' ? 'border-sky/30 bg-sky/5' : 'border-ink-500/30 bg-ink-800/30 hover:border-ink-500/50'
                }`}
              >
                <Key size={16} className={settings.provider === 'openai' ? 'text-sky mt-0.5' : 'text-slate-500 mt-0.5'} />
                <div>
                  <p className={`text-xs font-medium ${settings.provider === 'openai' ? 'text-sky' : 'text-slate-300'}`}>OpenAI (GPT-4o)</p>
                  <p className="text-[10px] text-slate-500 mt-0.5">Requires API key from platform.openai.com</p>
                </div>
              </button>
            </div>
          </div>

          {/* API Key (for non-Puter) */}
          {settings.provider !== 'puter' && (
            <div>
              <p className="label-xs mb-1.5">API Key</p>
              <input
                type="password"
                value={settings.apiKey}
                onChange={(e) => setSettings(s => ({ ...s, apiKey: e.target.value }))}
                placeholder={settings.provider === 'anthropic' ? 'sk-ant-api03-...' : 'sk-...'}
                className="input-chat text-xs py-2"
              />
              <p className="text-[9px] text-slate-600 mt-1">Stored in session only. Cleared when you close the tab.</p>
            </div>
          )}

          {/* Puter Model Selection */}
          {settings.provider === 'puter' && (
            <div>
              <p className="label-xs mb-1.5">Model</p>
              <select
                value={settings.puterModel}
                onChange={(e) => setSettings(s => ({ ...s, puterModel: e.target.value }))}
                className="input-chat text-xs py-2"
              >
                <option value="gpt-4o">GPT-4o (recommended)</option>
                <option value="gpt-4o-mini">GPT-4o Mini (faster)</option>
                <option value="claude-3-5-sonnet">Claude 3.5 Sonnet</option>
                <option value="gemini-1.5-pro">Gemini 1.5 Pro</option>
                <option value="deepseek-chat">DeepSeek</option>
              </select>
            </div>
          )}
        </div>

        {/* Save */}
        <div className="flex items-center justify-end gap-2 mt-5 pt-4 border-t border-ink-500/20">
          <button onClick={onClose} className="px-3 py-1.5 text-xs text-slate-400 hover:text-slate-300 transition-colors">Cancel</button>
          <button onClick={handleSave} className="px-4 py-1.5 rounded-lg bg-mint/15 border border-mint/25 text-mint text-xs font-medium hover:bg-mint/25 transition-all">
            Save
          </button>
        </div>
      </div>
    </div>
  );
}
