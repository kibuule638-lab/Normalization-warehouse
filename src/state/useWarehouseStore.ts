import { startTransition, useCallback, useEffect, useMemo, useState } from 'react';
import {
  AnomalyResult,
  AnomalyType,
  CrateState,
  DatabaseTab,
  InteractionMode,
  ShelfState,
  STAGE0_PROBLEMS,
  Stage0ProblemId,
  StageId,
  WarehouseSnapshot,
  computeWarehouseSnapshot,
  evaluateDesignForStage,
  getCompletedSetupForStage,
  getInitialSetupForStage,
  runAnomalySimulation,
  validateGuidedDrop,
} from '../data/warehouseData';

export interface HoverTarget {
  type: 'shelf' | 'crate' | 'row';
  shelfId?: string;
  crateId?: string;
  rowKey?: string;
  attrName?: string;
}

export interface FeedbackMessage {
  id: number;
  tone: 'info' | 'success' | 'warning' | 'error';
  text: string;
}

function readInitialStageFromHash(): StageId {
  if (typeof window === 'undefined') return 0;
  const match = /^#stage-([0-3])$/.exec(window.location.hash);
  if (!match) return 0;
  return Number(match[1]) as StageId;
}

function writeStageHash(nextStage: StageId): void {
  if (typeof window === 'undefined') return;
  const targetHash = `#stage-${nextStage}`;
  if (window.location.hash !== targetHash) {
    try {
      window.history.replaceState(null, '', targetHash);
    } catch {
      // Ignore history restrictions in sandboxed contexts
    }
  }
}

function defaultStageMessage(stage: StageId): string {
  return stage === 0
    ? 'Stage 0 (Unnormalized): One huge cluttered ShopData shelf with crammed lists inside cells.'
    : stage === 1
      ? 'Stage 1 (1NF): Drag "Items" into the OrderLines Unpack Bay and "CustomerPhones" onto the CustomerPhone shelf.'
      : stage === 2
        ? 'Stage 2 (2NF): Move crates that depend on only half of (OrderID, ProductID) onto Products or Orders.'
        : 'Stage 3 (3NF): Break the red transitive chain by moving CustomerName and CustomerCity onto Customers.';
}

export function useWarehouseStore() {
  const initialStage = useMemo(() => readInitialStageFromHash(), []);
  const initialSetup = useMemo(() => getInitialSetupForStage(initialStage), [initialStage]);

  const [stage, setStageState] = useState<StageId>(initialStage);
  const [mode, setModeState] = useState<InteractionMode>('guided');

  const [shelves, setShelves] = useState<ShelfState[]>(initialSetup.shelves);
  const [crates, setCrates] = useState<CrateState[]>(initialSetup.crates);
  const [itemsUnpacked, setItemsUnpacked] = useState<boolean>(initialSetup.itemsUnpacked);
  const [phonesUnpacked, setPhonesUnpacked] = useState<boolean>(initialSetup.phonesUnpacked);

  const [completedStages, setCompletedStages] = useState<Record<StageId, boolean>>({
    0: true,
    1: false,
    2: false,
    3: false,
  });

  const [dependencyLens, setDependencyLens] = useState<boolean>(initialStage >= 2);
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const [activeTab, setActiveTab] = useState<DatabaseTab>('tables');
  const [hoveredEntity, setHoveredEntity] = useState<HoverTarget | null>(null);
  const [selectedEntity, setSelectedEntity] = useState<HoverTarget | null>(null);
  const [feedback, setFeedback] = useState<FeedbackMessage | null>({
    id: 1,
    tone: 'info',
    text:
      initialStage === 0
        ? 'Welcome! Explore the messy ShopData shelf on the left and its live table on the right. Advance to 1NF when ready.'
        : defaultStageMessage(initialStage),
  });
  const [focusShelfCmd, setFocusShelfCmd] = useState<{ shelfId: string | 'all'; nonce: number }>({
    shelfId: 'all',
    nonce: 0,
  });
  const [unpackPulseNonce, setUnpackPulseNonce] = useState<number>(0);
  const [activeAnomaly, setActiveAnomaly] = useState<(AnomalyResult & { nonce: number }) | null>(null);
  const [showHintText, setShowHintText] = useState<boolean>(false);
  const [foundProblems, setFoundProblems] = useState<Stage0ProblemId[]>([]);

  // Sync dark mode class on <html>
  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
  }, [theme]);

  const showFeedback = useCallback((tone: FeedbackMessage['tone'], text: string) => {
    setFeedback({ id: Date.now() + Math.random(), tone, text });
  }, []);

  const loadStage = useCallback(
    (nextStage: StageId, customNotice?: string) => {
      const setup = getInitialSetupForStage(nextStage);
      setStageState(nextStage);
      writeStageHash(nextStage);
      setShelves(setup.shelves);
      setCrates(setup.crates);
      setItemsUnpacked(setup.itemsUnpacked);
      setPhonesUnpacked(setup.phonesUnpacked);
      setSelectedEntity(null);
      setHoveredEntity(null);
      setActiveAnomaly(null);
      setShowHintText(false);
      setFoundProblems([]);
      // Enable Dependency Lens automatically in Stage 2 & 3 so learners see dependencies immediately
      if (nextStage >= 2) {
        setDependencyLens(true);
      } else {
        setDependencyLens(false);
      }
      setFocusShelfCmd({ shelfId: 'all', nonce: Date.now() });

      showFeedback('info', customNotice ?? defaultStageMessage(nextStage));
    },
    [showFeedback],
  );

  const loadCompleted3NF = useCallback(() => {
    const setup = getCompletedSetupForStage(3);
    setStageState(3);
    writeStageHash(3);
    setShelves(setup.shelves);
    setCrates(setup.crates);
    setItemsUnpacked(setup.itemsUnpacked);
    setPhonesUnpacked(setup.phonesUnpacked);
    setSelectedEntity(null);
    setHoveredEntity(null);
    setActiveAnomaly(null);
    setDependencyLens(true);
    setActiveTab('anomalies');
    setFocusShelfCmd({ shelfId: 'all', nonce: Date.now() });
    showFeedback('success', 'Loaded your finished 3NF design. Try Update, Insert, or Delete in Anomaly Lab!');
  }, [showFeedback]);

  const setMode = useCallback(
    (nextMode: InteractionMode) => {
      setModeState(nextMode);
      showFeedback(
        'info',
        nextMode === 'free'
          ? 'Free mode active: Add shelves, rename them, move any crate, and toggle Primary Keys freely.'
          : 'Guided mode active: Follow the shelf blueprints and rule checks for this stage.',
      );
    },
    [showFeedback],
  );

  const resetWarehouse = useCallback(() => {
    loadStage(stage, `Reset Stage ${stage} to its starting warehouse layout.`);
  }, [loadStage, stage]);

  const focusShelf = useCallback((shelfId: string | 'all') => {
    setFocusShelfCmd({ shelfId, nonce: Date.now() });
  }, []);

  const snapshot: WarehouseSnapshot = useMemo(
    () => computeWarehouseSnapshot(stage, shelves, crates, itemsUnpacked, phonesUnpacked),
    [stage, shelves, crates, itemsUnpacked, phonesUnpacked],
  );

  const stageProgress = useMemo(() => {
    return evaluateDesignForStage(stage, shelves, crates, itemsUnpacked, phonesUnpacked);
  }, [stage, shelves, crates, itemsUnpacked, phonesUnpacked]);

  // Keep completedStages updated automatically when stage criteria are met
  useEffect(() => {
    if (stageProgress.passed && !completedStages[stage]) {
      setCompletedStages((prev) => ({ ...prev, [stage]: true }));
    }
  }, [stageProgress.passed, stage, completedStages]);

  const moveCrate = useCallback(
    (crateId: string, targetShelfId: string, targetIsUnpackBay = false): boolean => {
      const crate = crates.find((c) => c.id === crateId);
      if (!crate) return false;
      if (crate.shelfId === targetShelfId && !targetIsUnpackBay) return false;

      if (mode === 'guided') {
        const validation = validateGuidedDrop(stage, crate, targetShelfId, targetIsUnpackBay);
        if (!validation.allowed) {
          showFeedback('warning', validation.message);
          return false;
        }

        // Perform guided transformation
        if (stage === 1 && crate.name === 'Items') {
          startTransition(() => {
            setCrates((prev) => {
              const withoutItems = prev.filter((c) => c.id !== crate.id);
              return [
                ...withoutItems,
                { id: 'ProductID', name: 'ProductID', shelfId: 'OrderLines' },
                { id: 'ProductName', name: 'ProductName', shelfId: 'OrderLines' },
                { id: 'UnitPrice', name: 'UnitPrice', shelfId: 'OrderLines' },
                { id: 'Qty', name: 'Qty', shelfId: 'OrderLines' },
              ];
            });
            setShelves((prev) =>
              prev.map((s) =>
                s.id === 'OrderLines'
                  ? {
                      ...s,
                      name: 'OrderLines',
                      pkCrateIds: ['OrderID', 'ProductID'],
                      acceptsUnpackItems: false,
                    }
                  : s,
              ),
            );
            setItemsUnpacked(true);
          });
          setUnpackPulseNonce((n) => n + 1);
          showFeedback('success', validation.message);
          return true;
        }

        if (stage === 1 && crate.name === 'CustomerPhones') {
          startTransition(() => {
            setCrates((prev) => {
              const withoutPhones = prev.filter((c) => c.id !== crate.id);
              return [
                ...withoutPhones,
                { id: 'CP_CustomerName', name: 'CustomerName', shelfId: 'CustomerPhone' },
                { id: 'Phone', name: 'Phone', shelfId: 'CustomerPhone' },
              ];
            });
            setPhonesUnpacked(true);
          });
          setUnpackPulseNonce((n) => n + 1);
          showFeedback('success', validation.message);
          return true;
        }

        if (stage === 3 && (crate.name === 'CustomerName' || crate.name === 'CustomerCity')) {
          startTransition(() => {
            setCrates((prev) => {
              const updated = prev.map((c) => (c.id === crate.id ? { ...c, shelfId: 'Customers' } : c));
              const hasCustIdOnCustomers = updated.some((c) => c.shelfId === 'Customers' && c.name === 'CustomerID');
              const hasCustIdOnOrders = updated.some((c) => c.shelfId === 'Orders' && c.name === 'CustomerID');
              const movedBoth =
                updated.some((c) => c.shelfId === 'Customers' && c.name === 'CustomerName') &&
                updated.some((c) => c.shelfId === 'Customers' && c.name === 'CustomerCity');

              let result = [...updated];
              if (!hasCustIdOnCustomers) {
                result.push({ id: 'CustomerID', name: 'CustomerID', shelfId: 'Customers' });
              }
              if (!hasCustIdOnOrders) {
                result.push({ id: 'O_CustomerID', name: 'CustomerID', shelfId: 'Orders' });
              }
              if (movedBoth) {
                // Upgrade CustomerPhone.CustomerName -> CustomerID FK for clean 3NF!
                result = result.map((c) =>
                  c.shelfId === 'CustomerPhone' && c.name === 'CustomerName'
                    ? { ...c, id: 'CP_CustomerID', name: 'CustomerID' }
                    : c,
                );
              }
              return result;
            });
            setShelves((prev) =>
              prev.map((s) =>
                s.id === 'CustomerPhone'
                  ? { ...s, pkCrateIds: ['CustomerID', 'Phone'] }
                  : s,
              ),
            );
          });
          setUnpackPulseNonce((n) => n + 1);
          showFeedback('success', validation.message);
          return true;
        }

        // Standard guided move (Stage 2)
        startTransition(() => {
          setCrates((prev) => prev.map((c) => (c.id === crate.id ? { ...c, shelfId: targetShelfId } : c)));
        });
        setUnpackPulseNonce((n) => n + 1);
        showFeedback('success', validation.message);
        return true;
      }

      // Free mode: allow moving any crate anywhere; unpack crammed crates if moved to a different shelf
      if (crate.name === 'Items' && crate.crammed) {
        startTransition(() => {
          setCrates((prev) => [
            ...prev.filter((c) => c.id !== crate.id),
            { id: 'ProductID', name: 'ProductID', shelfId: targetShelfId },
            { id: 'ProductName', name: 'ProductName', shelfId: targetShelfId },
            { id: 'UnitPrice', name: 'UnitPrice', shelfId: targetShelfId },
            { id: 'Qty', name: 'Qty', shelfId: targetShelfId },
          ]);
          setItemsUnpacked(true);
        });
        setUnpackPulseNonce((n) => n + 1);
        showFeedback('success', `Unpacked Items onto ${targetShelfId}.`);
        return true;
      }

      if (crate.name === 'CustomerPhones' && crate.crammed) {
        startTransition(() => {
          setCrates((prev) => [
            ...prev.filter((c) => c.id !== crate.id),
            { id: 'CP_CustomerName', name: 'CustomerName', shelfId: targetShelfId },
            { id: 'Phone', name: 'Phone', shelfId: targetShelfId },
          ]);
          setPhonesUnpacked(true);
        });
        setUnpackPulseNonce((n) => n + 1);
        showFeedback('success', `Unpacked CustomerPhones onto ${targetShelfId}.`);
        return true;
      }

      startTransition(() => {
        setCrates((prev) => prev.map((c) => (c.id === crate.id ? { ...c, shelfId: targetShelfId } : c)));
      });
      setUnpackPulseNonce((n) => n + 1);
      const targetShelf = shelves.find((s) => s.id === targetShelfId);
      showFeedback('info', `Moved ${crate.name} to ${targetShelf?.name ?? targetShelfId}.`);
      return true;
    },
    [crates, mode, shelves, showFeedback, stage],
  );

  const addCustomShelf = useCallback(
    (customName?: string) => {
      const idx = shelves.length;
      const col = (idx % 3) - 1;
      const row = Math.floor(idx / 3);
      const id = `Shelf_${Date.now().toString().slice(-4)}`;
      const name = (customName || `NewShelf${idx + 1}`).trim() || `Shelf${idx + 1}`;
      const newShelf: ShelfState = {
        id,
        name,
        position: [col * 4.0, 0, row === 0 ? 2.4 : row === 1 ? -2.4 : 4.8],
        pkCrateIds: [],
        isCustom: true,
      };
      setShelves((prev) => [...prev, newShelf]);
      setFocusShelfCmd({ shelfId: id, nonce: Date.now() });
      showFeedback('info', `Added shelf "${name}". Drag crates onto it or mark a crate as Primary Key.`);
    },
    [shelves.length, showFeedback],
  );

  const renameShelf = useCallback(
    (shelfId: string, newName: string) => {
      const trimmed = newName.trim();
      if (!trimmed) return;
      setShelves((prev) => prev.map((s) => (s.id === shelfId ? { ...s, name: trimmed } : s)));
      showFeedback('info', `Renamed shelf to "${trimmed}".`);
    },
    [showFeedback],
  );

  const deleteShelf = useCallback(
    (shelfId: string) => {
      const hasCrates = crates.some((c) => c.shelfId === shelfId);
      if (hasCrates) {
        showFeedback('warning', 'Move all crates off this shelf before removing it.');
        return;
      }
      setShelves((prev) => prev.filter((s) => s.id !== shelfId));
      showFeedback('info', 'Removed empty shelf.');
    },
    [crates, showFeedback],
  );

  const toggleCratePrimaryKey = useCallback(
    (crateId: string) => {
      const crate = crates.find((c) => c.id === crateId);
      if (!crate) return;
      setShelves((prev) =>
        prev.map((s) => {
          if (s.id !== crate.shelfId) return s;
          const isAlreadyPk = s.pkCrateIds.includes(crate.name) || s.pkCrateIds.includes(crate.id);
          const nextPks = isAlreadyPk
            ? s.pkCrateIds.filter((k) => k !== crate.name && k !== crate.id)
            : [...s.pkCrateIds, crate.name];
          return { ...s, pkCrateIds: nextPks };
        }),
      );
      showFeedback('info', `Updated Primary Key plate for ${crate.name}.`);
    },
    [crates, showFeedback],
  );

  const checkMyWork = useCallback(() => {
    const res = evaluateDesignForStage(stage, shelves, crates, itemsUnpacked, phonesUnpacked);
    showFeedback(res.passed ? 'success' : 'warning', res.feedback);
    return res;
  }, [crates, itemsUnpacked, phonesUnpacked, shelves, showFeedback, stage]);

  const triggerAnomaly = useCallback(
    (type: AnomalyType) => {
      const res = runAnomalySimulation(type, stage, shelves, crates, itemsUnpacked, phonesUnpacked);
      setActiveAnomaly({ ...res, nonce: Date.now() });
      setActiveTab('anomalies');
      if (res.highlightShelfIds[0]) {
        focusShelf(res.highlightShelfIds[0]);
      }
      showFeedback(res.outcomeStatus === 'broken' ? 'error' : 'success', res.takeaway);
    },
    [crates, focusShelf, itemsUnpacked, phonesUnpacked, shelves, showFeedback, stage],
  );

  const inspectStage0Target = useCallback(
    (attrName?: string, rowKey?: string, isDupCell?: boolean) => {
      if (stage !== 0) return;

      if (rowKey && !attrName) {
        showFeedback(
          'info',
          "That's a whole row. Tap the specific crate or cell that holds the list or the repeated fact.",
        );
        return;
      }

      let matched: Stage0ProblemId | null = null;
      if (attrName === 'CustomerPhones') {
        // If tapped from a row cell, Aisha is O1/O3 (has two numbers); Brian/Carol only have 1
        if (rowKey && rowKey !== 'unf-O1' && rowKey !== 'unf-O3') {
          showFeedback('info', "That cell only has one number. Check Aisha's row for two numbers in one slot!");
          return;
        }
        matched = 'p1';
      } else if (attrName === 'Items') {
        matched = 'p2';
      } else if (attrName === 'CustomerCity' || (Boolean(rowKey) && attrName === 'CustomerName') || Boolean(isDupCell)) {
        matched = 'p3';
      }

      if (!matched) {
        showFeedback('info', 'That cell is fine. Look for lists or repeated facts.');
        return;
      }

      if (foundProblems.includes(matched)) {
        showFeedback('info', 'You already found this one.');
        return;
      }

      const info = STAGE0_PROBLEMS[matched];
      setFoundProblems((prev) => (prev.includes(matched!) ? prev : [...prev, matched!]));
      showFeedback('success', info.explanation);
    },
    [foundProblems, showFeedback, stage],
  );

  return {
    stage,
    mode,
    shelves,
    crates,
    itemsUnpacked,
    phonesUnpacked,
    completedStages,
    dependencyLens,
    setDependencyLens,
    theme,
    setTheme,
    activeTab,
    setActiveTab,
    hoveredEntity,
    setHoveredEntity,
    selectedEntity,
    setSelectedEntity,
    feedback,
    showFeedback,
    stageProgress,
    snapshot,
    focusShelfCmd,
    focusShelf,
    unpackPulseNonce,
    activeAnomaly,
    setActiveAnomaly,
    showHintText,
    setShowHintText,
    foundProblems,
    inspectStage0Target,
    loadStage,
    loadCompleted3NF,
    setMode,
    resetWarehouse,
    moveCrate,
    addCustomShelf,
    renameShelf,
    deleteShelf,
    toggleCratePrimaryKey,
    checkMyWork,
    triggerAnomaly,
  };
}
