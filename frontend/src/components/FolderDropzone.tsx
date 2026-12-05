import React, { useState } from 'react';
import { FolderOpen, UploadCloud } from 'lucide-react';

interface FolderDropzoneProps {
  directory: string;
  onDirectoryChange: (dir: string) => void;
  onSelectFolder: () => void;
}

export const FolderDropzone: React.FC<FolderDropzoneProps> = ({
  directory,
  onDirectoryChange,
  onSelectFolder,
}) => {
  const [dragging, setDragging] = useState(false);

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragging(false);
    const items = e.dataTransfer.files;
    if (items && items.length > 0) {
      const first = items[0] as File & { path?: string };
      if (first.path) {
        onDirectoryChange(first.path);
      }
    }
  };

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        setDragging(true);
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={handleDrop}
      className={`rounded-xl border-2 border-dashed p-6 transition-colors ${
        dragging
          ? 'border-[#F97316] bg-[#F97316]/5'
          : 'border-[#262D36] bg-[#151A21]'
      }`}
    >
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-[#1B222B] border border-[#262D36] flex items-center justify-center shrink-0">
            <UploadCloud className="w-6 h-6 text-[#F97316]" />
          </div>
          <div>
            <div className="text-sm font-semibold text-[#F8FAFC]">
              Drop a folder here or select a directory
            </div>
            <div className="text-xs text-[#94A3B8] mt-1">
              CLUSTR scans safely without deleting files or following symlinks.
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={onSelectFolder}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#1B222B] hover:bg-[#262D36] text-sm font-medium text-[#F8FAFC] border border-[#262D36] transition-colors shrink-0 cursor-pointer"
        >
          <FolderOpen className="w-4 h-4 text-[#F97316]" />
          Select Folder
        </button>
      </div>

      <div className="mt-4">
        <label className="block text-[11px] font-medium text-[#94A3B8] uppercase tracking-wider mb-1.5">
          Selected Directory Path
        </label>
        <input
          type="text"
          value={directory}
          onChange={(e) => onDirectoryChange(e.target.value)}
          placeholder="C:\Users\Ayush\Downloads"
          className="w-full px-3.5 py-2 rounded-lg bg-[#0B0D10] border border-[#262D36] focus:border-[#F97316] focus:outline-none text-sm font-mono text-[#F8FAFC]"
        />
      </div>
    </div>
  );
};
