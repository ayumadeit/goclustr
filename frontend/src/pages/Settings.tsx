import React from 'react';
import { GitBranch, ExternalLink, Save } from 'lucide-react';
import { Header } from '../components/Header';
import { ClustrSettings } from '../types/clustr';
import { openExternalUrl } from '../services/tauri';

interface SettingsProps {
  settings: ClustrSettings;
  onUpdateSettings: (next: ClustrSettings) => void;
  onNotify: (title: string, description?: string, variant?: 'success' | 'info' | 'warning') => void;
}

export const Settings: React.FC<SettingsProps> = ({
  settings,
  onUpdateSettings,
  onNotify,
}) => {
  const handleSave = () => {
    onNotify('Settings saved', 'Your CLUSTR preferences have been updated.', 'success');
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <Header
        title="Settings"
        subtitle="Configure default scanning, safety, and appearance preferences."
        rightSlot={
          <button
            type="button"
            onClick={handleSave}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#F97316] hover:bg-[#FB923C] text-sm font-semibold text-[#0B0D10] transition-colors cursor-pointer"
          >
            <Save className="w-4 h-4" />
            Save Preferences
          </button>
        }
      />

      <div className="bg-[#151A21] border border-[#262D36] rounded-xl p-5 space-y-5">
        <div>
          <label className="block text-sm font-medium text-[#F8FAFC] mb-1.5">
            Default Organization Directory
          </label>
          <input
            type="text"
            value={settings.defaultDirectory}
            onChange={(e) =>
              onUpdateSettings({ ...settings, defaultDirectory: e.target.value })
            }
            className="w-full px-3.5 py-2 rounded-lg bg-[#0B0D10] border border-[#262D36] focus:border-[#F97316] focus:outline-none text-sm font-mono text-[#F8FAFC]"
          />
        </div>

        <div className="flex items-center justify-between pt-2 border-t border-[#262D36]">
          <div>
            <div className="text-sm font-medium text-[#F8FAFC]">
              Recursive Scanning by Default
            </div>
            <div className="text-xs text-[#94A3B8]">
              Include nested subdirectories when scanning folders.
            </div>
          </div>
          <input
            type="checkbox"
            checked={settings.recursiveByDefault}
            onChange={(e) =>
              onUpdateSettings({
                ...settings,
                recursiveByDefault: e.target.checked,
              })
            }
            className="w-4 h-4 accent-[#F97316] cursor-pointer"
          />
        </div>

        <div className="flex items-center justify-between pt-2 border-t border-[#262D36]">
          <div>
            <div className="text-sm font-medium text-[#F8FAFC]">
              Skip Hidden Files
            </div>
            <div className="text-xs text-[#94A3B8]">
              Ignore dotfiles and hidden system folders.
            </div>
          </div>
          <input
            type="checkbox"
            checked={settings.skipHiddenFiles}
            onChange={(e) =>
              onUpdateSettings({ ...settings, skipHiddenFiles: e.target.checked })
            }
            className="w-4 h-4 accent-[#F97316] cursor-pointer"
          />
        </div>

        <div className="flex items-center justify-between pt-2 border-t border-[#262D36]">
          <div>
            <div className="text-sm font-medium text-[#F8FAFC]">
              Duplicate Filename Handling
            </div>
            <div className="text-xs text-[#94A3B8]">
              Never overwrite existing files; append a counter or skip.
            </div>
          </div>
          <select
            value={settings.duplicateHandling}
            onChange={(e) =>
              onUpdateSettings({
                ...settings,
                duplicateHandling: e.target.value as 'rename' | 'skip',
              })
            }
            className="px-3 py-1.5 rounded-lg bg-[#0B0D10] border border-[#262D36] text-sm text-[#F8FAFC]"
          >
            <option value="rename">Auto-rename (recommended)</option>
            <option value="skip">Skip duplicate</option>
          </select>
        </div>

        <div className="flex items-center justify-between pt-2 border-t border-[#262D36]">
          <div>
            <div className="text-sm font-medium text-[#F8FAFC]">Theme</div>
            <div className="text-xs text-[#94A3B8]">
              CLUSTR is tuned for a low-glare Windows 11 dark interface.
            </div>
          </div>
          <select
            value={settings.theme}
            onChange={(e) =>
              onUpdateSettings({
                ...settings,
                theme: e.target.value as 'dark' | 'system',
              })
            }
            className="px-3 py-1.5 rounded-lg bg-[#0B0D10] border border-[#262D36] text-sm text-[#F8FAFC]"
          >
            <option value="dark">Dark (Default)</option>
            <option value="system">System</option>
          </select>
        </div>
      </div>

      {/* About & Creator Links */}
      <div className="bg-[#151A21] border border-[#262D36] rounded-xl p-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="text-sm font-semibold text-[#F8FAFC]">
            CLUSTR v0.1.0
          </div>
          <div className="text-xs text-[#94A3B8] mt-0.5">
            Created by Ayush Anand · Rust-powered file organization engine
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => openExternalUrl('https://www.linkedin.com/in/ayush-linked/')}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#1B222B] hover:bg-[#262D36] text-xs font-medium text-[#F8FAFC] border border-[#262D36] transition-colors cursor-pointer"
          >
            <span>Creator LinkedIn</span>
            <ExternalLink className="w-3.5 h-3.5 text-[#94A3B8]" />
          </button>
          <button
            type="button"
            onClick={() => openExternalUrl('https://github.com/ayumadeit/CLUSTR')}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#1B222B] hover:bg-[#262D36] text-xs font-medium text-[#F8FAFC] border border-[#262D36] transition-colors cursor-pointer"
          >
            <GitBranch className="w-3.5 h-3.5 text-[#F97316]" />
            <span>GitHub Repo</span>
          </button>
        </div>
      </div>
    </div>
  );
};
