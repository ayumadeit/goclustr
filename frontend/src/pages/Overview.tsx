import React, { useEffect, useState } from 'react';
import {
  Files,
  FolderCheck,
  Tags,
  HardDrive,
  ArrowRight,
  FolderOpen,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import clustrLogo from '../assets/clustr-logo.png';
import { Header } from '../components/Header';
import { StatCard } from '../components/StatCard';
import { ActivityTable } from '../components/ActivityTable';
import { getHistory, getStatistics } from '../services/organizer';
import { DashboardStats, NavPage, OperationRecord } from '../types/clustr';
import { formatBytes } from '../lib/format';

interface OverviewProps {
  onNavigate: (page: NavPage) => void;
  onQuickSelectFolder: (dir: string) => void;
}

export const Overview: React.FC<OverviewProps> = ({
  onNavigate,
  onQuickSelectFolder,
}) => {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [recentOps, setRecentOps] = useState<OperationRecord[]>([]);

  useEffect(() => {
    getStatistics().then(setStats);
    getHistory().then((ops) => setRecentOps(ops.slice(0, 5)));
  }, []);

  return (
    <div className="space-y-6">
      <Header
        title="Good evening."
        subtitle="Let's get your files in order."
        rightSlot={
          <button
            type="button"
            onClick={() => onNavigate('organizer')}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#F97316] hover:bg-[#FB923C] text-sm font-semibold text-[#0B0D10] transition-colors cursor-pointer"
          >
            <span>Organize Files</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        }
      />

      {/* Welcome / Quick Action Banner */}
      <div className="bg-[#151A21] border border-[#262D36] rounded-xl p-6 flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="flex items-center gap-5">
          <img
            src={clustrLogo}
            alt="CLUSTR"
            className="w-20 h-20 object-contain shrink-0"
          />
          <div>
            <h2 className="text-lg font-semibold text-[#F8FAFC]">
              Your files. In their place.
            </h2>
            <p className="text-sm text-[#94A3B8] mt-1 max-w-xl">
              Scan messy directories, preview every move with dry-run mode, and
              reverse any operation safely with built-in undo.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            onQuickSelectFolder('C:\\Users\\Ayush\\Downloads');
            onNavigate('organizer');
          }}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#1B222B] hover:bg-[#262D36] text-sm font-medium text-[#F8FAFC] border border-[#262D36] transition-colors shrink-0 cursor-pointer"
        >
          <FolderOpen className="w-4 h-4 text-[#F97316]" />
          Select Folder to Organize
        </button>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          label="Total Files Scanned"
          value={stats ? stats.totalFilesScanned.toLocaleString() : '—'}
          icon={Files}
          delay={0}
        />
        <StatCard
          label="Files Organized"
          value={stats ? stats.filesOrganized.toLocaleString() : '—'}
          icon={FolderCheck}
          delay={0.05}
        />
        <StatCard
          label="Categories Created"
          value={stats ? stats.categoriesCreated : '—'}
          icon={Tags}
          delay={0.1}
        />
        <StatCard
          label="Storage Processed"
          value={stats ? formatBytes(stats.storageProcessedBytes) : '—'}
          icon={HardDrive}
          delay={0.15}
        />
      </div>

      {/* Category Distribution Chart */}
      <div className="bg-[#151A21] border border-[#262D36] rounded-xl p-5">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-sm font-semibold text-[#F8FAFC]">
              Category Distribution
            </h3>
            <p className="text-xs text-[#94A3B8]">
              Files organized across built-in categories
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('categories')}
            className="text-xs font-medium text-[#F97316] hover:text-[#FB923C] cursor-pointer"
          >
            View all categories →
          </button>
        </div>

        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={stats?.categoryDistribution ?? []}
              margin={{ top: 8, right: 12, left: -12, bottom: 0 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#262D36" vertical={false} />
              <XAxis
                dataKey="category"
                stroke="#94A3B8"
                fontSize={12}
                tickLine={false}
                axisLine={false}
              />
              <YAxis
                stroke="#94A3B8"
                fontSize={12}
                tickLine={false}
                axisLine={false}
              />
              <Tooltip
                cursor={{ fill: '#1B222B' }}
                contentStyle={{
                  backgroundColor: '#101318',
                  borderColor: '#262D36',
                  borderRadius: '0.5rem',
                  color: '#F8FAFC',
                  fontSize: '12px',
                }}
              />
              <Bar dataKey="count" fill="#F97316" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-[#F8FAFC]">
            Recent Activity
          </h3>
          <button
            type="button"
            onClick={() => onNavigate('history')}
            className="text-xs font-medium text-[#F97316] hover:text-[#FB923C] cursor-pointer"
          >
            View full history →
          </button>
        </div>
        <ActivityTable operations={recentOps} compact />
      </div>
    </div>
  );
};
