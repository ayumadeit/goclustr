import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Sidebar } from './components/Sidebar';
import { Overview } from './pages/Overview';
import { Organizer } from './pages/Organizer';
import { Categories } from './pages/Categories';
import { History } from './pages/History';
import { Settings } from './pages/Settings';
import { ClustrSettings, NavPage, ToastMessage } from './types/clustr';

export function App() {
  const [activePage, setActivePage] = useState<NavPage>('overview');
  const [directory, setDirectory] = useState('C:\\Users\\Ayush\\Downloads');
  const [settings, setSettings] = useState<ClustrSettings>({
    defaultDirectory: 'C:\\Users\\Ayush\\Downloads',
    recursiveByDefault: false,
    skipHiddenFiles: true,
    duplicateHandling: 'rename',
    theme: 'dark',
  });
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const notify = (
    title: string,
    description?: string,
    variant: 'success' | 'info' | 'warning' = 'info'
  ) => {
    const id = `${Date.now()}-${Math.random()}`;
    setToasts((prev) => [...prev, { id, title, description, variant }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3500);
  };

  return (
    <div className="min-h-screen bg-[#0B0D10] text-[#F8FAFC] flex">
      <Sidebar activePage={activePage} onNavigate={setActivePage} />

      <main className="flex-1 min-w-0 p-6 lg:p-8 overflow-y-auto">
        <div className="max-w-6xl mx-auto">
          <AnimatePresence mode="wait">
            <motion.div
              key={activePage}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.18 }}
            >
              {activePage === 'overview' && (
                <Overview
                  onNavigate={setActivePage}
                  onQuickSelectFolder={setDirectory}
                />
              )}
              {activePage === 'organizer' && (
                <Organizer
                  directory={directory}
                  onDirectoryChange={setDirectory}
                  onNotify={notify}
                />
              )}
              {activePage === 'categories' && <Categories />}
              {activePage === 'history' && <History onNotify={notify} />}
              {activePage === 'settings' && (
                <Settings
                  settings={settings}
                  onUpdateSettings={setSettings}
                  onNotify={notify}
                />
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </main>

      {/* Toast Notifications */}
      <div className="fixed bottom-5 right-5 z-50 space-y-2 max-w-sm">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`px-4 py-3 rounded-xl border bg-[#151A21] shadow-lg ${
              toast.variant === 'success'
                ? 'border-[#22C55E]/40'
                : toast.variant === 'warning'
                ? 'border-[#F97316]/40'
                : 'border-[#262D36]'
            }`}
          >
            <div className="text-xs font-semibold text-[#F8FAFC]">
              {toast.title}
            </div>
            {toast.description && (
              <div className="text-xs text-[#94A3B8] mt-0.5">
                {toast.description}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

export default App;
