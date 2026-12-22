import React, { Suspense, startTransition, useCallback, useDeferredValue, useEffect, useRef, useState } from 'react';
import { ChevronUp, GripHorizontal, GripVertical } from 'lucide-react';
import { GLOSSARY_ITEMS, GlossaryItem, MasteryQuestion } from './data/warehouseData';
import { useWarehouseStore } from './state/useWarehouseStore';
import { DatabaseView } from './components/DatabaseView';
import { TopBar } from './components/TopBar';
import { CoachCard } from './components/CoachCard';
import {
  GlossaryDrawer,
  HelpModal,
  InspectorTooltip,
  MasteryQuizModal,
} from './components/DrawersAndModals';
import { WelcomeTour, WelcomeTourBanner } from './components/WelcomeTour';
import { WarehouseSkeleton } from './components/WarehouseSkeleton';
import { WhyIdModal } from './components/WhyIdModal';
import { RecapScreen } from './components/RecapScreen';
import { TermProvider } from './components/Term';

const LazyWarehouseCanvas = React.lazy(() =>
  import('./warehouse/WarehouseCanvas').then((mod) => ({ default: mod.WarehouseCanvas })),
);

const TOUR_STORAGE_KEY = 'nw_tour_seen_v1';
const WHY_ID_STORAGE_KEY = 'nw_why_id_seen_v1';

function readTourSeen(): boolean {
  try {
    return window.localStorage.getItem(TOUR_STORAGE_KEY) === '1';
  } catch {
    return false;
  }
}

function writeTourSeen(): void {
  try {
    window.localStorage.setItem(TOUR_STORAGE_KEY, '1');
  } catch {
    // Ignore storage errors (private mode / blocked storage)
  }
}

function readWhyIdSeen(): boolean {
  try {
    return window.localStorage.getItem(WHY_ID_STORAGE_KEY) === '1';
  } catch {
    return false;
  }
}

function writeWhyIdSeen(): void {
  try {
    window.localStorage.setItem(WHY_ID_STORAGE_KEY, '1');
  } catch {
    // Ignore storage errors
  }
}

export default function App() {
  const store = useWarehouseStore();
  const deferredSnapshot = useDeferredValue(store.snapshot);
  const deferredHoveredEntity = useDeferredValue(store.hoveredEntity);

  const handleHoverEntity = useCallback(
    (target: Parameters<typeof store.setHoveredEntity>[0]) => {
      startTransition(() => {
        store.setHoveredEntity(target);
      });
    },
    [store.setHoveredEntity],
  );

  const [glossaryOpen, setGlossaryOpen] = useState(false);
  const [quizOpen, setQuizOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const [tourBannerVisible, setTourBannerVisible] = useState(() => !readTourSeen());
  const [tourOpen, setTourOpen] = useState(false);
  const [canLoad3D, setCanLoad3D] = useState(false);
  const [whyIdOpen, setWhyIdOpen] = useState(false);
  const [recapOpen, setRecapOpen] = useState(false);
  const whyIdShownRef = useRef(readWhyIdSeen());
  const prevStage3PassedRef = useRef(false);
  const skipNextSelectInspectRef = useRef(false);

  // Defer dynamic import of three.js + 3D warehouse chunk until after first paint
  useEffect(() => {
    const rafId = window.requestAnimationFrame(() => {
      setCanLoad3D(true);
    });
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  // Open "Why an ID?" explainer automatically the first time learner enters Stage 3
  useEffect(() => {
    if (store.stage === 3 && !whyIdShownRef.current) {
      whyIdShownRef.current = true;
      setWhyIdOpen(true);
    }
  }, [store.stage]);

  // Open RecapScreen automatically when Stage 3 is correctly completed
  useEffect(() => {
    const isStage3Passed = store.stage === 3 && store.stageProgress.passed;
    if (isStage3Passed && !prevStage3PassedRef.current) {
      setRecapOpen(true);
    }
    prevStage3PassedRef.current = isStage3Passed;
  }, [store.stage, store.stageProgress.passed]);

  // Desktop split percentage (left 3D pane width %)
  const [splitPercent, setSplitPercent] = useState(60);
  const isDraggingDividerRef = useRef(false);
  const workspaceRef = useRef<HTMLDivElement | null>(null);

  // Mobile bottom sheet height % (18 = peek, 52 = half, 84 = expanded)
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth < 768 : false,
  );
  const [sheetHeightPct, setSheetHeightPct] = useState(44);
  const sheetDragStartRef = useRef<{ y: number; startPct: number } | null>(null);

  useEffect(() => {
    const onResize = () => {
      setIsMobile(window.innerWidth < 768);
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  // Desktop divider drag handlers
  useEffect(() => {
    const onPointerMove = (e: PointerEvent) => {
      if (!isDraggingDividerRef.current || !workspaceRef.current) return;
      const rect = workspaceRef.current.getBoundingClientRect();
      const pct = ((e.clientX - rect.left) / rect.width) * 100;
      setSplitPercent(Math.max(40, Math.min(75, pct)));
    };
    const onPointerUp = () => {
      isDraggingDividerRef.current = false;
    };
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
    };
  }, []);

  // Mobile bottom sheet drag handlers
  const handleSheetHandleDown = (e: React.PointerEvent) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    sheetDragStartRef.current = { y: e.clientY, startPct: sheetHeightPct };
  };

  const handleSheetHandleMove = (e: React.PointerEvent) => {
    if (!sheetDragStartRef.current || !workspaceRef.current) return;
    const rect = workspaceRef.current.getBoundingClientRect();
    const dy = sheetDragStartRef.current.y - e.clientY;
    const deltaPct = (dy / rect.height) * 100;
    setSheetHeightPct(Math.max(15, Math.min(86, sheetDragStartRef.current.startPct + deltaPct)));
  };

  const handleSheetHandleUp = (e: React.PointerEvent) => {
    if (!sheetDragStartRef.current) return;
    const moved = Math.abs(e.clientY - sheetDragStartRef.current.y);
    sheetDragStartRef.current = null;
    if (moved < 6) {
      // Tap cycles peek -> half -> expanded -> peek
      setSheetHeightPct((prev) => (prev < 30 ? 52 : prev < 70 ? 84 : 16));
      return;
    }
    // Snap to nearest detent
    setSheetHeightPct((prev) => (prev < 28 ? 16 : prev < 68 ? 52 : 84));
  };

  const handleShowGlossaryInWarehouse = useCallback(
    (item: GlossaryItem) => {
      const target = item.highlightTarget;
      const matchingCrate = store.crates.find(
        (c) => c.name === target.name || c.id === target.name,
      );
      const matchingShelf = store.shelves.find(
        (s) => s.id === target.name || s.name.includes(target.name),
      );

      if (item.id === 'fd' || item.id === 'partial' || item.id === 'transitive') {
        store.setDependencyLens(true);
      }

      if (matchingCrate) {
        store.setSelectedEntity({
          type: 'crate',
          shelfId: matchingCrate.shelfId,
          crateId: matchingCrate.id,
          attrName: matchingCrate.name,
        });
        store.focusShelf(matchingCrate.shelfId);
        store.showFeedback('info', `${item.term}: Highlighted "${matchingCrate.name}" in the 3D warehouse.`);
      } else if (matchingShelf) {
        store.setSelectedEntity({
          type: 'shelf',
          shelfId: matchingShelf.id,
        });
        store.focusShelf(matchingShelf.id);
        store.showFeedback('info', `${item.term}: Focused shelf "${matchingShelf.name}".`);
      } else {
        store.focusShelf('all');
        store.showFeedback('info', `${item.term}: ${item.warehouseAnalogy}`);
      }
    },
    [store],
  );

  return (
    <TermProvider onShowInWarehouse={handleShowGlossaryInWarehouse}>
      <div className="flex h-screen w-screen flex-col overflow-hidden bg-slate-100 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <TopBar
        stage={store.stage}
        completedStages={store.completedStages}
        mode={store.mode}
        theme={store.theme}
        onSelectStage={(st) => store.loadStage(st)}
        onSelectMode={store.setMode}
        onReset={() => {
          store.resetWarehouse();
        }}
        onToggleTheme={() => store.setTheme((t) => (t === 'light' ? 'dark' : 'light'))}
        onOpenGlossary={() => setGlossaryOpen(true)}
        onOpenQuiz={() => setQuizOpen(true)}
        onOpenRecap={() => setRecapOpen(true)}
        onOpenHelp={() => setHelpOpen(true)}
      />

      {/* Main Workspace: Desktop Split-Screen or Mobile 3D + Bottom Sheet */}
      <main ref={workspaceRef} className="relative flex min-h-0 flex-1 overflow-hidden">
        {/* 3D Warehouse Pane */}
        <section
          style={!isMobile ? { width: `${splitPercent}%` } : undefined}
          className="relative h-full min-h-[280px] w-full overflow-hidden"
          aria-label="3D Warehouse Viewport"
        >
          {canLoad3D ? (
            <Suspense fallback={<WarehouseSkeleton />}>
              <LazyWarehouseCanvas
                stage={store.stage}
                shelves={store.shelves}
                crates={store.crates}
                snapshot={store.snapshot}
                theme={store.theme}
                dependencyLens={store.dependencyLens}
                hoveredEntity={store.hoveredEntity}
                selectedEntity={store.selectedEntity}
                focusShelfCmd={store.focusShelfCmd}
                unpackPulseNonce={store.unpackPulseNonce}
                activeAnomaly={store.activeAnomaly}
                onHoverEntity={handleHoverEntity}
                onSelectEntity={(target) => {
                  store.setSelectedEntity(target);
                  if (target && store.stage === 0) {
                    store.inspectStage0Target(target.attrName, target.rowKey);
                  }
                }}
                onMoveCrate={store.moveCrate}
              />
            </Suspense>
          ) : (
            <WarehouseSkeleton />
          )}

          <CoachCard
            stage={store.stage}
            stagePassed={store.stageProgress.passed}
            foundProblems={store.foundProblems}
            dependencyLens={store.dependencyLens}
            showHintText={store.showHintText}
            feedback={store.feedback}
            onToggleDependencyLens={() => store.setDependencyLens((v) => !v)}
            onToggleHint={() => store.setShowHintText((v) => !v)}
            onCheckMyWork={store.checkMyWork}
            onFocusAll={() => store.focusShelf('all')}
            onNextStage={(next) => store.loadStage(next)}
            onOpenWhyId={() => setWhyIdOpen(true)}
          />

          <InspectorTooltip
            selectedEntity={store.selectedEntity}
            snapshot={store.snapshot}
            mode={store.mode}
            onClose={() => store.setSelectedEntity(null)}
            onToggleCratePk={store.toggleCratePrimaryKey}
          />
        </section>

        {/* Desktop Draggable Divider */}
        {!isMobile && (
          <div
            role="separator"
            aria-orientation="vertical"
            aria-label="Resize 3D warehouse and Database View"
            onPointerDown={() => {
              isDraggingDividerRef.current = true;
            }}
            className="z-20 flex w-2.5 shrink-0 cursor-col-resize items-center justify-center border-x border-slate-200 bg-slate-100 transition-colors hover:bg-sky-100 dark:border-slate-800 dark:bg-slate-900 dark:hover:bg-sky-950"
          >
            <GripVertical className="h-4 w-4 text-slate-400" />
          </div>
        )}

        {/* Desktop Right Side Window */}
        {!isMobile && (
          <aside
            style={{ width: `${100 - splitPercent}%` }}
            className="h-full min-w-[300px] overflow-hidden"
            aria-label="Database View Side Window"
          >
            <DatabaseView
              stage={store.stage}
              mode={store.mode}
              snapshot={deferredSnapshot}
              activeTab={store.activeTab}
              setActiveTab={store.setActiveTab}
              hoveredEntity={deferredHoveredEntity}
              selectedEntity={store.selectedEntity}
              onHoverEntity={handleHoverEntity}
              onSelectEntity={(target) => {
                store.setSelectedEntity(target);
                if (skipNextSelectInspectRef.current) {
                  skipNextSelectInspectRef.current = false;
                  return;
                }
                if (target && store.stage === 0) {
                  store.inspectStage0Target(target.attrName, target.rowKey);
                }
              }}
              onInspectStage0Cell={(attrName, rowKey, isDup) => {
                skipNextSelectInspectRef.current = true;
                store.inspectStage0Target(attrName, rowKey, isDup);
              }}
              onFocusShelf={(id) => store.focusShelf(id)}
              activeAnomaly={store.activeAnomaly}
              onTriggerAnomaly={store.triggerAnomaly}
              onAddCustomShelf={store.addCustomShelf}
              onRenameShelf={store.renameShelf}
              onDeleteShelf={store.deleteShelf}
              onToggleCratePk={store.toggleCratePrimaryKey}
            />
          </aside>
        )}

        {/* Mobile / Portrait Bottom Sheet */}
        {isMobile && (
          <aside
            style={{ height: `${sheetHeightPct}%` }}
            className="absolute inset-x-0 bottom-0 z-30 flex flex-col overflow-hidden rounded-t-2xl border-t border-slate-300 bg-white shadow-2xl transition-[height] duration-150 ease-out dark:border-slate-700 dark:bg-slate-900"
            aria-label="Database View Bottom Sheet"
          >
            <div
              onPointerDown={handleSheetHandleDown}
              onPointerMove={handleSheetHandleMove}
              onPointerUp={handleSheetHandleUp}
              onPointerCancel={handleSheetHandleUp}
              className="flex shrink-0 touch-none cursor-ns-resize items-center justify-between border-b border-slate-200 bg-slate-50 px-4 py-2 dark:border-slate-800 dark:bg-slate-800/80"
            >
              <span className="text-xs font-bold text-slate-700 dark:text-slate-200">
                Database View ({store.snapshot.tables.length} tables)
              </span>
              <GripHorizontal className="h-5 w-5 text-slate-400" />
              <span className="inline-flex items-center gap-0.5 text-[11px] font-medium text-sky-600 dark:text-sky-400">
                <ChevronUp className={`h-3.5 w-3.5 transition-transform ${sheetHeightPct > 65 ? 'rotate-180' : ''}`} />
                {sheetHeightPct < 30 ? 'Expand' : 'Slide'}
              </span>
            </div>
            <div className="min-h-0 flex-1 overflow-hidden">
              <DatabaseView
                stage={store.stage}
                mode={store.mode}
                snapshot={deferredSnapshot}
                activeTab={store.activeTab}
                setActiveTab={store.setActiveTab}
                hoveredEntity={deferredHoveredEntity}
                selectedEntity={store.selectedEntity}
                onHoverEntity={handleHoverEntity}
                onSelectEntity={(target) => {
                  store.setSelectedEntity(target);
                  if (skipNextSelectInspectRef.current) {
                    skipNextSelectInspectRef.current = false;
                    return;
                  }
                  if (target && store.stage === 0) {
                    store.inspectStage0Target(target.attrName, target.rowKey);
                  }
                }}
                onInspectStage0Cell={(attrName, rowKey, isDup) => {
                  skipNextSelectInspectRef.current = true;
                  store.inspectStage0Target(attrName, rowKey, isDup);
                }}
                onFocusShelf={(id) => store.focusShelf(id)}
                activeAnomaly={store.activeAnomaly}
                onTriggerAnomaly={store.triggerAnomaly}
                onAddCustomShelf={store.addCustomShelf}
                onRenameShelf={store.renameShelf}
                onDeleteShelf={store.deleteShelf}
                onToggleCratePk={store.toggleCratePrimaryKey}
              />
            </div>
          </aside>
        )}

        <WelcomeTourBanner
          visible={tourBannerVisible && !tourOpen}
          isMobile={isMobile}
          mobileSheetHeightPct={sheetHeightPct}
          onStart={() => {
            writeTourSeen();
            setTourBannerVisible(false);
            setTourOpen(true);
          }}
          onDismiss={() => {
            writeTourSeen();
            setTourBannerVisible(false);
          }}
        />
      </main>

      <GlossaryDrawer
        open={glossaryOpen}
        onClose={() => setGlossaryOpen(false)}
        onShowInWarehouse={handleShowGlossaryInWarehouse}
      />

      <MasteryQuizModal
        open={quizOpen}
        onClose={() => setQuizOpen(false)}
        onReviewConcept={(q: MasteryQuestion) => {
          store.loadStage(q.reviewTarget.stage, `Reviewing "${q.conceptLabel}" on Stage ${q.reviewTarget.stage}.`);
          if (q.reviewTarget.glossaryId) {
            const gItem = GLOSSARY_ITEMS.find((g) => g.id === q.reviewTarget.glossaryId);
            if (gItem) {
              setGlossaryOpen(true);
            }
          }
        }}
      />

      <HelpModal
        open={helpOpen}
        onClose={() => setHelpOpen(false)}
        onReplayTour={() => {
          setTourBannerVisible(false);
          setTourOpen(true);
        }}
      />

      <WelcomeTour
        open={tourOpen}
        onClose={() => {
          writeTourSeen();
          setTourBannerVisible(false);
          setTourOpen(false);
        }}
      />

      <WhyIdModal
        open={whyIdOpen}
        onClose={() => {
          writeWhyIdSeen();
          setWhyIdOpen(false);
        }}
      />

      <RecapScreen
        open={recapOpen}
        onClose={() => setRecapOpen(false)}
        onOpenQuiz={() => setQuizOpen(true)}
        onTryAnomalyLab={() => {
          setRecapOpen(false);
          if (store.stage === 3 && store.stageProgress.passed) {
            store.setActiveTab('anomalies');
          } else {
            store.loadCompleted3NF();
          }
          if (isMobile && sheetHeightPct < 45) {
            setSheetHeightPct(58);
          }
        }}
      />
      </div>
    </TermProvider>
  );
}
