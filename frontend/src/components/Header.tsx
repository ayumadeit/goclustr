import React from 'react';
import { Cpu } from 'lucide-react';
import { isTauriAvailable } from '../services/tauri';

interface HeaderProps {
  title: string;
  subtitle?: string;
  rightSlot?: React.ReactNode;
}

export const Header: React.FC<HeaderProps> = ({ title, subtitle, rightSlot }) => {
  const connected = isTauriAvailable();

  return (
    <header className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-[#262D36]/80">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-[#F8FAFC]">
          {title}
        </h1>
        {subtitle && (
          <p className="text-sm text-[#94A3B8] mt-1">{subtitle}</p>
        )}
      </div>

      <div className="flex items-center gap-3">
        <div
          className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium border ${
            connected
              ? 'bg-[#22C55E]/10 text-[#22C55E] border-[#22C55E]/30'
              : 'bg-[#151A21] text-[#94A3B8] border-[#262D36]'
          }`}
        >
          <Cpu className="w-3.5 h-3.5" />
          <span>{connected ? 'Rust Engine Connected' : 'Demo Mode (Preview)'}</span>
        </div>
        {rightSlot}
      </div>
    </header>
  );
};
