import React, { useEffect, useState } from 'react';
import { Search } from 'lucide-react';
import { Header } from '../components/Header';
import { ActivityTable } from '../components/ActivityTable';
import { getHistory, undoOperation } from '../services/organizer';
import { OperationRecord } from '../types/clustr';
import { formatBytes, formatTimestamp } from '../lib/format';

interface HistoryProps {
  onNotify: (title: string, description?: string, variant?: 'success' | 'info' | 'warning') => void;
}

export const History: React.FC<HistoryProps> = ({ onNotify }) => {
  const [operations, setOperations] = useState<OperationRecord[]>([]);
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'Completed' | 'Dry Run' | 'Undone'>('ALL');
  const [selected, setSelected] = useState<OperationRecord | null>(null);

  useEffect(() => {
    getHistory().then(setOperations);
  }, []);

  const handleUndo = async (operationId: string) => {
    const res = await undoOperation(operationId);
    setOperations((prev) =>
      prev.map((op) =>
        op.id === operationId
          ? { ...op, status: 'Undone', undoAvailable: false }
          : op
      )
    );
    onNotify('Operation undone', `Restored ${res.restoredCount} files.`, 'success');
  };

  const filtered = operations.filter((op) => {
    const matchesStatus = statusFilter === 'ALL' || op.status === statusFilter;
    const q = query.trim().toLowerCase();
    const matchesQuery =
      !q ||
      op.operationName.toLowerCase().includes(q) ||
      op.directory.toLowerCase().includes(q) ||
      op.id.toLowerCase().includes(q);
    return matchesStatus && matchesQuery;
  });

  return (
    <div className="space-y-6">
      <Header
        title="Activity History"
        subtitle="Review past organization runs and safely reverse eligible operations."
      />

      {/* Search & Filter */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-[#94A3B8] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by operation, directory, or ID..."
            className="w-full pl-9 pr-3.5 py-2 rounded-lg bg-[#151A21] border border-[#262D36] focus:border-[#F97316] focus:outline-none text-sm text-[#F8FAFC]"
          />
        </div>

        <div className="flex items-center gap-2">
          {(['ALL', 'Completed', 'Dry Run', 'Undone'] as const).map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => setStatusFilter(status)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                statusFilter === status
                  ? 'bg-[#1B222B] text-[#F97316] border-[#F97316]/40'
                  : 'bg-[#151A21] text-[#94A3B8] border-[#262D36] hover:text-[#F8FAFC]'
              }`}
            >
              {status}
            </button>
          ))}
        </div>
      </div>

      <ActivityTable
        operations={filtered}
        onUndo={handleUndo}
        onSelect={setSelected}
      />

      {selected && (
        <div className="bg-[#151A21] border border-[#262D36] rounded-xl p-5 space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-semibold text-[#F8FAFC]">
                {selected.operationName}
              </h3>
              <p className="text-xs text-[#94A3B8] font-mono">{selected.id}</p>
            </div>
            <button
              type="button"
              onClick={() => setSelected(null)}
              className="text-xs text-[#94A3B8] hover:text-[#F8FAFC] cursor-pointer"
            >
              Close
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
            <div className="bg-[#101318] border border-[#262D36] rounded-lg p-3">
              <div className="text-[#94A3B8]">Directory</div>
              <div className="text-[#F8FAFC] font-mono truncate mt-0.5">
                {selected.directory}
              </div>
            </div>
            <div className="bg-[#101318] border border-[#262D36] rounded-lg p-3">
              <div className="text-[#94A3B8]">Files Moved</div>
              <div className="text-[#F8FAFC] font-semibold mt-0.5">
                {selected.filesMoved}
              </div>
            </div>
            <div className="bg-[#101318] border border-[#262D36] rounded-lg p-3">
              <div className="text-[#94A3B8]">Total Size</div>
              <div className="text-[#F8FAFC] font-semibold mt-0.5">
                {formatBytes(selected.totalSize)}
              </div>
            </div>
            <div className="bg-[#101318] border border-[#262D36] rounded-lg p-3">
              <div className="text-[#94A3B8]">Timestamp</div>
              <div className="text-[#F8FAFC] mt-0.5">
                {formatTimestamp(selected.timestamp)}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
