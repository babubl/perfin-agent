// ─── Universal Data Parser ───
// Parses any input: Excel paste, CSV, typed text, JSON, file upload.
// Uses AI for messy data, rule-based for structured data.

import { aiChat } from './ai';
import { PARSE_PROMPT } from '@/config/prompts';
import { generateId } from '@/utils/formatters';

/**
 * Parse raw text input (paste, typed, or extracted from file) into structured data.
 * Uses AI to handle any format.
 */
export async function parseFinancialData(rawText) {
  if (!rawText || !rawText.trim()) {
    throw new Error('No data provided');
  }

  // If it's already JSON, parse directly
  const trimmed = rawText.trim();
  if (trimmed.startsWith('{') || trimmed.startsWith('[')) {
    try {
      const parsed = JSON.parse(trimmed);
      if (parsed.assets || parsed.profile) return addIds(parsed);
    } catch {} // Not valid JSON, continue to AI parsing
  }

  // Use AI to parse messy data
  const response = await aiChat(PARSE_PROMPT, [
    { role: 'user', content: rawText }
  ], 3000);

  // Clean and parse the JSON response
  const cleaned = response.replace(/```json\s*/g, '').replace(/```\s*/g, '').trim();
  
  // Find the JSON object in the response
  const jsonStart = cleaned.indexOf('{');
  const jsonEnd = cleaned.lastIndexOf('}');
  if (jsonStart === -1 || jsonEnd === -1) {
    throw new Error('AI did not return valid data. Try pasting your data in a simpler format.');
  }

  const parsed = JSON.parse(cleaned.slice(jsonStart, jsonEnd + 1));
  return addIds(parsed);
}

/**
 * Read uploaded file and extract text content
 */
export async function readFileAsText(file) {
  const ext = file.name.split('.').pop().toLowerCase();

  if (ext === 'json') {
    return new Promise((resolve, reject) => {
      const r = new FileReader();
      r.onload = (e) => resolve(e.target.result);
      r.onerror = () => reject(new Error('Failed to read file'));
      r.readAsText(file);
    });
  }

  if (ext === 'csv' || ext === 'tsv' || ext === 'txt') {
    return new Promise((resolve, reject) => {
      const r = new FileReader();
      r.onload = (e) => resolve(e.target.result);
      r.onerror = () => reject(new Error('Failed to read file'));
      r.readAsText(file);
    });
  }

  if (ext === 'xlsx' || ext === 'xls') {
    // Load SheetJS dynamically
    if (!window.XLSX) {
      await new Promise((resolve, reject) => {
        const s = document.createElement('script');
        s.src = 'https://cdn.sheetjs.com/xlsx-0.20.1/package/dist/xlsx.full.min.js';
        s.onload = resolve;
        s.onerror = () => reject(new Error('Failed to load Excel parser'));
        document.head.appendChild(s);
      });
    }

    return new Promise((resolve, reject) => {
      const r = new FileReader();
      r.onload = (e) => {
        try {
          const wb = window.XLSX.read(e.target.result, { type: 'array' });
          let text = '';
          wb.SheetNames.forEach((name) => {
            const csv = window.XLSX.utils.sheet_to_csv(wb.Sheets[name]);
            text += `--- Sheet: ${name} ---\n${csv}\n\n`;
          });
          resolve(text);
        } catch { reject(new Error('Failed to parse Excel file')); }
      };
      r.onerror = () => reject(new Error('Failed to read file'));
      r.readAsArrayBuffer(file);
    });
  }

  throw new Error(`Unsupported file type: .${ext}`);
}

function addIds(parsed) {
  if (parsed.assets) {
    parsed.assets = parsed.assets.map((a, i) => ({ ...a, id: a.id || generateId() + i }));
  }
  if (parsed.liabilities) {
    parsed.liabilities = parsed.liabilities.map((l, i) => ({ ...l, id: l.id || generateId() + i }));
  }
  if (parsed.goals) {
    parsed.goals = parsed.goals.map((g, i) => ({ ...g, id: g.id || generateId() + i }));
  }
  return parsed;
}
