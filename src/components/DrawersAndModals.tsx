import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  Eye,
  KeyRound,
  RotateCcw,
  X,
  XCircle,
} from 'lucide-react';
import {
  ATTRIBUTE_DEFS,
  GLOSSARY_ITEMS,
  GlossaryItem,
  InteractionMode,
  MASTERY_QUESTIONS,
  MasteryQuestion,
  WarehouseSnapshot,
} from '../data/warehouseData';
import { HoverTarget } from '../state/useWarehouseStore';
import { TermText } from './Term';

interface InspectorTooltipProps {
  selectedEntity: HoverTarget | null;
  snapshot: WarehouseSnapshot;
  mode: InteractionMode;
  onClose: () => void;
  onToggleCratePk: (crateId: string) => void;
}

export const InspectorTooltip: React.FC<InspectorTooltipProps> = ({
  selectedEntity,
  snapshot,
  mode,
  onClose,
  onToggleCratePk,
}) => {
  if (!selectedEntity) return null;

  if (selectedEntity.type === 'crate' && selectedEntity.attrName) {
    const def = ATTRIBUTE_DEFS[selectedEntity.attrName];
    const table = snapshot.tables.find((t) => t.shelfId === selectedEntity.shelfId);
    const col = table?.columns.find((c) => c.crateId === selectedEntity.crateId || c.name === selectedEntity.attrName);

    return (
      <div className="pointer-events-auto absolute bottom-3 left-3 z-20 w-[min(340px,calc(100%-24px))] rounded-xl border border-slate-200 bg-white/95 p-3.5 shadow-md dark:border-slate-700 dark:bg-slate-900/95">
        <div className="flex items-start justify-between gap-2">
          <div>
            <div className="flex items-center gap-1.5 text-sm font-bold text-slate-900 dark:text-white">
              <span>{selectedEntity.attrName}</span>
              {col?.isPk && (
                <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-semibold text-amber-900 dark:bg-amber-900 dark:text-amber-100">
                  PK
                </span>
              )}
              {col?.isFk && (
                <span className="rounded bg-blue-100 px-1.5 py-0.5 text-[10px] font-semibold text-blue-900 dark:bg-blue-900 dark:text-blue-100">
                  FK → {col.fkTargetShelf}
                </span>
              )}
            </div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400">
              On shelf: {table?.tableName ?? selectedEntity.shelfId}
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close attribute details"
            className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {def && (
          <div className="mt-2 space-y-1.5 text-xs text-slate-700 dark:text-slate-300">
            <p><TermText text={def.definition} /></p>
            <p className="rounded bg-slate-100 px-2 py-1 text-[11px] font-medium text-slate-800 dark:bg-slate-800 dark:text-slate-200">
              <span className="font-bold">Dependency: </span>
              <TermText text={def.dependsOnLabel} />
            </p>
            <p className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
              Values: {def.samplePreview}
            </p>
          </div>
        )}

        {mode === 'free' && selectedEntity.crateId && (
          <button
            type="button"
            onClick={() => onToggleCratePk(selectedEntity.crateId!)}
            className="mt-2.5 inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-amber-500 px-3 py-1.5 text-xs font-semibold text-slate-950 hover:bg-amber-400"
          >
            <KeyRound className="h-3.5 w-3.5" />
            {col?.isPk ? 'Remove Primary Key Plate' : 'Mark as Primary Key'}
          </button>
        )}
      </div>
    );
  }

  if (selectedEntity.type === 'row' && selectedEntity.rowKey) {
    const table = snapshot.tables.find((t) => t.shelfId === selectedEntity.shelfId);
    const row = table?.rows.find((r) => r.rowKey === selectedEntity.rowKey);
    if (!row || !table) return null;

    return (
      <div className="pointer-events-auto absolute bottom-3 left-3 z-20 w-[min(340px,calc(100%-24px))] rounded-xl border border-slate-200 bg-white/95 p-3.5 shadow-md dark:border-slate-700 dark:bg-slate-900/95">
        <div className="flex items-center justify-between gap-2">
          <div className="text-xs font-bold text-slate-900 dark:text-white">
            Row Item · {table.tableName.split(' ')[0]}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close row details"
            className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <dl className="mt-2 space-y-1 text-xs">
          {table.columns.map((c) => (
            <div key={c.crateId} className="flex items-baseline justify-between gap-3">
              <dt className="font-semibold text-slate-500 dark:text-slate-400">{c.name}</dt>
              <dd className="font-mono text-right text-slate-900 dark:text-slate-100">{row.cells[c.name]}</dd>
            </div>
          ))}
        </dl>
      </div>
    );
  }

  return null;
};

interface GlossaryDrawerProps {
  open: boolean;
  onClose: () => void;
  onShowInWarehouse: (item: GlossaryItem) => void;
}

export const GlossaryDrawer: React.FC<GlossaryDrawerProps> = ({ open, onClose, onShowInWarehouse }) => {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-950/45" role="dialog" aria-label="Normalization Glossary">
      <div className="flex h-full w-full max-w-md flex-col bg-white shadow-xl dark:bg-slate-900">
        <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3.5 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <BookOpen className="h-4 w-4 text-sky-600 dark:text-sky-400" />
            <h2 className="text-sm font-bold text-slate-900 dark:text-white">Warehouse Glossary</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close glossary"
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="nw-scroll flex-1 space-y-3 overflow-y-auto p-4">
          {GLOSSARY_ITEMS.map((item) => (
            <div
              key={item.id}
              className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-slate-800/50"
            >
              <div className="text-xs font-bold text-slate-900 dark:text-white">{item.term}</div>
              <p className="mt-1 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                {item.plainDefinition}
              </p>
              <p className="mt-1.5 text-[11px] text-slate-600 dark:text-slate-400">
                <span className="font-semibold">In the warehouse: </span>
                {item.warehouseAnalogy}
              </p>
              <button
                type="button"
                onClick={() => {
                  onShowInWarehouse(item);
                  onClose();
                }}
                className="mt-2 inline-flex min-h-[32px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-sky-700 hover:bg-sky-50 dark:border-slate-700 dark:bg-slate-900 dark:text-sky-300 dark:hover:bg-slate-800"
              >
                <Eye className="h-3.5 w-3.5" />
                Show me in the warehouse
              </button>
            </div>
          ))}
        </div>

        <div className="border-t border-slate-200 px-4 py-3 text-xs dark:border-slate-800">
          <a
            href="/glossary/"
            target="_blank"
            rel="noopener"
            className="inline-flex min-h-[36px] items-center gap-1.5 font-semibold text-sky-700 hover:underline dark:text-sky-300"
          >
            <BookOpen className="h-3.5 w-3.5" />
            <span>Open full glossary page</span>
          </a>
        </div>
      </div>
    </div>
  );
};

interface MasteryQuizModalProps {
  open: boolean;
  onClose: () => void;
  onReviewConcept: (question: MasteryQuestion) => void;
}

function buildShuffledOrders(): Record<string, number[]> {
  const orders: Record<string, number[]> = {};
  for (const q of MASTERY_QUESTIONS) {
    const indices = q.options.map((_, idx) => idx);
    for (let i = indices.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = indices[i];
      indices[i] = indices[j];
      indices[j] = tmp;
    }
    orders[q.id] = indices;
  }
  return orders;
}

export const MasteryQuizModal: React.FC<MasteryQuizModalProps> = ({
  open,
  onClose,
  onReviewConcept,
}) => {
  // Stores chosen ORIGINAL option index per question id
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [shuffledOrders, setShuffledOrders] = useState<Record<string, number[]>>(() =>
    buildShuffledOrders(),
  );
  const [showResults, setShowResults] = useState(false);

  // Reshuffle options whenever a fresh attempt starts or modal reopens with empty answers
  useEffect(() => {
    if (open && Object.keys(answers).length === 0) {
      setShuffledOrders(buildShuffledOrders());
      setShowResults(false);
    }
  }, [open, answers]);

  if (!open) return null;

  const answeredCount = Object.keys(answers).length;
  const totalCount = MASTERY_QUESTIONS.length;
  const allAnswered = answeredCount === totalCount;
  const score = MASTERY_QUESTIONS.reduce(
    (acc, q) => acc + (answers[q.id] === q.correctIndex ? 1 : 0),
    0,
  );
  const missedQuestions = MASTERY_QUESTIONS.filter(
    (q) => answers[q.id] !== undefined && answers[q.id] !== q.correctIndex,
  );

  const handleRetry = () => {
    setAnswers({});
    setShuffledOrders(buildShuffledOrders());
    setShowResults(false);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-3 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Mastery Check"
    >
      <div className="flex max-h-[90vh] w-full max-w-2xl flex-col rounded-2xl border border-slate-200 bg-white shadow-xl dark:border-slate-700 dark:bg-slate-900">
        <div className="flex items-center justify-between gap-2 border-b border-slate-200 px-4 py-3.5 dark:border-slate-800 sm:px-5">
          <div className="flex items-center gap-2">
            <Award className="h-5 w-5 shrink-0 text-amber-600 dark:text-amber-400" />
            <div>
              <h2 className="text-sm font-bold text-slate-900 dark:text-white">Mastery Check</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                12 questions (shop + new scenarios) · Score {score}/{totalCount}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Mastery Check"
            className="inline-flex min-h-[38px] min-w-[38px] items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="nw-scroll flex-1 space-y-4 overflow-y-auto p-4 sm:p-5">
          {showResults ? (
            <div className="space-y-4">
              <div
                className={`rounded-xl border p-4 text-center ${
                  missedQuestions.length === 0
                    ? 'border-emerald-300 bg-emerald-50 dark:border-emerald-800 dark:bg-emerald-950/40'
                    : 'border-amber-300 bg-amber-50 dark:border-amber-800 dark:bg-amber-950/40'
                }`}
              >
                <div className="text-2xl font-extrabold text-slate-900 dark:text-white">
                  {score} / {totalCount}
                </div>
                <p className="mt-1 text-xs font-medium text-slate-700 dark:text-slate-200">
                  {missedQuestions.length === 0
                    ? 'Perfect score! You mastered 1NF, 2NF, 3NF, keys, and anomalies.'
                    : `You missed ${missedQuestions.length} ${
                        missedQuestions.length === 1 ? 'concept' : 'concepts'
                      }. Tap "Review this" to jump straight to that topic.`}
                </p>
              </div>

              {missedQuestions.length > 0 && (
                <div className="space-y-2.5">
                  <h3 className="text-xs font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                    Concepts to review
                  </h3>
                  {missedQuestions.map((q) => (
                    <div
                      key={q.id}
                      className="flex flex-col justify-between gap-2.5 rounded-xl border border-slate-200 bg-slate-50 p-3.5 sm:flex-row sm:items-center dark:border-slate-700 dark:bg-slate-800/60"
                    >
                      <div className="min-w-0 space-y-1">
                        <div className="flex items-center gap-1.5 text-xs font-bold text-slate-900 dark:text-white">
                          <XCircle className="h-4 w-4 shrink-0 text-red-600 dark:text-red-400" />
                          <span>{q.conceptLabel}</span>
                        </div>
                        <p className="text-[11px] leading-snug text-slate-600 dark:text-slate-300">
                          {q.explanation}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          onReviewConcept(q);
                          onClose();
                        }}
                        className="inline-flex min-h-[40px] shrink-0 items-center justify-center gap-1 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800 dark:bg-sky-600 dark:hover:bg-sky-500"
                      >
                        <span>Review this</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <>
              {MASTERY_QUESTIONS.map((q, idx) => {
                const chosen = answers[q.id];
                const isAnswered = chosen !== undefined;
                const isCorrect = chosen === q.correctIndex;
                const order = shuffledOrders[q.id] ?? q.options.map((_, i) => i);

                return (
                  <div
                    key={q.id}
                    className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-800/40"
                  >
                    <div className="flex items-center justify-between gap-2 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                      <span>Question {idx + 1} of {totalCount}</span>
                      <span>{idx >= 6 ? 'New database check' : 'Kampala shop'}</span>
                    </div>
                    <div className="mt-1 text-xs font-bold text-slate-900 dark:text-white">
                      {q.prompt}
                    </div>
                    <div className="mt-2.5 space-y-1.5">
                      {order.map((origIdx) => {
                        const opt = q.options[origIdx];
                        const selected = chosen === origIdx;
                        const right = origIdx === q.correctIndex;
                        let cls =
                          'border-slate-200 bg-white text-slate-800 hover:border-slate-400 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200';
                        if (isAnswered) {
                          if (right) {
                            cls = 'border-emerald-500 bg-emerald-50 text-emerald-950 dark:border-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-100';
                          } else if (selected) {
                            cls = 'border-red-400 bg-red-50 text-red-950 dark:border-red-700 dark:bg-red-950/60 dark:text-red-100';
                          }
                        }

                        return (
                          <button
                            key={origIdx}
                            type="button"
                            onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: origIdx }))}
                            className={`flex min-h-[42px] w-full items-center justify-between gap-2 rounded-lg border px-3 py-2 text-left text-xs font-medium transition-colors ${cls}`}
                          >
                            <span>{opt}</span>
                            {isAnswered && right && <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />}
                            {isAnswered && selected && !right && <XCircle className="h-4 w-4 shrink-0 text-red-600" />}
                          </button>
                        );
                      })}
                    </div>
                    {isAnswered && (
                      <p
                        className={`mt-2.5 rounded-lg px-3 py-2 text-xs ${
                          isCorrect
                            ? 'bg-emerald-100/80 text-emerald-950 dark:bg-emerald-950 dark:text-emerald-200'
                            : 'bg-amber-100/80 text-amber-950 dark:bg-amber-950 dark:text-amber-200'
                        }`}
                      >
                        {q.explanation}
                      </p>
                    )}
                  </div>
                );
              })}

              {allAnswered && (
                <div className="flex items-center justify-between rounded-xl border border-emerald-300 bg-emerald-50 p-3.5 dark:border-emerald-800 dark:bg-emerald-950/40">
                  <div className="text-xs font-bold text-emerald-950 dark:text-emerald-100">
                    All 12 answered! Ready to view your concept summary?
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowResults(true)}
                    className="inline-flex min-h-[40px] shrink-0 items-center gap-1 rounded-lg bg-emerald-600 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-emerald-500"
                  >
                    See Results
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              )}
            </>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 px-4 py-3 dark:border-slate-800 sm:px-5">
          <div className="text-xs font-medium text-slate-600 dark:text-slate-300">
            {allAnswered
              ? `Score: ${score} out of ${totalCount}`
              : `${answeredCount} of ${totalCount} answered`}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {allAnswered && (
              <button
                type="button"
                onClick={() => setShowResults((v) => !v)}
                className="min-h-[40px] rounded-lg border border-sky-300 bg-sky-50 px-3 py-1.5 text-xs font-semibold text-sky-900 hover:bg-sky-100 dark:border-sky-800 dark:bg-sky-950 dark:text-sky-200"
              >
                {showResults ? 'Review Questions' : 'Result Summary'}
              </button>
            )}
            {answeredCount > 0 && (
              <button
                type="button"
                onClick={handleRetry}
                className="inline-flex min-h-[40px] items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Retry
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="min-h-[40px] rounded-lg bg-slate-900 px-4 py-1.5 text-xs font-semibold text-white hover:bg-slate-800 dark:bg-sky-600"
            >
              Done
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

interface HelpModalProps {
  open: boolean;
  onClose: () => void;
  onReplayTour: () => void;
}

export const HelpModal: React.FC<HelpModalProps> = ({ open, onClose, onReplayTour }) => {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4" role="dialog" aria-label="Help">
      <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-5 shadow-xl dark:border-slate-700 dark:bg-slate-900">
        <div className="flex items-center justify-between border-b border-slate-200 pb-3 dark:border-slate-800">
          <h2 className="text-sm font-bold text-slate-900 dark:text-white">How Normalization Warehouse Works</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close help"
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-3 space-y-3 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
          <div>
            <h3 className="font-bold text-slate-900 dark:text-white">The Warehouse Analogy</h3>
            <ul className="mt-1 list-disc space-y-1 pl-4">
              <li><strong>Warehouse</strong> = your whole relational database.</li>
              <li><strong>Shelf</strong> = a database table (glowing sign = table name).</li>
              <li><strong>Gold Key Plate</strong> = Primary Key (two-part plate = composite key).</li>
              <li><strong>Crate</strong> = one column / attribute (drag crates between shelves!).</li>
              <li><strong>Blue Rope</strong> = Foreign Key connecting a crate to another shelf’s Gold Key Plate.</li>
              <li><strong>Small Boxes</strong> = individual rows of Kampala school-supplies data (UGX).</li>
            </ul>
          </div>

          <div>
            <h3 className="font-bold text-slate-900 dark:text-white">Mouse & Touch Controls</h3>
            <ul className="mt-1 list-disc space-y-1 pl-4">
              <li><strong>Drag a crate</strong> (mouse or 1-finger touch) onto another shelf to reorganize columns.</li>
              <li><strong>Tap or click a crate / row box</strong> to inspect its meaning and functional dependency.</li>
              <li><strong>Orbit / Zoom</strong>: drag empty floor space (or use 2 fingers on mobile to orbit & pinch-zoom).</li>
              <li><strong>Color + Icon Coding</strong>: Gold Key = Primary Key, Blue Link = Foreign Key, Teal = Normal Column, Orange/Red = Problem or Duplicate, Green = Cleanly Normalized.</li>
            </ul>
          </div>

          <div className="border-t border-slate-200 pt-2.5 dark:border-slate-800">
            <h3 className="font-bold text-slate-900 dark:text-white">Written Guides &amp; Reference</h3>
            <div className="mt-1.5 flex flex-wrap gap-x-3 gap-y-1 text-[11px] font-semibold text-sky-700 dark:text-sky-300">
              <a href="/" target="_blank" rel="noopener" className="hover:underline">Home</a>
              <a href="/database-normalization-explained/" target="_blank" rel="noopener" className="hover:underline">Full Guide</a>
              <a href="/first-normal-form-1nf/" target="_blank" rel="noopener" className="hover:underline">1NF</a>
              <a href="/second-normal-form-2nf/" target="_blank" rel="noopener" className="hover:underline">2NF</a>
              <a href="/third-normal-form-3nf/" target="_blank" rel="noopener" className="hover:underline">3NF</a>
              <a href="/database-anomalies-insert-update-delete/" target="_blank" rel="noopener" className="hover:underline">Anomalies</a>
              <a href="/normalization-vs-denormalization/" target="_blank" rel="noopener" className="hover:underline">Denormalization</a>
              <a href="/bcnf-vs-3nf/" target="_blank" rel="noopener" className="hover:underline">BCNF vs 3NF</a>
              <a href="/database-normalization-quiz/" target="_blank" rel="noopener" className="hover:underline">Quiz</a>
              <a href="/glossary/" target="_blank" rel="noopener" className="hover:underline">Glossary</a>
              <a href="/about/" target="_blank" rel="noopener" className="hover:underline">About</a>
              <a href="/privacy/" target="_blank" rel="noopener" className="hover:underline">Privacy</a>
            </div>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => {
              onClose();
              onReplayTour();
            }}
            className="min-h-[40px] rounded-lg border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            Replay tour
          </button>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[40px] rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 dark:bg-sky-600"
          >
            Got it
          </button>
        </div>
      </div>
    </div>
  );
};
