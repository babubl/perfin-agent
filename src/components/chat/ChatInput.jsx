// ─── Chat Input ───
// Text input with file upload capability. Auto-resizes.

import React, { useState, useRef, useCallback } from 'react';
import { Send, Paperclip, X } from 'lucide-react';

export default function ChatInput({ onSend, onFileUpload, disabled = false }) {
  const [text, setText] = useState('');
  const [file, setFile] = useState(null);
  const [dragOver, setDragOver] = useState(false);
  const textareaRef = useRef(null);
  const fileInputRef = useRef(null);

  const handleSend = useCallback(() => {
    if (disabled) return;

    if (file) {
      onFileUpload?.(file);
      setFile(null);
      return;
    }

    const trimmed = text.trim();
    if (!trimmed) return;

    onSend(trimmed);
    setText('');

    // Reset textarea height
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }
  }, [text, file, disabled, onSend, onFileUpload]);

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleTextChange = (e) => {
    setText(e.target.value);
    // Auto-resize
    const ta = e.target;
    ta.style.height = 'auto';
    ta.style.height = Math.min(ta.scrollHeight, 150) + 'px';
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    const dropped = e.dataTransfer?.files?.[0];
    if (dropped) setFile(dropped);
  };

  const handleFileSelect = (e) => {
    const f = e.target.files?.[0];
    if (f) setFile(f);
  };

  const canSend = !disabled && (text.trim() || file);

  return (
    <div
      className={`border-t border-ink-500/30 bg-ink-900/50 px-4 py-3 ${dragOver ? 'bg-mint/5' : ''}`}
      onDrop={handleDrop}
      onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
      onDragLeave={() => setDragOver(false)}
    >
      {/* File attachment preview */}
      {file && (
        <div className="flex items-center gap-2 mb-2 px-3 py-2 rounded-lg bg-ink-700/50 border border-ink-500/30">
          <Paperclip size={12} className="text-mint" />
          <span className="text-xs text-slate-300 flex-1 truncate">{file.name}</span>
          <span className="text-[10px] text-slate-500">{(file.size / 1024).toFixed(0)}KB</span>
          <button onClick={() => setFile(null)} className="text-slate-500 hover:text-coral transition-colors">
            <X size={12} />
          </button>
        </div>
      )}

      <div className="flex items-end gap-2">
        {/* File upload button */}
        <button
          onClick={() => fileInputRef.current?.click()}
          disabled={disabled}
          className="w-9 h-9 rounded-lg flex items-center justify-center text-slate-500 hover:text-mint hover:bg-mint/10 transition-all flex-shrink-0 disabled:opacity-30"
          title="Upload Excel, CSV, or JSON"
        >
          <Paperclip size={16} />
        </button>
        <input
          ref={fileInputRef}
          type="file"
          accept=".csv,.xlsx,.xls,.json,.txt"
          className="hidden"
          onChange={handleFileSelect}
        />

        {/* Text input */}
        <textarea
          ref={textareaRef}
          value={text}
          onChange={handleTextChange}
          onKeyDown={handleKeyDown}
          placeholder={file ? 'Press send to upload file...' : 'Paste data, ask a question, or type anything...'}
          disabled={disabled}
          rows={1}
          className="input-chat flex-1 min-h-[42px] max-h-[150px]"
        />

        {/* Send button */}
        <button
          onClick={handleSend}
          disabled={!canSend}
          className={`w-9 h-9 rounded-lg flex items-center justify-center transition-all flex-shrink-0 ${
            canSend
              ? 'bg-mint/15 border border-mint/25 text-mint hover:bg-mint/25'
              : 'bg-ink-700/30 border border-ink-500/20 text-slate-600 cursor-not-allowed'
          }`}
        >
          <Send size={15} />
        </button>
      </div>

      {/* Hint */}
      <p className="text-[9px] text-slate-600 mt-1.5 text-center">
        Paste Excel data • Upload files • Ask questions naturally
      </p>
    </div>
  );
}
