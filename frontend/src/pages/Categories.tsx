import React, { useEffect, useState } from 'react';
import { Header } from '../components/Header';
import { CategoryCard } from '../components/CategoryCard';
import { getCategoryFiles, getStatistics } from '../services/organizer';
import { CategoryName, DashboardStats, ScannedFile } from '../types/clustr';
import { formatBytes } from '../lib/format';

export const Categories: React.FC = () => {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<CategoryName | null>(null);
  const [files, setFiles] = useState<ScannedFile[]>([]);

  useEffect(() => {
    getStatistics().then(setStats);
  }, []);

  const handleInspect = async (category: CategoryName) => {
    setSelectedCategory(category);
    const list = await getCategoryFiles(category);
    setFiles(list);
  };

  const totalCount =
    stats?.categoryDistribution.reduce((acc, c) => acc + c.count, 0) ?? 0;

  return (
    <div className="space-y-6">
      <Header
        title="Categories"
        subtitle="Inspect file distribution and storage usage across all 7 categories."
      />

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {(stats?.categoryDistribution ?? []).map((item) => (
          <CategoryCard
            key={item.category}
            category={item.category}
            fileCount={item.count}
            totalSize={item.sizeBytes}
            percentage={totalCount > 0 ? (item.count / totalCount) * 100 : 0}
            onInspect={() => handleInspect(item.category)}
          />
        ))}
      </div>

      {selectedCategory && (
        <div className="bg-[#151A21] border border-[#262D36] rounded-xl p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-[#F8FAFC]">
              {selectedCategory} — Sample Files
            </h3>
            <button
              type="button"
              onClick={() => setSelectedCategory(null)}
              className="text-xs text-[#94A3B8] hover:text-[#F8FAFC] cursor-pointer"
            >
              Close
            </button>
          </div>

          {files.length === 0 ? (
            <p className="text-xs text-[#94A3B8]">No files found in this category.</p>
          ) : (
            <div className="space-y-1.5">
              {files.map((file) => (
                <div
                  key={file.path}
                  className="flex items-center justify-between text-xs px-3 py-2 rounded-lg bg-[#101318] border border-[#262D36]"
                >
                  <div className="min-w-0 mr-4">
                    <div className="text-[#F8FAFC] font-medium truncate">
                      {file.name}
                    </div>
                    <div className="text-[#94A3B8] font-mono truncate">
                      {file.path}
                    </div>
                  </div>
                  <span className="text-[#94A3B8] shrink-0">
                    {formatBytes(file.size)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
