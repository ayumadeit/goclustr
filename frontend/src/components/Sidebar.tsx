import React from 'react';
import {
  LayoutDashboard,
  FolderKanban,
  Tags,
  History,
  Settings,
  GitBranch,
  ExternalLink,
} from 'lucide-react';
import clustrLogo from '../assets/clustr-logo.png';
import { NavPage } from '../types/clustr';
import { openExternalUrl } from '../services/tauri';

interface SidebarProps {
  activePage: NavPage;
  onNavigate: (page: NavPage) => void;
}

const NAV_ITEMS: { id: NavPage; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'organizer', label: 'Organizer', icon: FolderKanban },
  { id: 'categories', label: 'Categories', icon: Tags },
  { id: 'history', label: 'Activity History', icon: History },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export const Sidebar: React.FC<SidebarProps> = ({ activePage, onNavigate }) => {
  return (
    <aside className="w-64 shrink-0 bg-[#101318] border-r border-[#262D36] flex flex-col justify-between min-h-screen select-none">
      <div>
        {/* Brand Header */}
        <div className="px-5 pt-6 pb-5 border-b border-[#262D36]/80">
          <div className="flex items-center gap-3">
            <img
              src={clustrLogo}
              alt="CLUSTR Logo"
              className="w-10 h-10 object-contain shrink-0"
            />
            <div>
              <div className="text-base font-bold tracking-tight text-[#F8FAFC]">
                CLUSTR
              </div>
              <div className="text-[10px] font-semibold tracking-widest text-[#94A3B8] uppercase">
                FILE ORGANIZATION ENGINE
              </div>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="px-3 py-4 space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activePage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-[#1B222B] text-[#F8FAFC] border border-[#262D36]'
                    : 'text-[#94A3B8] hover:text-[#F8FAFC] hover:bg-[#151A21] border border-transparent'
                }`}
              >
                <Icon
                  className={`w-4 h-4 shrink-0 ${
                    isActive ? 'text-[#F97316]' : 'text-[#94A3B8]'
                  }`}
                />
                <span>{item.label}</span>
                {isActive && (
                  <span className="ml-auto w-1.5 h-1.5 rounded-full bg-[#F97316]" />
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Creator Footer */}
      <div className="p-4 border-t border-[#262D36]/80 space-y-3">
        <div className="bg-[#151A21] border border-[#262D36] rounded-xl p-3">
          <div className="flex items-center gap-2.5 mb-2.5">
            <div className="w-8 h-8 rounded-full bg-[#1B222B] border border-[#262D36] flex items-center justify-center text-xs font-semibold text-[#F97316]">
              AA
            </div>
            <div className="min-w-0">
              <div className="text-xs font-semibold text-[#F8FAFC] truncate">
                Ayush Anand
              </div>
              <div className="text-[11px] text-[#94A3B8]">
                Built by the creator
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => openExternalUrl('https://www.linkedin.com/in/ayush-linked/')}
              className="flex-1 inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#1B222B] hover:bg-[#262D36] text-xs font-medium text-[#F8FAFC] border border-[#262D36] transition-colors cursor-pointer"
            >
              <span>Follow Creator</span>
              <ExternalLink className="w-3 h-3 text-[#94A3B8]" />
            </button>
            <button
              type="button"
              aria-label="Open CLUSTR GitHub Repository"
              onClick={() => openExternalUrl('https://github.com/ayumadeit/CLUSTR')}
              className="p-1.5 rounded-lg bg-[#1B222B] hover:bg-[#262D36] text-[#94A3B8] hover:text-[#F8FAFC] border border-[#262D36] transition-colors cursor-pointer"
            >
              <GitBranch className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="flex items-center justify-between px-1 text-[11px] text-[#94A3B8]">
          <span>CLUSTR Desktop</span>
          <span>v0.1.0</span>
        </div>
      </div>
    </aside>
  );
};
