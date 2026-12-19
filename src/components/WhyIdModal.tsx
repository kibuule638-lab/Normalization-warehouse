import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  KeyRound,
  Link2,
  Sparkles,
  X,
} from 'lucide-react';

interface WhyIdModalProps {
  open: boolean;
  onClose: () => void;
}

const PANELS = [
  { id: 'repeat', title: 'Why use an ID?' },
  { id: 'codes', title: 'Give each person a key' },
  { id: 'shrink', title: 'Link with the code' },
];

export const WhyIdModal: React.FC<WhyIdModalProps> = ({ open, onClose }) => {
  const [step, setStep] = useState(0);

  useEffect(() => {
    if (open) {
      setStep(0);
    }
  }, [open]);

  if (!open) return null;

  const isLast = step === PANELS.length - 1;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-3 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Why use CustomerID in 3NF"
    >
      <div className="flex max-h-[92vh] w-full max-w-lg flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-700 dark:bg-slate-900">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300">
              <KeyRound className="h-4 w-4" />
            </span>
            <div>
              <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                Why an ID? (Before 3NF)
              </h2>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Panel {step + 1} of {PANELS.length} · {PANELS[step].title}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close Why an ID explainer"
            className="inline-flex min-h-[38px] min-w-[38px] items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <div className="nw-scroll flex-1 overflow-y-auto p-4 sm:p-5">
          {step === 0 && (
            <div className="space-y-3">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Names can repeat.
              </h3>
              <p className="text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                Suppose a new customer named Aisha joins from Jinja. Now two customers share the same name.
              </p>

              <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-700">
                <table className="w-full border-collapse text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-800">
                      <th className="px-3 py-2 font-semibold text-slate-700 dark:text-slate-200">CustomerName</th>
                      <th className="px-3 py-2 font-semibold text-slate-700 dark:text-slate-200">CustomerCity</th>
                    </tr>
                  </thead>
                  <tbody className="font-mono text-[11px]">
                    <tr className="border-b border-slate-100 bg-amber-50/70 dark:border-slate-800 dark:bg-amber-950/30">
                      <td className="px-3 py-2 font-bold text-amber-950 dark:text-amber-200">Aisha</td>
                      <td className="px-3 py-2 text-slate-700 dark:text-slate-300">Kampala</td>
                    </tr>
                    <tr className="bg-amber-50/70 dark:bg-amber-950/30">
                      <td className="px-3 py-2 font-bold text-amber-950 dark:text-amber-200">Aisha</td>
                      <td className="px-3 py-2 text-slate-700 dark:text-slate-300">Jinja</td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <div className="flex items-start gap-2 rounded-xl border border-amber-300 bg-amber-50 p-3 text-xs text-amber-950 dark:border-amber-800 dark:bg-amber-950/50 dark:text-amber-100">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
                <div>
                  <div className="font-bold">Which Aisha placed order O7?</div>
                  <p className="mt-0.5">
                    If an order only saves the name &ldquo;Aisha&rdquo;, the shop cannot tell them apart.
                  </p>
                </div>
              </div>
            </div>
          )}

          {step === 1 && (
            <div className="space-y-3">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                So give every customer a code that never repeats.
              </h3>
              <p className="text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                Each person gets a unique CustomerID. Even two Aishas have different codes.
              </p>

              <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-700">
                <div className="flex items-center gap-1.5 border-b border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-bold text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100">
                  <KeyRound className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400" />
                  <span>Customers shelf</span>
                </div>
                <table className="w-full border-collapse text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50/60 dark:border-slate-700 dark:bg-slate-800/50">
                      <th className="px-3 py-2 font-semibold text-amber-800 dark:text-amber-300">
                        <span className="inline-flex items-center gap-1">
                          <KeyRound className="h-3.5 w-3.5" />
                          CustomerID
                        </span>
                      </th>
                      <th className="px-3 py-2 font-semibold text-slate-700 dark:text-slate-200">CustomerName</th>
                      <th className="px-3 py-2 font-semibold text-slate-700 dark:text-slate-200">CustomerCity</th>
                    </tr>
                  </thead>
                  <tbody className="font-mono text-[11px]">
                    <tr className="border-b border-slate-100 dark:border-slate-800">
                      <td className="px-3 py-2 font-bold text-amber-800 dark:text-amber-300">C1</td>
                      <td className="px-3 py-2 text-slate-800 dark:text-slate-200">Aisha</td>
                      <td className="px-3 py-2 text-slate-700 dark:text-slate-300">Kampala</td>
                    </tr>
                    <tr className="border-b border-slate-100 dark:border-slate-800">
                      <td className="px-3 py-2 font-bold text-amber-800 dark:text-amber-300">C2</td>
                      <td className="px-3 py-2 text-slate-800 dark:text-slate-200">Brian</td>
                      <td className="px-3 py-2 text-slate-700 dark:text-slate-300">Jinja</td>
                    </tr>
                    <tr>
                      <td className="px-3 py-2 font-bold text-amber-800 dark:text-amber-300">C3</td>
                      <td className="px-3 py-2 text-slate-800 dark:text-slate-200">Carol</td>
                      <td className="px-3 py-2 text-slate-700 dark:text-slate-300">Kampala</td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <div className="rounded-xl bg-emerald-50 p-3 text-xs text-emerald-950 dark:bg-emerald-950/40 dark:text-emerald-100">
                <span className="font-bold">Gold Key Plate: </span>
                C1, C2, and C3 never clash, even if another Aisha shops tomorrow.
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-3">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Now an order only needs to remember the code (CustomerID).
              </h3>
              <p className="text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                Everything about the customer lives on the Customers shelf. Watch Orders shrink:
              </p>

              <div className="space-y-2.5">
                <div className="rounded-xl border border-red-200 bg-red-50/70 p-3 dark:border-red-900 dark:bg-red-950/30">
                  <div className="text-[11px] font-bold text-red-900 dark:text-red-200">
                    Before (2NF Orders — bloated)
                  </div>
                  <div className="mt-1.5 flex flex-wrap items-center gap-1 font-mono text-[11px]">
                    <span className="rounded bg-white px-2 py-0.5 font-semibold text-amber-800 dark:bg-slate-900 dark:text-amber-300">
                      OrderID
                    </span>
                    <span className="rounded bg-white px-2 py-0.5 text-slate-700 dark:bg-slate-900 dark:text-slate-300">
                      OrderDate
                    </span>
                    <span className="rounded bg-red-200/80 px-2 py-0.5 text-red-950 line-through dark:bg-red-900/70 dark:text-red-100">
                      CustomerName
                    </span>
                    <span className="rounded bg-red-200/80 px-2 py-0.5 text-red-950 line-through dark:bg-red-900/70 dark:text-red-100">
                      CustomerCity
                    </span>
                  </div>
                </div>

                <div className="flex justify-center text-slate-400">
                  <ArrowRight className="h-4 w-4 rotate-90" />
                </div>

                <div className="rounded-xl border border-emerald-300 bg-emerald-50/70 p-3 dark:border-emerald-800 dark:bg-emerald-950/30">
                  <div className="text-[11px] font-bold text-emerald-900 dark:text-emerald-200">
                    After (3NF Orders — clean &amp; linked)
                  </div>
                  <div className="mt-1.5 flex flex-wrap items-center gap-1.5 font-mono text-[11px]">
                    <span className="inline-flex items-center gap-1 rounded bg-white px-2 py-0.5 font-semibold text-amber-800 dark:bg-slate-900 dark:text-amber-300">
                      <KeyRound className="h-3 w-3" />
                      OrderID
                    </span>
                    <span className="rounded bg-white px-2 py-0.5 text-slate-700 dark:bg-slate-900 dark:text-slate-300">
                      OrderDate
                    </span>
                    <span className="inline-flex items-center gap-1 rounded border border-blue-300 bg-blue-100 px-2 py-0.5 font-bold text-blue-900 dark:border-blue-700 dark:bg-blue-950 dark:text-blue-200">
                      <Link2 className="h-3 w-3" />
                      CustomerID
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex items-start gap-2 rounded-xl bg-sky-50 p-3 text-xs text-sky-950 dark:bg-sky-950/50 dark:text-sky-100">
                <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-sky-600 dark:text-sky-400" />
                <span>
                  Drag <span className="font-bold">CustomerName</span> and{' '}
                  <span className="font-bold">CustomerCity</span> onto{' '}
                  <span className="font-bold">Customers</span> to create that link!
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Footer with dots + Back / Next */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 bg-slate-50 px-4 py-3 dark:border-slate-800 dark:bg-slate-800/60">
          <div className="flex items-center gap-1.5" aria-label="Explainer progress">
            {PANELS.map((p, idx) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setStep(idx)}
                aria-label={`Go to panel ${idx + 1}: ${p.title}`}
                className={`h-2.5 rounded-full transition-all ${
                  idx === step
                    ? 'w-6 bg-slate-900 dark:bg-sky-500'
                    : 'w-2.5 bg-slate-300 hover:bg-slate-400 dark:bg-slate-600'
                }`}
              />
            ))}
          </div>

          <div className="flex items-center gap-2">
            {step > 0 && (
              <button
                type="button"
                onClick={() => setStep((s) => Math.max(0, s - 1))}
                className="inline-flex min-h-[40px] items-center gap-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-200"
              >
                <ChevronLeft className="h-4 w-4" />
                Back
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                if (isLast) onClose();
                else setStep((s) => Math.min(PANELS.length - 1, s + 1));
              }}
              className="inline-flex min-h-[40px] items-center gap-1 rounded-lg bg-slate-900 px-4 py-1.5 text-xs font-bold text-white hover:bg-slate-800 dark:bg-sky-600 dark:hover:bg-sky-500"
            >
              <span>{isLast ? 'Start 3NF' : 'Next'}</span>
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
