import React, { useMemo } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Award,
  CheckCircle2,
  FlaskConical,
  Layers,
  X,
} from 'lucide-react';
import {
  ComputedTable,
  STAGES,
  StageId,
  computeWarehouseSnapshot,
  getCompletedSetupForStage,
  getInitialSetupForStage,
} from '../data/warehouseData';

interface RecapScreenProps {
  open: boolean;
  onClose: () => void;
  onTryAnomalyLab: () => void;
  onOpenQuiz: () => void;
}

interface StageRecapMeta {
  stage: StageId;
  badge: string;
  whatWasWrong: string;
  whatWeDid: string;
}

const STAGE_RECAP_META: StageRecapMeta[] = [
  {
    stage: 0,
    badge: '0NF · Messy Start',
    whatWasWrong: 'Lists were jammed into single slots. Cities and names repeated across rows.',
    whatWeDid: 'We found two phone numbers, the packed Items list, and repeated Kampala rows.',
  },
  {
    stage: 1,
    badge: '1NF · Atomic Slots',
    whatWasWrong: 'Items and CustomerPhones held several facts inside one box.',
    whatWeDid: 'We unpacked Items into OrderLines and split phones onto CustomerPhone.',
  },
  {
    stage: 2,
    badge: '2NF · Whole Key',
    whatWasWrong: 'Prices depended only on ProductID. Dates depended only on OrderID.',
    whatWeDid: 'We moved product columns to Products and order columns to Orders.',
  },
  {
    stage: 3,
    badge: '3NF · Clean Links',
    whatWasWrong: 'CustomerCity piggybacked on Orders through CustomerName.',
    whatWeDid: 'We moved customer facts onto Customers and linked Orders using CustomerID.',
  },
];

const MiniTableList: React.FC<{ tables: ComputedTable[]; label: string; isAfter?: boolean }> = ({
  tables,
  label,
  isAfter,
}) => {
  return (
    <div
      className={`rounded-lg border p-2 ${
        isAfter
          ? 'border-emerald-200 bg-emerald-50/50 dark:border-emerald-900 dark:bg-emerald-950/25'
          : 'border-slate-200 bg-slate-50/80 dark:border-slate-700 dark:bg-slate-800/40'
      }`}
    >
      <div className="mb-1.5 flex items-center gap-1 text-[10px] font-bold uppercase tracking-wide text-slate-600 dark:text-slate-300">
        {isAfter ? (
          <CheckCircle2 className="h-3 w-3 text-emerald-600 dark:text-emerald-400" />
        ) : (
          <AlertTriangle className="h-3 w-3 text-amber-600 dark:text-amber-400" />
        )}
        <span>{label}</span>
      </div>
      <div className="space-y-1.5">
        {tables.slice(0, 3).map((t) => {
          const sampleRow = t.rows[0];
          const cols = t.columns.slice(0, 4);
          return (
            <div
              key={t.shelfId}
              className="overflow-x-auto rounded border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-900"
            >
              <div className="border-b border-slate-100 bg-slate-50 px-2 py-0.5 text-[10px] font-bold text-slate-700 dark:border-slate-800 dark:bg-slate-800 dark:text-slate-200">
                {t.tableName.split(' ')[0]}
              </div>
              <table className="w-full border-collapse text-left font-mono text-[10px]">
                <thead>
                  <tr className="border-b border-slate-100 text-slate-500 dark:border-slate-800 dark:text-slate-400">
                    {cols.map((c) => (
                      <th key={c.crateId} className="px-1.5 py-0.5 font-semibold whitespace-nowrap">
                        {c.isPk ? `*${c.name}` : c.name}
                      </th>
                    ))}
                    {t.columns.length > 4 && <th className="px-1.5 py-0.5">…</th>}
                  </tr>
                </thead>
                <tbody>
                  {sampleRow ? (
                    <tr>
                      {cols.map((c) => (
                        <td
                          key={c.crateId}
                          className="max-w-[90px] truncate px-1.5 py-0.5 text-slate-800 dark:text-slate-200"
                        >
                          {sampleRow.cells[c.name] ?? ''}
                        </td>
                      ))}
                      {t.columns.length > 4 && <td className="px-1.5 py-0.5 text-slate-400">…</td>}
                    </tr>
                  ) : (
                    <tr>
                      <td colSpan={cols.length} className="px-1.5 py-0.5 text-slate-400">
                        (empty shelf)
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          );
        })}
        {tables.length > 3 && (
          <div className="text-[10px] font-medium text-slate-500 dark:text-slate-400">
            + {tables.length - 3} more linked shelves
          </div>
        )}
      </div>
    </div>
  );
};

export const RecapScreen: React.FC<RecapScreenProps> = ({
  open,
  onClose,
  onTryAnomalyLab,
  onOpenQuiz,
}) => {
  const stageCards = useMemo(() => {
    return STAGE_RECAP_META.map((meta) => {
      const start = getInitialSetupForStage(meta.stage);
      const end = getCompletedSetupForStage(meta.stage);
      const beforeSnap = computeWarehouseSnapshot(
        meta.stage,
        start.shelves,
        start.crates,
        start.itemsUnpacked,
        start.phonesUnpacked,
      );
      const afterSnap = computeWarehouseSnapshot(
        meta.stage,
        end.shelves,
        end.crates,
        end.itemsUnpacked,
        end.phonesUnpacked,
      );
      return {
        meta,
        guide: STAGES[meta.stage],
        beforeSnap,
        afterSnap,
      };
    });
  }, []);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-3 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Normalization Recap"
    >
      <div className="flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-700 dark:bg-slate-900">
        {/* Header */}
        <div className="flex items-center justify-between gap-2 border-b border-slate-200 px-4 py-3.5 dark:border-slate-800 sm:px-5">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
              <Layers className="h-4 w-4" />
            </span>
            <div>
              <h2 className="text-sm font-bold text-slate-900 dark:text-white sm:text-base">
                Warehouse Normalized: Your 0NF to 3NF Recap
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Look how one messy shelf became five tidy, linked tables.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close recap"
            className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <div className="nw-scroll flex-1 space-y-4 overflow-y-auto p-4 sm:p-5">
          <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2">
            {stageCards.map(({ meta, guide, beforeSnap, afterSnap }) => {
              const showBeforeAfterRedundancy =
                meta.stage === 0
                  ? `${afterSnap.redundancyPercent}% duplicate`
                  : `${beforeSnap.redundancyPercent}% → ${afterSnap.redundancyPercent}% duplicate`;

              return (
                <article
                  key={meta.stage}
                  className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-3.5 shadow-xs dark:border-slate-700 dark:bg-slate-900"
                >
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-bold text-slate-800 dark:bg-slate-800 dark:text-slate-200">
                        {meta.badge}
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-md bg-sky-50 px-2 py-0.5 font-mono text-[11px] font-semibold text-sky-900 dark:bg-sky-950/60 dark:text-sky-200">
                        {showBeforeAfterRedundancy}
                      </span>
                    </div>

                    <p className="text-xs font-bold text-slate-900 dark:text-white">
                      {guide.plainRule}
                    </p>

                    <div className="space-y-1 text-[11px] leading-snug text-slate-700 dark:text-slate-300">
                      <p>
                        <span className="font-bold text-amber-800 dark:text-amber-300">What was wrong: </span>
                        {meta.whatWasWrong}
                      </p>
                      <p>
                        <span className="font-bold text-emerald-800 dark:text-emerald-300">What we did: </span>
                        {meta.whatWeDid}
                      </p>
                    </div>
                  </div>

                  <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                    <MiniTableList tables={beforeSnap.tables} label="Before" />
                    <MiniTableList
                      tables={afterSnap.tables}
                      label={meta.stage === 0 ? '3 problems spotted' : 'After'}
                      isAfter={meta.stage > 0}
                    />
                  </div>
                </article>
              );
            })}
          </div>

          {/* Cheat-sheet */}
          <div className="rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-center dark:border-amber-800 dark:bg-amber-950/40">
            <div className="text-[11px] font-bold uppercase tracking-wider text-amber-800 dark:text-amber-300">
              Normalization Cheat-Sheet
            </div>
            <p className="mt-1 text-sm font-extrabold text-slate-900 dark:text-white">
              &ldquo;Every fact depends on the key, the WHOLE key, and nothing but the key.&rdquo;
            </p>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 bg-slate-50 px-4 py-3 dark:border-slate-800 dark:bg-slate-800/60 sm:px-5">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenQuiz();
              }}
              className="inline-flex min-h-[42px] items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100"
            >
              <Award className="h-4 w-4 text-amber-600 dark:text-amber-400" />
              Take 12-Question Quiz
            </button>
            <a
              href="/database-normalization-explained/"
              target="_blank"
              rel="noopener"
              className="inline-flex min-h-[42px] items-center rounded-lg px-2.5 text-xs font-semibold text-sky-700 hover:underline dark:text-sky-300"
            >
              Read full guide
            </a>
          </div>

          <button
            type="button"
            onClick={onTryAnomalyLab}
            className="inline-flex min-h-[42px] items-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-500"
          >
            <FlaskConical className="h-4 w-4" />
            <span>Try the Anomaly Lab on your finished design</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
