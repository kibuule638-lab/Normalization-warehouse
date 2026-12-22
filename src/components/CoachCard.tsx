import React, { useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Crosshair,
  Eye,
  Info,
  KeyRound,
  Lightbulb,
  ShieldCheck,
} from 'lucide-react';
import { STAGE0_PROBLEMS, STAGES, Stage0ProblemId, StageId } from '../data/warehouseData';
import { FeedbackMessage } from '../state/useWarehouseStore';
import { TermText } from './Term';

interface CoachCardProps {
  stage: StageId;
  stagePassed: boolean;
  foundProblems: Stage0ProblemId[];
  dependencyLens: boolean;
  showHintText: boolean;
  feedback: FeedbackMessage | null;
  onToggleDependencyLens: () => void;
  onToggleHint: () => void;
  onCheckMyWork: () => void;
  onFocusAll: () => void;
  onNextStage: (nextStage: StageId) => void;
  onOpenWhyId?: () => void;
}

export const CoachCard: React.FC<CoachCardProps> = ({
  stage,
  stagePassed,
  foundProblems,
  dependencyLens,
  showHintText,
  feedback,
  onToggleDependencyLens,
  onToggleHint,
  onCheckMyWork,
  onFocusAll,
  onNextStage,
  onOpenWhyId,
}) => {
  const [collapsed, setCollapsed] = useState(false);
  const [showWhy, setShowWhy] = useState(false);
  const guide = STAGES[stage];
  const stageGuideHref: Record<StageId, string> = {
    0: '/database-normalization-explained/',
    1: '/first-normal-form-1nf/',
    2: '/second-normal-form-2nf/',
    3: '/third-normal-form-3nf/',
  };

  const feedbackStyle =
    feedback?.tone === 'success'
      ? 'border-emerald-300 bg-emerald-50 text-emerald-950 dark:border-emerald-800 dark:bg-emerald-950 dark:text-emerald-100'
      : feedback?.tone === 'warning'
        ? 'border-amber-300 bg-amber-50 text-amber-950 dark:border-amber-800 dark:bg-amber-950 dark:text-amber-100'
        : feedback?.tone === 'error'
          ? 'border-red-300 bg-red-50 text-red-950 dark:border-red-800 dark:bg-red-950 dark:text-red-100'
          : 'border-slate-200 bg-white text-slate-800 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100';

  return (
    <div className="pointer-events-none absolute inset-x-3 top-3 z-20 flex flex-col items-start gap-2 sm:inset-x-4">
      {/* Top row inside 3D viewport: Collapsible Coach Card + Viewport Controls */}
      <div className="flex w-full flex-wrap items-start justify-between gap-2">
        <div className="pointer-events-auto w-full max-w-md rounded-xl border border-slate-200 bg-white/95 shadow-sm dark:border-slate-700 dark:bg-slate-900/95">
          <div className="flex items-center justify-between gap-2 px-3 py-2">
            <div className="min-w-0">
              <div className="text-xs font-bold text-slate-900 truncate dark:text-white">
                {guide.title}
              </div>
              {collapsed && (
                <div className="text-[11px] text-slate-500 truncate dark:text-slate-400">
                  {guide.plainRule}
                </div>
              )}
            </div>
            <button
              type="button"
              onClick={() => setCollapsed((c) => !c)}
              aria-label={collapsed ? 'Expand coach card' : 'Collapse coach card'}
              className="inline-flex min-h-[30px] items-center gap-1 rounded-md px-2 py-1 text-[11px] font-semibold text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              {collapsed ? (
                <>
                  <span>Coach</span>
                  <ChevronDown className="h-3.5 w-3.5" />
                </>
              ) : (
                <>
                  <span>Hide</span>
                  <ChevronUp className="h-3.5 w-3.5" />
                </>
              )}
            </button>
          </div>

          {!collapsed && (
            <div className="space-y-2 border-t border-slate-200 px-3 py-2.5 dark:border-slate-800">
              <p className="text-xs font-medium leading-snug text-slate-900 dark:text-slate-100">
                <TermText text={guide.plainRule} />
              </p>
              <p className="text-[11px] leading-snug text-slate-600 dark:text-slate-400">
                <span className="font-semibold text-slate-700 dark:text-slate-300">Formal: </span>
                <TermText text={guide.formalRule} />
              </p>
              <p className="rounded-lg bg-slate-100 px-2.5 py-1.5 text-[11px] font-medium text-slate-800 dark:bg-slate-800 dark:text-slate-200">
                <TermText text={guide.actionPrompt} />
              </p>

              {stage === 0 && (
                <div className="rounded-lg border border-slate-200 bg-slate-50/90 p-2 dark:border-slate-700 dark:bg-slate-800/60">
                  <div className="mb-1.5 flex items-center justify-between text-[11px] font-bold text-slate-700 dark:text-slate-200">
                    <span>Problem Finder</span>
                    <span className="font-mono">{foundProblems.length} of 3 found</span>
                  </div>
                  <div className="grid grid-cols-1 gap-1 sm:grid-cols-3">
                    {(['p1', 'p2', 'p3'] as Stage0ProblemId[]).map((pid) => {
                      const found = foundProblems.includes(pid);
                      return (
                        <div
                          key={pid}
                          className={`flex items-center gap-1 rounded px-1.5 py-1 text-[11px] font-medium ${
                            found
                              ? 'bg-emerald-100 text-emerald-900 dark:bg-emerald-950 dark:text-emerald-200'
                              : 'bg-white text-slate-600 dark:bg-slate-900 dark:text-slate-400'
                          }`}
                        >
                          <CheckCircle2
                            className={`h-3.5 w-3.5 shrink-0 ${
                              found ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-300 dark:text-slate-600'
                            }`}
                          />
                          <span className="truncate">{STAGE0_PROBLEMS[pid].shortLabel}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {showWhy && (
                <div className="rounded-lg border border-sky-200 bg-sky-50 px-2.5 py-2 text-[11px] leading-relaxed text-sky-950 dark:border-sky-900 dark:bg-sky-950/60 dark:text-sky-100">
                  <span className="font-bold">Why it matters: </span>
                  <TermText text={guide.whyItMatters} />
                </div>
              )}

              {showHintText && (
                <div className="rounded-lg border border-amber-200 bg-amber-50 px-2.5 py-2 text-[11px] leading-relaxed text-amber-950 dark:border-amber-900 dark:bg-amber-950/60 dark:text-amber-100">
                  <span className="font-bold">Hint: </span>
                  <TermText text={guide.hint} />
                </div>
              )}

              <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                <button
                  type="button"
                  onClick={() => setShowWhy((w) => !w)}
                  className="inline-flex min-h-[32px] items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                >
                  <Info className="h-3.5 w-3.5 text-sky-600 dark:text-sky-400" />
                  Why does this matter?
                </button>
                <button
                  type="button"
                  onClick={onToggleHint}
                  className="inline-flex min-h-[32px] items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                >
                  <Lightbulb className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400" />
                  Hint
                </button>
                <button
                  type="button"
                  onClick={onCheckMyWork}
                  className="inline-flex min-h-[32px] items-center gap-1 rounded-lg bg-slate-900 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-slate-800 dark:bg-sky-600 dark:hover:bg-sky-500"
                >
                  <ShieldCheck className="h-3.5 w-3.5" />
                  Check My Work
                </button>
                <a
                  href={stageGuideHref[stage]}
                  target="_blank"
                  rel="noopener"
                  className="inline-flex min-h-[32px] items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-sky-700 hover:bg-sky-50 dark:border-slate-700 dark:bg-slate-800 dark:text-sky-300 dark:hover:bg-slate-700"
                >
                  <BookOpen className="h-3.5 w-3.5" />
                  Read guide
                </a>

                {stage === 3 && onOpenWhyId && (
                  <button
                    type="button"
                    onClick={onOpenWhyId}
                    className="inline-flex min-h-[32px] items-center gap-1 rounded-lg border border-amber-300 bg-amber-50 px-2.5 py-1 text-[11px] font-semibold text-amber-950 hover:bg-amber-100 dark:border-amber-700 dark:bg-amber-950/60 dark:text-amber-200 dark:hover:bg-amber-900/60"
                  >
                    <KeyRound className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400" />
                    Why an ID?
                  </button>
                )}

                {stage === 0 && foundProblems.length === 3 && (
                  <button
                    type="button"
                    onClick={() => onNextStage(1)}
                    className="inline-flex min-h-[36px] items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 text-[11px] font-bold text-white hover:bg-emerald-500"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    You found them all. Start 1NF
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                )}

                {stage > 0 && stagePassed && stage < 3 && (
                  <button
                    type="button"
                    onClick={() => onNextStage((stage + 1) as StageId)}
                    className="inline-flex min-h-[32px] items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-emerald-500"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Next: {STAGES[stage + 1].shortLabel}
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Right-top compact 3D tool buttons (no backdrop-blur over WebGL) */}
        <div className="pointer-events-auto flex items-center gap-1.5">
          <button
            type="button"
            onClick={onToggleDependencyLens}
            className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold shadow-xs transition-colors ${
              dependencyLens
                ? 'border-amber-400 bg-amber-100 text-amber-950 dark:border-amber-600 dark:bg-amber-950 dark:text-amber-100'
                : 'border-slate-200 bg-white/95 text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900/95 dark:text-slate-200'
            }`}
          >
            <Eye className="h-3.5 w-3.5" />
            <span>Dependency Lens</span>
          </button>

          <button
            type="button"
            onClick={onFocusAll}
            title="Reset camera view to fit all shelves"
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border border-slate-200 bg-white/95 px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-xs hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900/95 dark:text-slate-200"
          >
            <Crosshair className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Focus Shelves</span>
          </button>
        </div>
      </div>

      {/* Action / Validation Feedback Banner */}
      {feedback && (
        <div
          key={feedback.id}
          role="status"
          className={`pointer-events-auto nw-fade-in max-w-lg rounded-xl border px-3 py-2 text-xs font-medium shadow-xs ${feedbackStyle}`}
        >
          <TermText text={feedback.text} />
        </div>
      )}
    </div>
  );
};
