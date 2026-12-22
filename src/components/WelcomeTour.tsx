import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Compass,
  KeyRound,
  Layers,
  X,
} from 'lucide-react';

interface WelcomeTourBannerProps {
  visible: boolean;
  isMobile?: boolean;
  mobileSheetHeightPct?: number;
  onStart: () => void;
  onDismiss: () => void;
}

export const WelcomeTourBanner: React.FC<WelcomeTourBannerProps> = ({
  visible,
  isMobile = false,
  mobileSheetHeightPct = 44,
  onStart,
  onDismiss,
}) => {
  if (!visible) return null;

  const pinTopOnMobile = isMobile && mobileSheetHeightPct > 60;
  const mobileStyle =
    isMobile && !pinTopOnMobile
      ? { bottom: `calc(${mobileSheetHeightPct}% + 10px)` }
      : undefined;

  return (
    <div
      role="region"
      aria-label="Quick tour invitation"
      style={mobileStyle}
      className={`pointer-events-auto z-40 flex max-w-md flex-wrap items-center justify-between gap-2.5 rounded-xl border border-slate-300 bg-white/95 px-3.5 py-2.5 shadow-lg dark:border-slate-700 dark:bg-slate-900/95 ${
        isMobile
          ? pinTopOnMobile
            ? 'absolute top-2.5 left-3 right-3 mx-auto'
            : 'absolute left-3 right-3 mx-auto'
          : 'fixed bottom-3 left-3'
      }`}
    >
      <div className="flex min-w-0 items-center gap-2.5">
        <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-sky-100 text-sky-700 dark:bg-sky-950 dark:text-sky-300">
          <Compass className="h-4 w-4" />
        </span>
        <div className="min-w-0">
          <div className="text-xs font-bold text-slate-900 dark:text-white">
            Take the 60-second tour
          </div>
          <div className="text-[11px] text-slate-600 dark:text-slate-400">
            Learn tables, rows, columns, and keys first.
          </div>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-1.5">
        <button
          type="button"
          onClick={onDismiss}
          className="inline-flex min-h-[38px] items-center rounded-lg border border-slate-200 px-3 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
        >
          Dismiss
        </button>
        <button
          type="button"
          onClick={onStart}
          className="inline-flex min-h-[38px] items-center rounded-lg bg-slate-900 px-3 text-xs font-semibold text-white hover:bg-slate-800 dark:bg-sky-600 dark:hover:bg-sky-500"
        >
          Start
        </button>
      </div>
    </div>
  );
};

interface WelcomeTourProps {
  open: boolean;
  onClose: () => void;
}

const SLIDE_COUNT = 5;

export const WelcomeTour: React.FC<WelcomeTourProps> = ({ open, onClose }) => {
  const [slide, setSlide] = useState(0);

  useEffect(() => {
    if (open) {
      setSlide(0);
    }
  }, [open]);

  if (!open) return null;

  const isFirst = slide === 0;
  const isLast = slide === SLIDE_COUNT - 1;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-3 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Welcome Tour"
    >
      <div className="flex max-h-[92vh] w-full max-w-lg flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-700 dark:bg-slate-900">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3 dark:border-slate-800">
          <div className="text-xs font-bold text-slate-500 dark:text-slate-400">
            Quick Tour · {slide + 1} of {SLIDE_COUNT}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex min-h-[36px] items-center gap-1 rounded-lg px-2.5 text-xs font-semibold text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            <span>Skip</span>
            <X className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* Slide Body */}
        <div className="nw-scroll flex-1 overflow-y-auto p-4 sm:p-5">
          {slide === 0 && (
            <div className="space-y-3">
              <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
                A database is a warehouse of facts.
              </h2>
              <p className="text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                Our Kampala school-supplies shop stores facts in neat grids. Here are three customers:
              </p>
              <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-700">
                <table className="w-full border-collapse text-left text-xs">
                  <thead className="bg-slate-100 dark:bg-slate-800">
                    <tr>
                      <th className="px-3 py-2 font-bold text-slate-700 dark:text-slate-200">CustomerName</th>
                      <th className="px-3 py-2 font-bold text-slate-700 dark:text-slate-200">CustomerCity</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                    <tr>
                      <td className="px-3 py-2 font-medium">Aisha</td>
                      <td className="px-3 py-2">Kampala</td>
                    </tr>
                    <tr>
                      <td className="px-3 py-2 font-medium">Brian</td>
                      <td className="px-3 py-2">Jinja</td>
                    </tr>
                    <tr>
                      <td className="px-3 py-2 font-medium">Carol</td>
                      <td className="px-3 py-2">Kampala</td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                In our 3D warehouse, each table is a sturdy shelf holding crates and boxes.
              </p>
            </div>
          )}

          {slide === 1 && (
            <div className="space-y-3">
              <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
                Table, Row, and Column
              </h2>
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-700 dark:bg-slate-800/60">
                <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-[11px] font-bold">
                  <span className="inline-flex items-center gap-1 rounded bg-sky-100 px-2 py-0.5 text-sky-900 dark:bg-sky-950 dark:text-sky-200">
                    <Layers className="h-3 w-3" /> Table = one shelf (Customers)
                  </span>
                  <span className="inline-flex items-center gap-1 rounded bg-teal-100 px-2 py-0.5 text-teal-900 dark:bg-teal-950 dark:text-teal-200">
                    Column = one fact (City) <ArrowDown className="h-3 w-3" />
                  </span>
                </div>
                <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-900">
                  <table className="w-full border-collapse text-left text-xs">
                    <thead className="bg-slate-100 dark:bg-slate-800">
                      <tr>
                        <th className="px-3 py-1.5 font-bold">CustomerName</th>
                        <th className="bg-teal-50 px-3 py-1.5 font-bold text-teal-900 dark:bg-teal-950/60 dark:text-teal-200">
                          CustomerCity
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr className="bg-amber-50 font-semibold text-amber-950 dark:bg-amber-950/40 dark:text-amber-100">
                        <td className="px-3 py-2">Aisha</td>
                        <td className="px-3 py-2">Kampala ← Row (one whole line)</td>
                      </tr>
                      <tr className="border-t border-slate-100 dark:border-slate-800">
                        <td className="px-3 py-1.5">Brian</td>
                        <td className="px-3 py-1.5">Jinja</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
              <ul className="space-y-1 text-xs text-slate-700 dark:text-slate-300">
                <li><strong>Table</strong> = one shelf.</li>
                <li><strong>Row</strong> = one record (Aisha’s whole line).</li>
                <li><strong>Column</strong> = one kind of fact (City).</li>
              </ul>
            </div>
          )}

          {slide === 2 && (
            <div className="space-y-3">
              <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
                What is a Key?
              </h2>
              <p className="text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                A key is a label that is different for every row, like a shop receipt number.
              </p>
              <div className="overflow-x-auto rounded-xl border border-amber-300 bg-amber-50/40 dark:border-amber-800 dark:bg-amber-950/30">
                <table className="w-full border-collapse text-left text-xs">
                  <thead className="bg-amber-100/80 dark:bg-amber-950/60">
                    <tr>
                      <th className="px-3 py-2 font-bold text-amber-950 dark:text-amber-200">
                        <span className="inline-flex items-center gap-1">
                          <KeyRound className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400" />
                          OrderID (Key)
                        </span>
                      </th>
                      <th className="px-3 py-2 font-bold">OrderDate</th>
                      <th className="px-3 py-2 font-bold">Customer</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-amber-200/70 font-mono text-[11px] dark:divide-amber-900/50">
                    <tr>
                      <td className="px-3 py-2 font-bold">O1</td>
                      <td className="px-3 py-2">2026-03-01</td>
                      <td className="px-3 py-2 font-sans">Aisha</td>
                    </tr>
                    <tr>
                      <td className="px-3 py-2 font-bold">O2</td>
                      <td className="px-3 py-2">2026-03-02</td>
                      <td className="px-3 py-2 font-sans">Brian</td>
                    </tr>
                    <tr>
                      <td className="px-3 py-2 font-bold">O3</td>
                      <td className="px-3 py-2">2026-03-04</td>
                      <td className="px-3 py-2 font-sans">Aisha</td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <p className="text-xs text-slate-700 dark:text-slate-300">
                Notice Aisha placed O1 and O3. The gold key <span className="font-mono font-bold">OrderID</span> finds ONE exact row every time.
              </p>
            </div>
          )}

          {slide === 3 && (
            <div className="space-y-3">
              <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
                Why messy tables hurt
              </h2>
              <p className="text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                Imagine one giant table where “Kampala” is typed 50 times across 50 orders.
              </p>
              <div className="rounded-xl border border-red-200 bg-red-50/70 p-3 dark:border-red-900 dark:bg-red-950/40">
                <div className="flex items-center gap-1.5 text-xs font-bold text-red-900 dark:text-red-200">
                  <AlertTriangle className="h-4 w-4 shrink-0" />
                  <span>What if Kampala is renamed? Or Pen changes from 1,500 to 1,800 UGX?</span>
                </div>
                <div className="mt-2 grid grid-cols-2 gap-1.5 font-mono text-[11px] text-red-950 dark:text-red-100">
                  <div className="rounded bg-white/80 px-2 py-1 dark:bg-slate-900/80">O1 · Aisha · Kampala</div>
                  <div className="rounded bg-white/80 px-2 py-1 dark:bg-slate-900/80">O3 · Aisha · Kampala</div>
                  <div className="rounded bg-white/80 px-2 py-1 dark:bg-slate-900/80">O4 · Carol · Kampala</div>
                  <div className="rounded bg-white/80 px-2 py-1 dark:bg-slate-900/80">... 47 more copies!</div>
                </div>
              </div>
              <p className="flex items-start gap-1.5 text-xs font-medium text-slate-800 dark:text-slate-200">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                <span>
                  <strong>Normalization</strong> means tidy storage so each fact lives in one place.
                </span>
              </p>
            </div>
          )}

          {slide === 4 && (
            <div className="space-y-3">
              <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
                How this app works
              </h2>
              <ul className="space-y-2 text-xs text-slate-700 dark:text-slate-300">
                <li>1. Drag <strong>crates</strong> (columns) onto <strong>shelves</strong> (tables) in the 3D warehouse.</li>
                <li>2. Read the <strong>Coach card</strong> at the top for simple rules and hints.</li>
                <li>3. Watch the <strong>Database View</strong> on the right update live.</li>
              </ul>
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-700 dark:bg-slate-800/60">
                <div className="mb-2 text-[11px] font-bold text-slate-500 dark:text-slate-400">
                  Your learning path
                </div>
                <div className="flex flex-wrap items-center justify-between gap-1 text-xs font-bold">
                  <span className="rounded-lg bg-orange-100 px-2.5 py-1 text-orange-900 dark:bg-orange-950 dark:text-orange-200">
                    0. Messy
                  </span>
                  <span aria-hidden="true">›</span>
                  <span className="rounded-lg bg-sky-100 px-2.5 py-1 text-sky-900 dark:bg-sky-950 dark:text-sky-200">
                    1. 1NF
                  </span>
                  <span aria-hidden="true">›</span>
                  <span className="rounded-lg bg-amber-100 px-2.5 py-1 text-amber-900 dark:bg-amber-950 dark:text-amber-200">
                    2. 2NF
                  </span>
                  <span aria-hidden="true">›</span>
                  <span className="rounded-lg bg-emerald-100 px-2.5 py-1 text-emerald-900 dark:bg-emerald-950 dark:text-emerald-200">
                    3. 3NF
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer with Progress Dots + Back/Next */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 px-4 py-3 dark:border-slate-800">
          <div className="flex items-center gap-1.5" aria-label="Tour progress">
            {Array.from({ length: SLIDE_COUNT }).map((_, i) => (
              <button
                key={i}
                type="button"
                onClick={() => setSlide(i)}
                aria-label={`Go to slide ${i + 1}`}
                className={`h-2.5 rounded-full transition-all ${
                  i === slide
                    ? 'w-6 bg-slate-900 dark:bg-sky-500'
                    : 'w-2.5 bg-slate-300 hover:bg-slate-400 dark:bg-slate-700'
                }`}
              />
            ))}
          </div>

          <div className="flex items-center gap-2">
            {!isFirst && (
              <button
                type="button"
                onClick={() => setSlide((s) => Math.max(0, s - 1))}
                className="inline-flex min-h-[44px] items-center gap-1 rounded-xl border border-slate-200 px-3.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Back
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                if (isLast) onClose();
                else setSlide((s) => Math.min(SLIDE_COUNT - 1, s + 1));
              }}
              className="inline-flex min-h-[44px] items-center gap-1 rounded-xl bg-slate-900 px-4 text-xs font-semibold text-white hover:bg-slate-800 dark:bg-sky-600 dark:hover:bg-sky-500"
            >
              <span>{isLast ? 'Start Exploring' : 'Next'}</span>
              {!isLast && <ArrowRight className="h-3.5 w-3.5" />}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
