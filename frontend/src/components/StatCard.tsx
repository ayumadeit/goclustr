import React from 'react';
import { motion } from 'framer-motion';

interface StatCardProps {
  label: string;
  value: string | number;
  icon: React.ComponentType<{ className?: string }>;
  hint?: string;
  delay?: number;
}

export const StatCard: React.FC<StatCardProps> = ({
  label,
  value,
  icon: Icon,
  hint,
  delay = 0,
}) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, delay }}
      className="bg-[#151A21] border border-[#262D36] rounded-xl p-5 flex flex-col justify-between"
    >
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-[#94A3B8]">{label}</span>
        <div className="w-8 h-8 rounded-lg bg-[#1B222B] border border-[#262D36] flex items-center justify-center">
          <Icon className="w-4 h-4 text-[#F97316]" />
        </div>
      </div>

      <div className="mt-3">
        <div className="text-2xl font-semibold tracking-tight text-[#F8FAFC]">
          {value}
        </div>
        {hint && <div className="text-xs text-[#94A3B8] mt-1">{hint}</div>}
      </div>
    </motion.div>
  );
};
