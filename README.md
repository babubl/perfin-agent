# PerFin Agent

**Artha** — an AI-powered personal finance agent for Indian households.

## What It Is

A conversation-first financial advisor. You talk to Artha, it understands your finances, builds your dashboard live, and proactively tells you what to fix.

No forms. No manual data entry. Just paste your Excel data, upload a file, or describe your finances in plain text.

## How It Works

1. Open the app → Artha greets you
2. Paste your investment data (any format — Excel, CSV, messy text)
3. Artha parses it, shows a summary, analyzes risks
4. Dashboard builds live on the right panel
5. Ask questions: "Can I retire at 50?", "What if I prepay ₹5L?"
6. Artha answers using YOUR actual numbers

## AI Provider

**Default: Puter.js (free, no API key)**
- Uses GPT-4o through Puter's proxy
- User authenticates via Puter popup (one-time)
- No cost to you or your users

**Optional: Bring your own key**
- Anthropic (Claude) — console.anthropic.com
- OpenAI (GPT-4o) — platform.openai.com
- Switch in Settings (⚙️)

## Tech Stack

- React 18 + Vite + TailwindCSS
- Puter.js for free AI
- SheetJS for Excel parsing
- localStorage for persistence
- GitHub Pages deployment

## Setup

```bash
npm install
npm run dev
```

## Deploy

Push to GitHub, enable Pages with GitHub Actions.
Live at: `https://babubl.github.io/perfin-agent/`

## Author

Built by [Babu Balasubramanian](https://babu-portfolio.lovable.app/)
