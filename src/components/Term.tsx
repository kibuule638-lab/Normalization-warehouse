import React, { createContext, useCallback, useContext, useEffect, useId, useRef, useState } from 'react';
import { Eye } from 'lucide-react';
import { GLOSSARY_ITEMS, GlossaryItem, TERM_DEFS } from '../data/warehouseData';

interface TermContextValue {
  claimFirstOccurrence: (termKey: string, instanceId: string) => boolean;
  onShowInWarehouse?: (item: GlossaryItem) => void;
}

const TermContext = createContext<TermContextValue>({
  claimFirstOccurrence: () => false,
});

export const TermProvider: React.FC<{
  children: React.ReactNode;
  onShowInWarehouse?: (item: GlossaryItem) => void;
}> = ({ children, onShowInWarehouse }) => {
  // Tracks which rendered instanceId claimed the first-occurrence inline bracket per term in this session
  const firstClaimedRef = useRef<Map<string, string>>(new Map());

  const claimFirstOccurrence = useCallback((termKey: string, instanceId: string) => {
    const existing = firstClaimedRef.current.get(termKey);
    if (!existing) {
      firstClaimedRef.current.set(termKey, instanceId);
      return true;
    }
    return existing === instanceId;
  }, []);

  return (
    <TermContext.Provider value={{ claimFirstOccurrence, onShowInWarehouse }}>
      {children}
    </TermContext.Provider>
  );
};

interface TermProps {
  termKey: string;
  children?: React.ReactNode;
}

export const Term: React.FC<TermProps> = ({ termKey, children }) => {
  const normalizedKey = termKey.toLowerCase();
  const def = TERM_DEFS[normalizedKey];
  const instanceId = useId();
  const { claimFirstOccurrence, onShowInWarehouse } = useContext(TermContext);

  const [isFirstOccurrence] = useState(() =>
    def ? claimFirstOccurrence(normalizedKey, instanceId) : false,
  );
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLSpanElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const handleOutside = (e: PointerEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    window.addEventListener('pointerdown', handleOutside);
    return () => window.removeEventListener('pointerdown', handleOutside);
  }, [open]);

  if (!def) {
    return <>{children ?? termKey}</>;
  }

  const glossaryItem = GLOSSARY_ITEMS.find((g) => g.id === def.glossaryId);

  return (
    <span
      ref={containerRef}
      className="relative inline"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
    >
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          setOpen((v) => !v);
        }}
        className="inline cursor-help border-b border-dotted border-sky-600 font-semibold text-inherit hover:text-sky-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 dark:border-sky-400 dark:hover:text-sky-300"
      >
        {children ?? def.label}
      </button>
      {isFirstOccurrence && (
        <span className="text-slate-600 dark:text-slate-300"> [{def.definition}]</span>
      )}
      {open && (
        <span
          role="tooltip"
          className="absolute bottom-full left-0 z-50 mb-1.5 block w-64 rounded-xl border border-slate-200 bg-white p-2.5 text-left text-[11px] leading-snug font-normal text-slate-800 shadow-lg dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
        >
          <span className="block font-bold capitalize text-slate-900 dark:text-white">{def.label}</span>
          <span className="mt-1 block text-slate-600 dark:text-slate-300">{def.definition}.</span>
          {glossaryItem && onShowInWarehouse && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onShowInWarehouse(glossaryItem);
                setOpen(false);
              }}
              className="mt-2 inline-flex min-h-[30px] items-center gap-1 rounded-md bg-sky-50 px-2 py-1 text-[11px] font-semibold text-sky-800 hover:bg-sky-100 dark:bg-sky-950 dark:text-sky-200"
            >
              <Eye className="h-3 w-3" />
              Show me in the warehouse
            </button>
          )}
        </span>
      )}
    </span>
  );
};

// Regex matching all known terms (longest phrases first so "composite key" beats "key")
const TERM_PATTERN = new RegExp(
  `\\b(${Object.keys(TERM_DEFS)
    .sort((a, b) => b.length - a.length)
    .map((k) => k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
    .join('|')})\\b`,
  'gi',
);

export const TermText: React.FC<{ text: string }> = ({ text }) => {
  const parts: React.ReactNode[] = [];
  let lastIdx = 0;
  const regex = new RegExp(TERM_PATTERN.source, 'gi');
  let match: RegExpExecArray | null;

  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIdx) {
      parts.push(text.slice(lastIdx, match.index));
    }
    const matchedWord = match[0];
    parts.push(
      <Term key={`${match.index}-${matchedWord}`} termKey={matchedWord}>
        {matchedWord}
      </Term>,
    );
    lastIdx = regex.lastIndex;
  }

  if (lastIdx < text.length) {
    parts.push(text.slice(lastIdx));
  }

  return <>{parts}</>;
};
