// ─── PerFin Agent — App Root ───
// Split layout: Chat (left) + Dashboard (right)
// Chat is the primary interface. Dashboard fills as agent learns.

import React, { useState } from 'react';
import { FinanceProvider } from '@/store/FinanceContext';
import ChatPanel from '@/components/chat/ChatPanel';
import DashboardPanel from '@/components/dashboard/DashboardPanel';
import SettingsModal from '@/components/shared/SettingsModal';

export default function App() {
  return (
    <FinanceProvider>
      <AppShell />
    </FinanceProvider>
  );
}

function AppShell() {
  const [settingsOpen, setSettingsOpen] = useState(false);

  return (
    <div className="h-screen flex overflow-hidden bg-ink-950">
      {/* Left — Chat (primary) */}
      <div className="w-full lg:w-[55%] xl:w-[50%] h-full border-r border-ink-500/20 flex flex-col">
        <ChatPanel onOpenSettings={() => setSettingsOpen(true)} />
      </div>

      {/* Right — Dashboard (fills as data arrives) */}
      <div className="hidden lg:flex lg:w-[45%] xl:w-[50%] h-full flex-col bg-ink-900/30">
        <DashboardPanel />
      </div>

      {/* Settings */}
      <SettingsModal isOpen={settingsOpen} onClose={() => setSettingsOpen(false)} />
    </div>
  );
}
