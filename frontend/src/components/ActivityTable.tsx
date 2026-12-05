import React from 'react';
import { RotateCcw, CheckCircle2, Eye } from 'lucide-react';
import { OperationRecord } from '../types/clustr';
import { formatBytes, formatTimestamp } from '../lib/format';

interface ActivityTableProps {
  operations: OperationRecord[];
  onUndo?: (operationId: string) => void;
  onSelect?: (op: OperationRecord) => void;
  compact?: boolean;
}

export const ActivityTable: React.FC<ActivityTableProps> = ({
  operations,
  onUndo,
  onSelect,
  compact = false,
}) => {
  if (operations.length === 0) {
    return (
      <div className="bg-[#151A21] border border-[#262D36] rounded-xl p-8 text-center text-sm text-[#94A3B8]">
        No organization operations recorded yet.
      </div>
    );
  }

  return (
    <div className="bg-[#151A21] border border-[#262D36] rounded-xl overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-[#262D36] bg-[#101318] text-[11px] font-semibold uppercase tracking-wider text-[#94A3B8]">
              <th className="py-3 px-4">Operation</th>
              <th className="py-3 px-4">Directory</th>
              <th className="py-3 px-4">Files</th>
              {!compact && <th className="py-3 px-4">Size</th>}
              <th className="py-3 px-4">Timestamp</th>
              <th className="py-3 px-4">Status</th>
              {(onUndo || onSelect) && <th className="py-3 px-4 text-right">Actions</th>}
            </tr>
          </thead>
          <tbody className="divide-y divide-[#262D36]/70 text-sm">
            {operations.map((op) => (
              <tr
                key={op.id}
                className="hover:bg-[#1B222B]/60 transition-colors"
              >
                <td className="py-3 px-4">
                  <div className="font-medium text-[#F8FAFC]">{op.operationName}</div>
                  {!compact && (
                    <div className="text-xs text-[#94A3B8] font-mono">{op.id}</div>
                  )}
                </td>
                <td className="py-3 px-4 text-[#94A3B8] font-mono text-xs max-w-[220px] truncate">
                  {op.directory}
                </td>
                <td className="py-3 px-4 text-[#F8FAFC]">{op.filesMoved}</td>
                {!compact && (
                  <td className="py-3 px-4 text-[#94A3B8]">
                    {formatBytes(op.totalSize)}
                  </td>
                )}
                <td className="py-3 px-4 text-[#94A3B8] text-xs whitespace-nowrap">
                  {formatTimestamp(op.timestamp)}
                </td>
                <td className="py-3 px-4">
                  <span
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border ${
                      op.status === 'Completed'
                        ? 'bg-[#22C55E]/10 text-[#22C55E] border-[#22C55E]/30'
                        : op.status === 'Dry Run'
                        ? 'bg-[#F97316]/10 text-[#F97316] border-[#F97316]/30'
                        : 'bg-[#1B222B] text-[#94A3B8] border-[#262D36]'
                    }`}
                  >
                    <CheckCircle2 className="w-3 h-3" />
                    {op.status}
                  </span>
                </td>
                {(onUndo || onSelect) && (
                  <td className="py-3 px-4 text-right">
                    <div className="inline-flex items-center gap-2">
                      {onSelect && (
                        <button
                          type="button"
                          onClick={() => onSelect(op)}
                          className="p-1.5 rounded-lg bg-[#1B222B] hover:bg-[#262D36] text-[#94A3B8] hover:text-[#F8FAFC] border border-[#262D36] transition-colors cursor-pointer"
                          title="Inspect operation"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </button>
                      )}
                      {onUndo && op.undoAvailable && (
                        <button
                          type="button"
                          onClick={() => onUndo(op.id)}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#1B222B] hover:bg-[#262D36] text-xs font-medium text-[#F8FAFC] border border-[#262D36] transition-colors cursor-pointer"
                        >
                          <RotateCcw className="w-3 h-3 text-[#F97316]" />
                          Undo
                        </button>
                      )}
                    </div>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
