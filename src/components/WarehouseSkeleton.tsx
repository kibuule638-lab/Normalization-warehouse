import React from 'react';
import { Box } from 'lucide-react';

/**
 * Reserved-space loading skeleton rendered inside the 3D viewport while the
 * Three.js scene chunk loads after first paint (prevents CLS jumps).
 */
export const WarehouseSkeleton: React.FC = () => {
  return (
    <div
      className="flex h-full min-h-[280px] w-full aspect-[4/3] md:aspect-auto flex-col items-center justify-center bg-slate-100 p-6 text-center dark:bg-slate-900"
      role="status"
      aria-live="polite"
      aria-label="Loading 3D warehouse"
    >
      <div className="mb-4 grid w-full max-w-sm grid-cols-3 gap-3 opacity-80 motion-reduce:animate-none animate-pulse">
        <div className="h-20 rounded-xl border border-slate-300/80 bg-slate-200/80 dark:border-slate-700 dark:bg-slate-800" />
        <div className="h-20 rounded-xl border border-slate-300/80 bg-slate-200/80 dark:border-slate-700 dark:bg-slate-800" />
        <div className="h-20 rounded-xl border border-slate-300/80 bg-slate-200/80 dark:border-slate-700 dark:bg-slate-800" />
      </div>
      <div className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white/90 px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-xs dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200">
        <Box className="h-4 w-4 text-sky-600 dark:text-sky-400" />
        <span>Loading 3D warehouse…</span>
      </div>
      <p className="mt-2 text-[11px] text-slate-500 dark:text-slate-400">
        Your live Database View tables are ready to explore now.
      </p>
    </div>
  );
};
