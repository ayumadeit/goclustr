import React, { useState } from 'react';
import {
  ScanSearch,
  Play,
  Eye,
  CheckCircle2,
  RotateCcw,
  ShieldAlert,
} from 'lucide-react';
import { Header } from '../components/Header';
import { FolderDropzone } from '../components/FolderDropzone';
import { CategoryCard } from '../components/CategoryCard';
import { ProgressPanel } from '../components/ProgressPanel';
import { ConfirmationDialog } from '../components/ConfirmationDialog';
import {
  organizeFiles,
  previewOrganization,
  scanDirectory,
  undoOperation,
} from '../services/organizer';
import { selectFolderDialog } from '../services/tauri';
import { OrganizeResult, ScanResult } from '../types/clustr';
import { formatBytes, formatDuration } from '../lib/format';

interface OrganizerProps {
  directory: string;
  onDirectoryChange: (dir: string) => void;
  onNotify: (title: string, description?: string, variant?: 'success' | 'info' | 'warning') => void;
}

export const Organizer: React.FC<OrganizerProps> = ({
  directory,
  onDirectoryChange,
  onNotify,
}) => {
  const [recursive, setRecursive] = useState(false);
  const [dryRun, setDryRun] = useState(true);
  const [scanning, setScanning] = useState(false);
  const [scanResult, setScanResult] = useState<ScanResult | null>(null);
  const [organizing, setOrganizing] = useState(false);
  const [progress, setProgress] = useState({ completed: 0, total: 0, file: '', category: '' });
  const [organizeResult, setOrganizeResult] = useState<OrganizeResult | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);

  const handleSelectFolder = async () => {
    const selected = await selectFolderDialog();
    if (selected) {
      onDirectoryChange(selected);
      onNotify('Folder selected', selected, 'info');
    } else {
      onNotify(
        'Demo Mode',
        'Native folder picker is available in the Tauri desktop shell. You can edit the path directly.',
        'info'
      );
    }
  };

  const handleScan = async () => {
    if (!directory.trim()) {
      onNotify('Directory required', 'Please enter or select a folder path.', 'warning');
      return;
    }
    setScanning(true);
    setOrganizeResult(null);
    try {
      const res = await scanDirectory(directory, recursive);
      setScanResult(res);
      onNotify(
        'Scan complete',
        `Found ${res.totalFiles} files (${formatBytes(res.totalSize)})`,
        'success'
      );
    } finally {
      setScanning(false);
    }
  };

  const handlePreview = async () => {
    setOrganizing(true);
    try {
      const res = await previewOrganization({
        directory,
        dryRun: true,
        recursive,
      });
      setOrganizeResult(res);
      onNotify('Dry-run preview ready', 'No files were moved.', 'info');
    } finally {
      setOrganizing(false);
    }
  };

  const executeOrganize = async () => {
    setConfirmOpen(false);
    setOrganizing(true);
    const total = scanResult?.totalFiles ?? 10;
    setProgress({ completed: 0, total, file: 'Initializing...', category: 'Preparing' });

    const files = scanResult?.categories.flatMap((c) => c.files) ?? [];
    for (let i = 0; i < files.length; i++) {
      setProgress({
        completed: i + 1,
        total: files.length,
        file: files[i].name,
        category: files[i].category,
      });
      await new Promise((r) => setTimeout(r, 60));
    }

    try {
      const res = await organizeFiles({ directory, dryRun, recursive });
      setOrganizeResult(res);
      onNotify(
        dryRun ? 'Dry-run complete' : 'Organization complete',
        `${res.filesOrganized} files processed in ${formatDuration(res.durationMs)}`,
        'success'
      );
    } finally {
      setOrganizing(false);
    }
  };

  const handleUndo = async () => {
    if (!organizeResult?.undoAvailable) return;
    const res = await undoOperation(organizeResult.operationId);
    setOrganizeResult(null);
    onNotify('Undo complete', `Restored ${res.restoredCount} files.`, 'success');
  };

  return (
    <div className="space-y-6">
      <Header
        title="Organizer"
        subtitle="Scan a directory, preview categorized moves, and organize safely."
      />

      <FolderDropzone
        directory={directory}
        onDirectoryChange={onDirectoryChange}
        onSelectFolder={handleSelectFolder}
      />

      {/* Controls Bar */}
      <div className="bg-[#151A21] border border-[#262D36] rounded-xl p-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-6">
          <label className="inline-flex items-center gap-2.5 text-sm text-[#F8FAFC] cursor-pointer">
            <input
              type="checkbox"
              checked={recursive}
              onChange={(e) => setRecursive(e.target.checked)}
              className="w-4 h-4 accent-[#F97316] rounded cursor-pointer"
            />
            <span>Recursive scanning</span>
          </label>

          <label className="inline-flex items-center gap-2.5 text-sm text-[#F8FAFC] cursor-pointer">
            <input
              type="checkbox"
              checked={dryRun}
              onChange={(e) => setDryRun(e.target.checked)}
              className="w-4 h-4 accent-[#F97316] rounded cursor-pointer"
            />
            <span>Dry Run mode</span>
          </label>

          {dryRun && (
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-[#F97316]/10 text-[#F97316] border border-[#F97316]/30">
              <ShieldAlert className="w-3.5 h-3.5" />
              No files will be moved
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={handleScan}
            disabled={scanning || organizing}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#1B222B] hover:bg-[#262D36] text-sm font-medium text-[#F8FAFC] border border-[#262D36] transition-colors disabled:opacity-50 cursor-pointer"
          >
            <ScanSearch className="w-4 h-4 text-[#F97316]" />
            {scanning ? 'Scanning...' : 'Scan'}
          </button>

          <button
            type="button"
            onClick={handlePreview}
            disabled={!scanResult || organizing}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#1B222B] hover:bg-[#262D36] text-sm font-medium text-[#F8FAFC] border border-[#262D36] transition-colors disabled:opacity-50 cursor-pointer"
          >
            <Eye className="w-4 h-4 text-[#94A3B8]" />
            Preview Organization
          </button>

          <button
            type="button"
            onClick={() => (dryRun ? executeOrganize() : setConfirmOpen(true))}
            disabled={!scanResult || organizing}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#F97316] hover:bg-[#FB923C] text-sm font-semibold text-[#0B0D10] transition-colors disabled:opacity-50 cursor-pointer"
          >
            <Play className="w-4 h-4" />
            Organize Now
          </button>
        </div>
      </div>

      {/* Live Progress */}
      {organizing && (
        <ProgressPanel
          completed={progress.completed}
          total={progress.total}
          currentFile={progress.file}
          currentCategory={progress.category}
        />
      )}

      {/* Completion Summary */}
      {organizeResult && !organizing && (
        <div className="bg-[#151A21] border border-[#22C55E]/40 rounded-xl p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <CheckCircle2 className="w-6 h-6 text-[#22C55E]" />
              <div>
                <h3 className="text-base font-semibold text-[#F8FAFC]">
                  {organizeResult.dryRun
                    ? 'Dry-Run Preview Complete'
                    : 'Organization Complete'}
                </h3>
                <p className="text-xs text-[#94A3B8]">
                  {organizeResult.dryRun
                    ? 'No files were modified on disk.'
                    : `Operation ${organizeResult.operationId} recorded in history.`}
                </p>
              </div>
            </div>

            {organizeResult.undoAvailable && (
              <button
                type="button"
                onClick={handleUndo}
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-[#1B222B] hover:bg-[#262D36] text-sm font-medium text-[#F8FAFC] border border-[#262D36] transition-colors cursor-pointer"
              >
                <RotateCcw className="w-4 h-4 text-[#F97316]" />
                Undo
              </button>
            )}
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-sm">
            <div className="bg-[#101318] border border-[#262D36] rounded-lg p-3">
              <div className="text-xs text-[#94A3B8]">Files Organized</div>
              <div className="font-semibold text-[#F8FAFC] mt-0.5">
                {organizeResult.filesOrganized}
              </div>
            </div>
            <div className="bg-[#101318] border border-[#262D36] rounded-lg p-3">
              <div className="text-xs text-[#94A3B8]">Folders Created</div>
              <div className="font-semibold text-[#F8FAFC] mt-0.5">
                {organizeResult.foldersCreated}
              </div>
            </div>
            <div className="bg-[#101318] border border-[#262D36] rounded-lg p-3">
              <div className="text-xs text-[#94A3B8]">Storage Processed</div>
              <div className="font-semibold text-[#F8FAFC] mt-0.5">
                {formatBytes(organizeResult.totalSize)}
              </div>
            </div>
            <div className="bg-[#101318] border border-[#262D36] rounded-lg p-3">
              <div className="text-xs text-[#94A3B8]">Time Taken</div>
              <div className="font-semibold text-[#F8FAFC] mt-0.5">
                {formatDuration(organizeResult.durationMs)}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Categorized Preview */}
      {scanResult && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-[#F8FAFC]">
              Categorized Preview ({scanResult.totalFiles} files ·{' '}
              {formatBytes(scanResult.totalSize)})
            </h3>
            <span className="text-xs text-[#94A3B8]">
              {scanResult.skippedCount} skipped
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {scanResult.categories.map((cat) => (
              <CategoryCard
                key={cat.category}
                category={cat.category}
                fileCount={cat.fileCount}
                totalSize={cat.totalSize}
                files={cat.files}
                expandable
              />
            ))}
          </div>
        </div>
      )}

      <ConfirmationDialog
        open={confirmOpen}
        title="Confirm File Organization"
        description={`CLUSTR will organize ${scanResult?.totalFiles ?? 0} files inside "${directory}" into category folders. Original files will never be deleted, and you can undo this operation afterward.`}
        confirmLabel="Organize Files"
        onConfirm={executeOrganize}
        onCancel={() => setConfirmOpen(false)}
      />
    </div>
  );
};
