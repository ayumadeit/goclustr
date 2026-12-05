import React, { useState } from 'react';
import {
  Image,
  Video,
  Music,
  FileText,
  Archive,
  Code2,
  Folder,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { CategoryName, ScannedFile } from '../types/clustr';
import { formatBytes } from '../lib/format';

export function getCategoryIcon(category: CategoryName) {
  switch (category) {
    case 'Images':
      return Image;
    case 'Videos':
      return Video;
    case 'Audio':
      return Music;
    case 'Documents':
      return FileText;
    case 'Archives':
      return Archive;
    case 'Code':
      return Code2;
    case 'Others':
    default:
      return Folder;
  }
}

interface CategoryCardProps {
  category: CategoryName;
  fileCount: number;
  totalSize: number;
  percentage?: number;
  files?: ScannedFile[];
  expandable?: boolean;
  onInspect?: () => void;
}

export const CategoryCard: React.FC<CategoryCardProps> = ({
  category,
  fileCount,
  totalSize,
  percentage,
  files = [],
  expandable = false,
  onInspect,
}) => {
  const [expanded, setExpanded] = useState(false);
  const Icon = getCategoryIcon(category);

  return (
    <div className="bg-[#151A21] border border-[#262D36] rounded-xl p-4 transition-colors hover:border-[#334155]">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-lg bg-[#1B222B] border border-[#262D36] flex items-center justify-center shrink-0">
            <Icon className="w-5 h-5 text-[#F97316]" />
          </div>
          <div className="min-w-0">
            <div className="text-sm font-semibold text-[#F8FAFC] truncate">
              {category}
            </div>
            <div className="text-xs text-[#94A3B8]">
              {fileCount} {fileCount === 1 ? 'file' : 'files'} · {formatBytes(totalSize)}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {typeof percentage === 'number' && (
            <span className="text-xs font-medium px-2 py-1 rounded-md bg-[#1B222B] text-[#94A3B8] border border-[#262D36]">
              {percentage.toFixed(1)}%
            </span>
          )}
          {expandable && files.length > 0 && (
            <button
              type="button"
              onClick={() => setExpanded((prev) => !prev)}
              className="p-1.5 rounded-lg bg-[#1B222B] hover:bg-[#262D36] text-[#94A3B8] hover:text-[#F8FAFC] border border-[#262D36] transition-colors cursor-pointer"
              aria-label={`Toggle ${category} files`}
            >
              {expanded ? (
                <ChevronUp className="w-4 h-4" />
              ) : (
                <ChevronDown className="w-4 h-4" />
              )}
            </button>
          )}
          {onInspect && (
            <button
              type="button"
              onClick={onInspect}
              className="px-2.5 py-1.5 rounded-lg bg-[#1B222B] hover:bg-[#262D36] text-xs font-medium text-[#F8FAFC] border border-[#262D36] transition-colors cursor-pointer"
            >
              Inspect
            </button>
          )}
        </div>
      </div>

      {expandable && expanded && files.length > 0 && (
        <div className="mt-3 pt-3 border-t border-[#262D36] space-y-1.5 max-h-44 overflow-y-auto">
          {files.map((file) => (
            <div
              key={file.path}
              className="flex items-center justify-between text-xs px-2.5 py-1.5 rounded-md bg-[#101318] border border-[#262D36]/60"
            >
              <span className="text-[#F8FAFC] truncate mr-3">{file.name}</span>
              <span className="text-[#94A3B8] shrink-0">{formatBytes(file.size)}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
