// ─── Chat Panel ───
// The primary interface. Manages conversation state, routes to agent brain,
// and updates financial data in the store.

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useFinance, useFinanceDispatch, ACTIONS } from '@/store/FinanceContext';
import { getGreeting, processUserInput } from '@/services/agent';
import { saveChatHistory, loadChatHistory } from '@/services/storage';
import ChatMessage, { TypingIndicator } from './ChatMessage';
import ChatInput from './ChatInput';
import { Bot, Settings, Trash2, Download } from 'lucide-react';
import { exportJSON } from '@/services/storage';

export default function ChatPanel({ onOpenSettings }) {
  const data = useFinance();
  const dispatch = useFinanceDispatch();

  const [messages, setMessages] = useState(() => {
    const saved = loadChatHistory();
    if (saved.length > 0) return saved;
    return [getGreeting()];
  });
  const [isProcessing, setIsProcessing] = useState(false);

  const messagesEndRef = useRef(null);
  const chatContainerRef = useRef(null);

  // Auto-scroll
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isProcessing]);

  // Save chat history on changes
  useEffect(() => {
    if (messages.length > 1) {
      saveChatHistory(messages.map(m => ({
        role: m.role, type: m.type, content: m.content,
        suggestions: m.suggestions, timestamp: m.timestamp,
        ...(m.summary ? { summary: m.summary } : {}),
      })));
    }
  }, [messages]);

  // ─── Handle user text input ───
  const handleSend = useCallback(async (text) => {
    if (isProcessing) return;

    // Add user message
    const userMsg = { role: 'user', content: text, timestamp: Date.now() };
    setMessages(prev => [...prev, userMsg]);
    setIsProcessing(true);

    try {
      const result = await processUserInput(text, data._hasData ? data : null, messages);

      // Add agent messages
      if (result.messages?.length > 0) {
        setMessages(prev => {
          // Remove any status messages (they're temporary)
          const withoutStatus = prev.filter(m => m.type !== 'status');
          return [...withoutStatus, ...result.messages.filter(m => m.type !== 'status')];
        });
      }

      // Update financial data if parser returned new data
      if (result.newData) {
        dispatch({ type: ACTIONS.SET_DATA, payload: result.newData });
      }
    } catch (err) {
      setMessages(prev => [...prev, {
        role: 'agent', type: 'error',
        content: `Something went wrong: ${err.message}. Try again?`,
        timestamp: Date.now(),
      }]);
    } finally {
      setIsProcessing(false);
    }
  }, [isProcessing, data, messages, dispatch]);

  // ─── Handle file upload ───
  const handleFileUpload = useCallback(async (file) => {
    if (isProcessing) return;

    const userMsg = { role: 'user', content: `📎 Uploaded: ${file.name}`, timestamp: Date.now() };
    setMessages(prev => [...prev, userMsg]);
    setIsProcessing(true);

    try {
      const result = await processUserInput({ file }, data._hasData ? data : null, messages);

      if (result.messages?.length > 0) {
        setMessages(prev => {
          const withoutStatus = prev.filter(m => m.type !== 'status');
          return [...withoutStatus, ...result.messages.filter(m => m.type !== 'status')];
        });
      }

      if (result.newData) {
        dispatch({ type: ACTIONS.SET_DATA, payload: result.newData });
      }
    } catch (err) {
      setMessages(prev => [...prev, {
        role: 'agent', type: 'error',
        content: `Couldn't process that file: ${err.message}`,
        timestamp: Date.now(),
      }]);
    } finally {
      setIsProcessing(false);
    }
  }, [isProcessing, data, messages, dispatch]);

  // ─── Handle suggestion chip click ───
  const handleSuggestion = useCallback((suggestion) => {
    if (suggestion.action === 'upload') {
      // Trigger file input — ChatInput handles this
      document.querySelector('input[type="file"]')?.click();
      return;
    }
    if (suggestion.action === 'prompt' && suggestion.value) {
      handleSend(suggestion.value);
    }
  }, [handleSend]);

  // ─── Clear chat ───
  const handleClear = () => {
    setMessages([getGreeting()]);
    dispatch({ type: ACTIONS.CLEAR_DATA });
  };

  // ─── Export ───
  const handleExport = () => {
    if (data._hasData) {
      const { _hasData, ...exportData } = data;
      exportJSON(exportData);
    }
  };

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-ink-500/30 bg-ink-900/30 flex-shrink-0">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-mint/10 border border-mint/20 flex items-center justify-center">
            <Bot size={16} className="text-mint" />
          </div>
          <div>
            <h1 className="text-sm font-semibold text-slate-100">Artha</h1>
            <p className="text-[10px] text-slate-500">AI Financial Advisor</p>
          </div>
        </div>
        <div className="flex items-center gap-1">
          {data._hasData && (
            <button onClick={handleExport} className="w-7 h-7 rounded-lg flex items-center justify-center text-slate-500 hover:text-mint hover:bg-mint/10 transition-colors" title="Export data">
              <Download size={13} />
            </button>
          )}
          <button onClick={handleClear} className="w-7 h-7 rounded-lg flex items-center justify-center text-slate-500 hover:text-coral hover:bg-coral/10 transition-colors" title="Clear chat & data">
            <Trash2 size={13} />
          </button>
          <button onClick={onOpenSettings} className="w-7 h-7 rounded-lg flex items-center justify-center text-slate-500 hover:text-slate-300 hover:bg-ink-600 transition-colors" title="Settings">
            <Settings size={13} />
          </button>
        </div>
      </div>

      {/* Messages */}
      <div ref={chatContainerRef} className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
        {messages.map((msg, i) => (
          <ChatMessage
            key={`${msg.timestamp || i}-${i}`}
            message={msg}
            onSuggestionClick={handleSuggestion}
          />
        ))}
        {isProcessing && <TypingIndicator />}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <ChatInput
        onSend={handleSend}
        onFileUpload={handleFileUpload}
        disabled={isProcessing}
      />
    </div>
  );
}
