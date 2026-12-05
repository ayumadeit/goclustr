import React from 'react';
import { Loader2 } from 'lucide-react';

interface ProgressPanelProps {
  completed: number;
  total: number;
  currentFile: string;
  currentCategory: string;
}

export const ProgressPanel: React.FC<ProgressPanelProps> = ({
  completed,
  total,
  currentFile,
  currentCategory,
}) => {
  const pct = total > 0 ? Math.round((completed / total) * 100) : 0;
  const remaining = Math.max(0, total - completed);

  return (
    <div className="bg-[#151A21] border border-[#262D36] rounded-xl p-6 space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <Loader2 className="w-4 h-4 text-[#F97316] animate-spin" />
          <span className="text-sm font-semibold text-[#F8FAFC]">
            Organizing files...
          </span>
        </div>
        <span className="text-xs font-mono text-[#94A3B8]">
          {pct}% ({completed}/{total})
        </span>
      </div>

      <div className="w-full h-2.5 rounded-full bg-[#0B0D10] border border-[#262D36] overflow-hidden">
        <div
          className="h-full bg-[#F97316] transition-all duration-150"
          style={{ width: `${pct}%` }}
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
        <div className="bg-[#101318] border border-[#262D36] rounded-lg p-3">
          <div className="text-[#94A3B8]">Current File</div>
          <div className="text-[#F8FAFC] font-mono truncate mt-0.5">
            {currentFile || 'Preparing...'}
          </div>
        </div>
        <div className="bg-[#101318] border border-[#262D36] rounded-lg p-3">
          <div className="text-[#94A3B8]">Active Category</div>
          <div className="text-[#F97316] font-medium mt-0.5">
            {currentCategory || '—'}
          </div>
        </div>
        <div className="bg-[#101318] border border-[#262D36] rounded-lg p-3">
          <div className="text-[#94A3B8]">Remaining</div>
          <div className="text-[#F8FAFC] font-medium mt-0.5">
            {remaining} {remaining === 1 ? 'file' : 'files'}
          </div>
        </div>
      </div>
    </div>
  );
};
