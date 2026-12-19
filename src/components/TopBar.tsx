import React from 'react';
import {
  Award,
  BookOpen,
  Check,
  HelpCircle,
  Layers,
  Moon,
  RotateCcw,
  Sun,
} from 'lucide-react';
import { InteractionMode, STAGES, StageId } from '../data/warehouseData';

interface TopBarProps {
  stage: StageId;
  completedStages: Record<StageId, boolean>;
  mode: InteractionMode;
  theme: 'light' | 'dark';
  onSelectStage: (stage: StageId) => void;
  onSelectMode: (mode: InteractionMode) => void;
  onReset: () => void;
  onToggleTheme: () => void;
  onOpenGlossary: () => void;
  onOpenQuiz: () => void;
  onOpenRecap: () => void;
  onOpenHelp: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  stage,
  completedStages,
  mode,
  theme,
  onSelectStage,
  onSelectMode,
  onReset,
  onToggleTheme,
  onOpenGlossary,
  onOpenQuiz,
  onOpenRecap,
  onOpenHelp,
}) => {
  return (
    <header className="z-30 flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-white px-3 py-2 dark:border-slate-800 dark:bg-slate-900 sm:px-4">
      {/* Zone 1: Brand Title */}
      <div className="flex items-center gap-2.5 shrink-0">
        <span className="text-sm font-extrabold tracking-tight text-slate-900 whitespace-nowrap sm:text-base dark:text-white">
          Normalization Warehouse
        </span>
      </div>

      {/* Zone 2: Stage Stepper */}
      <nav aria-label="Normalization stages" className="order-3 flex w-full items-center justify-center gap-1 overflow-x-auto pb-0.5 md:order-2 md:w-auto md:pb-0">
        {STAGES.map((st, idx) => {
          const isActive = stage === st.id;
          const isDone = completedStages[st.id];
          return (
            <React.Fragment key={st.id}>
              <button
                type="button"
                onClick={() => onSelectStage(st.id)}
                className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                  isActive
                    ? 'bg-slate-900 text-white dark:bg-sky-600'
                    : isDone
                      ? 'bg-emerald-50 text-emerald-800 hover:bg-emerald-100 dark:bg-emerald-950/60 dark:text-emerald-300 dark:hover:bg-emerald-900/60'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
                }`}
              >
                {isDone && !isActive && <Check className="h-3 w-3 text-emerald-600 dark:text-emerald-400" />}
                <span>{st.shortLabel}</span>
              </button>
              {idx < STAGES.length - 1 && (
                <span aria-hidden="true" className="text-xs text-slate-400 dark:text-slate-600">
                  ›
                </span>
              )}
            </React.Fragment>
          );
        })}
      </nav>

      {/* Zone 3: Mode Switch & Compact Utilities */}
      <div className="order-2 flex items-center gap-1.5 shrink-0 md:order-3">
        <div
          role="group"
          aria-label="Interaction mode"
          className="flex items-center rounded-lg bg-slate-100 p-0.5 dark:bg-slate-800"
        >
          <button
            type="button"
            onClick={() => onSelectMode('guided')}
            className={`min-h-[30px] rounded-md px-2.5 py-1 text-xs font-semibold whitespace-nowrap transition-colors ${
              mode === 'guided'
                ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-700 dark:text-white'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
            }`}
          >
            Guided
          </button>
          <button
            type="button"
            onClick={() => onSelectMode('free')}
            className={`min-h-[30px] rounded-md px-2.5 py-1 text-xs font-semibold whitespace-nowrap transition-colors ${
              mode === 'free'
                ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-700 dark:text-white'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
            }`}
          >
            Free
          </button>
        </div>

        <button
          type="button"
          onClick={onOpenGlossary}
          title="Glossary"
          className="inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
        >
          <BookOpen className="h-3.5 w-3.5" />
          <span className="hidden lg:inline">Glossary</span>
        </button>

        <button
          type="button"
          onClick={onOpenQuiz}
          title="Mastery Check"
          className="inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
        >
          <Award className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400" />
          <span className="hidden lg:inline">Mastery</span>
        </button>

        <button
          type="button"
          onClick={onOpenRecap}
          title="0NF to 3NF Recap"
          className="inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
        >
          <Layers className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
          <span className="hidden lg:inline">Recap</span>
        </button>

        <button
          type="button"
          onClick={onReset}
          title="Reset current stage"
          aria-label="Reset current stage"
          className="inline-flex min-h-[34px] min-w-[34px] items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
        >
          <RotateCcw className="h-3.5 w-3.5" />
        </button>

        <button
          type="button"
          onClick={onToggleTheme}
          title={theme === 'dark' ? 'Switch to Light theme' : 'Switch to Dark theme'}
          aria-label="Toggle Light/Dark theme"
          className="inline-flex min-h-[34px] min-w-[34px] items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
        >
          {theme === 'dark' ? <Sun className="h-3.5 w-3.5 text-amber-400" /> : <Moon className="h-3.5 w-3.5" />}
        </button>

        <button
          type="button"
          onClick={onOpenHelp}
          title="Help & Controls"
          aria-label="Help"
          className="inline-flex min-h-[34px] min-w-[34px] items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
        >
          <HelpCircle className="h-3.5 w-3.5" />
        </button>
      </div>
    </header>
  );
};
