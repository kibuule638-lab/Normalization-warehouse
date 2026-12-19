import React, { useLayoutEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Code2,
  Crosshair,
  GitBranch,
  KeyRound,
  Layers,
  Link2,
  Pencil,
  Plus,
  RefreshCw,
  Trash2,
  XCircle,
} from 'lucide-react';
import {
  AnomalyResult,
  AnomalyType,
  ComputedTable,
  DatabaseTab,
  InteractionMode,
  StageId,
  WarehouseSnapshot,
} from '../data/warehouseData';
import { HoverTarget } from '../state/useWarehouseStore';
import { Term, TermText } from './Term';

interface DatabaseViewProps {
  stage: StageId;
  mode: InteractionMode;
  snapshot: WarehouseSnapshot;
  activeTab: DatabaseTab;
  setActiveTab: (tab: DatabaseTab) => void;
  hoveredEntity: HoverTarget | null;
  selectedEntity: HoverTarget | null;
  onHoverEntity: (target: HoverTarget | null) => void;
  onSelectEntity: (target: HoverTarget | null) => void;
  onInspectStage0Cell?: (attrName: string, rowKey: string, isDupCell: boolean) => void;
  onFocusShelf: (shelfId: string) => void;
  activeAnomaly: (AnomalyResult & { nonce: number }) | null;
  onTriggerAnomaly: (type: AnomalyType) => void;
  onAddCustomShelf: (name?: string) => void;
  onRenameShelf: (shelfId: string, newName: string) => void;
  onDeleteShelf: (shelfId: string) => void;
  onToggleCratePk: (crateId: string) => void;
}

const CompactTablePreview: React.FC<{ table: ComputedTable; highlightConflict?: boolean }> = ({
  table,
  highlightConflict,
}) => {
  return (
    <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-900">
      <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-700 dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-200">
        <span>{table.tableName.split(' ')[0]}</span>
        <span className="font-mono text-[11px] font-normal text-slate-500 dark:text-slate-400">
          {table.rows.length} rows
        </span>
      </div>
      <table className="w-full border-collapse text-left text-[11px]">
        <thead>
          <tr className="border-b border-slate-200 dark:border-slate-700">
            {table.columns.map((c) => (
              <th key={c.crateId} className="px-2 py-1 font-semibold text-slate-600 dark:text-slate-300">
                {c.name}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {table.rows.slice(0, 6).map((row) => (
            <tr
              key={row.rowKey}
              className="border-b border-slate-100 last:border-0 dark:border-slate-800"
            >
              {table.columns.map((col) => {
                const isErr = row.problemCols.includes(col.name) || (highlightConflict && row.duplicateCols.includes(col.name));
                return (
                  <td
                    key={col.crateId}
                    className={`px-2 py-1 font-mono ${
                      isErr
                        ? 'bg-red-100 font-semibold text-red-900 dark:bg-red-950/60 dark:text-red-200'
                        : 'text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    {row.cells[col.name]}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export const DatabaseView: React.FC<DatabaseViewProps> = ({
  stage,
  mode,
  snapshot,
  activeTab,
  setActiveTab,
  hoveredEntity,
  selectedEntity,
  onHoverEntity,
  onSelectEntity,
  onInspectStage0Cell,
  onFocusShelf,
  activeAnomaly,
  onTriggerAnomaly,
  onAddCustomShelf,
  onRenameShelf,
  onDeleteShelf,
  onToggleCratePk,
}) => {
  const [sqlOpen, setSqlOpen] = useState(true);
  const [editingShelfId, setEditingShelfId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState('');
  const [newShelfInput, setNewShelfInput] = useState('');

  // FLIP animation tracking for column headers moving between tables
  const colRefs = useRef<Map<string, HTMLTableCellElement>>(new Map());
  const prevRects = useRef<Map<string, DOMRect>>(new Map());

  useLayoutEffect(() => {
    const nextRects = new Map<string, DOMRect>();
    colRefs.current.forEach((el, crateId) => {
      if (!el) return;
      const rect = el.getBoundingClientRect();
      nextRects.set(crateId, rect);
      const oldRect = prevRects.current.get(crateId);
      if (oldRect && (Math.abs(oldRect.left - rect.left) > 4 || Math.abs(oldRect.top - rect.top) > 4)) {
        const dx = oldRect.left - rect.left;
        const dy = oldRect.top - rect.top;
        el.style.transition = 'none';
        el.style.transform = `translate(${dx}px, ${dy}px)`;
        el.style.backgroundColor = 'rgba(16, 185, 129, 0.22)';
        requestAnimationFrame(() => {
          el.style.transition = 'transform 360ms cubic-bezier(0.16, 1, 0.3, 1), background-color 600ms ease';
          el.style.transform = 'translate(0, 0)';
          el.style.backgroundColor = '';
        });
      }
    });
    prevRects.current = nextRects;
  }, [snapshot.tables]);

  const meterColor =
    snapshot.redundancyPercent === 0
      ? 'bg-emerald-600 dark:bg-emerald-500'
      : snapshot.redundancyPercent < 20
        ? 'bg-amber-500'
        : 'bg-red-500';

  const tabs: { id: DatabaseTab; label: string; icon: React.ReactNode }[] = [
    { id: 'tables', label: 'Tables', icon: <Layers className="h-3.5 w-3.5" /> },
    { id: 'dependencies', label: 'Dependencies', icon: <GitBranch className="h-3.5 w-3.5" /> },
    { id: 'diagram', label: 'Diagram', icon: <Link2 className="h-3.5 w-3.5" /> },
    { id: 'anomalies', label: 'Anomaly Lab', icon: <AlertTriangle className="h-3.5 w-3.5" /> },
  ];

  return (
    <div className="flex h-full flex-col bg-white text-slate-900 dark:bg-slate-900 dark:text-slate-100">
      {/* Database View Header + Redundancy Meter */}
      <div className="shrink-0 border-b border-slate-200 px-4 pt-3 pb-2.5 dark:border-slate-800">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-bold tracking-tight text-slate-900 dark:text-slate-100">
              Database View
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Kampala School Supplies · Live Schema Sync
            </p>
          </div>
          <div className="text-right font-mono text-xs tabular-nums">
            <span className="font-semibold text-slate-800 dark:text-slate-200">
              {snapshot.redundancyPercent}% duplicate
            </span>
            <div className="text-[11px] text-slate-500 dark:text-slate-400">
              {snapshot.duplicatedCells} / {snapshot.totalCells} cells
            </div>
          </div>
        </div>

        {/* Redundancy Meter Bar */}
        <div className="mt-2">
          <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
            <div
              className={`h-full transition-all duration-300 ${meterColor}`}
              style={{ width: `${Math.min(100, Math.max(snapshot.redundancyPercent === 0 ? 4 : snapshot.redundancyPercent, 4))}%` }}
            />
          </div>
          <div className="mt-1 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
            <span>
              <Term termKey="redundancy">Redundancy</Term> meter
            </span>
            <span>
              {snapshot.redundancyPercent === 0 ? (
                'Clean — zero duplicated facts'
              ) : (
                <>
                  Repeated values increase <Term termKey="anomaly">anomaly</Term> risk
                </>
              )}
            </span>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="mt-2.5 grid grid-cols-4 gap-1 rounded-lg bg-slate-100 p-1 dark:bg-slate-800">
          {tabs.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`flex min-h-[34px] items-center justify-center gap-1.5 rounded-md px-2 py-1 text-xs font-medium whitespace-nowrap transition-colors ${
                  active
                    ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-700 dark:text-white'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
                }`}
              >
                {tab.icon}
                <span className="truncate">{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Scrollable Body */}
      <div className="nw-scroll min-h-0 flex-1 overflow-y-auto touch-pan-y p-4">
        {activeTab === 'tables' && (
          <div className="space-y-4">
            {/* Free Mode Shelf Creator Bar */}
            {mode === 'free' && (
              <div className="flex flex-wrap items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 p-2.5 dark:border-slate-700 dark:bg-slate-800/60">
                <input
                  type="text"
                  value={newShelfInput}
                  onChange={(e) => setNewShelfInput(e.target.value)}
                  placeholder="New shelf name..."
                  className="min-w-[140px] flex-1 rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-900 focus:border-sky-500 focus:outline-none dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100"
                />
                <button
                  type="button"
                  onClick={() => {
                    onAddCustomShelf(newShelfInput);
                    setNewShelfInput('');
                  }}
                  className="inline-flex min-h-[34px] items-center gap-1 rounded-md bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800 dark:bg-sky-600 dark:hover:bg-sky-500"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add Shelf
                </button>
              </div>
            )}

            {snapshot.tables.map((table) => {
              const isShelfHovered = hoveredEntity?.shelfId === table.shelfId;
              const isShelfSelected = selectedEntity?.shelfId === table.shelfId;
              const isEmpty = table.columns.length === 0 || (table.rows.length === 0 && table.columns.every((c) => c.isPk));

              return (
                <div
                  key={table.shelfId}
                  onMouseEnter={() => onHoverEntity({ type: 'shelf', shelfId: table.shelfId })}
                  onMouseLeave={() => onHoverEntity(null)}
                  className={`nw-fade-in rounded-xl border transition-colors ${
                    isShelfHovered || isShelfSelected
                      ? 'border-sky-500 ring-2 ring-sky-500/20 dark:border-sky-400'
                      : 'border-slate-200 dark:border-slate-800'
                  } bg-white dark:bg-slate-900`}
                >
                  {/* Table Header */}
                  <div className="flex items-center justify-between gap-2 border-b border-slate-200 bg-slate-50/90 px-3 py-2 dark:border-slate-800 dark:bg-slate-800/70">
                    <div className="flex min-w-0 items-center gap-2">
                      {editingShelfId === table.shelfId ? (
                        <form
                          className="flex items-center gap-1"
                          onSubmit={(e) => {
                            e.preventDefault();
                            onRenameShelf(table.shelfId, editingName);
                            setEditingShelfId(null);
                          }}
                        >
                          <input
                            autoFocus
                            value={editingName}
                            onChange={(e) => setEditingName(e.target.value)}
                            className="w-36 rounded border border-sky-500 bg-white px-2 py-0.5 text-xs font-semibold dark:bg-slate-900"
                          />
                          <button
                            type="submit"
                            className="rounded bg-sky-600 px-2 py-0.5 text-[11px] font-semibold text-white"
                          >
                            Save
                          </button>
                        </form>
                      ) : (
                        <span className="truncate text-sm font-bold text-slate-900 dark:text-slate-100">
                          {table.tableName}
                        </span>
                      )}
                      <span className="font-mono text-xs text-slate-500 tabular-nums dark:text-slate-400">
                        · {table.rows.length} {table.rows.length === 1 ? 'row' : 'rows'}
                      </span>
                    </div>

                    <div className="flex shrink-0 items-center gap-1">
                      {mode === 'free' && (
                        <>
                          <button
                            type="button"
                            onClick={() => {
                              setEditingShelfId(table.shelfId);
                              setEditingName(table.tableName);
                            }}
                            title="Rename shelf"
                            className="rounded p-1.5 text-slate-500 hover:bg-slate-200 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-slate-700"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                          {table.rows.length === 0 && (
                            <button
                              type="button"
                              onClick={() => onDeleteShelf(table.shelfId)}
                              title="Delete empty shelf"
                              className="rounded p-1.5 text-slate-500 hover:bg-red-100 hover:text-red-700 dark:text-slate-400 dark:hover:bg-red-950"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          )}
                        </>
                      )}
                      <button
                        type="button"
                        onClick={() => onFocusShelf(table.shelfId)}
                        title="Focus camera on this shelf"
                        className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2 py-1 text-[11px] font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                      >
                        <Crosshair className="h-3 w-3" />
                        Focus
                      </button>
                    </div>
                  </div>

                  {/* Empty Waiting Shelf State */}
                  {isEmpty && table.rows.length === 0 ? (
                    <div className="px-3 py-4 text-center text-xs text-slate-500 dark:text-slate-400">
                      Empty shelf ready in 3D — drag matching attribute crates onto{' '}
                      <span className="font-semibold text-slate-700 dark:text-slate-200">{table.tableName}</span>.
                      {table.pkNames.length > 0 && (
                        <div className="mt-1 inline-flex items-center gap-1 font-mono text-[11px] text-amber-700 dark:text-amber-400">
                          <KeyRound className="h-3 w-3" />
                          Gold Key Plate: ({table.pkNames.join(', ')})
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full border-collapse text-left text-xs">
                        <thead>
                          <tr className="border-b border-slate-200 bg-slate-50/50 dark:border-slate-800 dark:bg-slate-800/40">
                            {table.columns.map((col) => {
                              const colMatched =
                                hoveredEntity?.crateId === col.crateId ||
                                selectedEntity?.crateId === col.crateId ||
                                (hoveredEntity?.attrName !== undefined && hoveredEntity.attrName === col.name);

                              return (
                                <th
                                  key={col.crateId}
                                  ref={(el) => {
                                    if (el) colRefs.current.set(col.crateId, el);
                                    else colRefs.current.delete(col.crateId);
                                  }}
                                  onMouseEnter={(e) => {
                                    e.stopPropagation();
                                    onHoverEntity({
                                      type: 'crate',
                                      shelfId: table.shelfId,
                                      crateId: col.crateId,
                                      attrName: col.name,
                                    });
                                  }}
                                  onClick={() =>
                                    onSelectEntity({
                                      type: 'crate',
                                      shelfId: table.shelfId,
                                      crateId: col.crateId,
                                      attrName: col.name,
                                    })
                                  }
                                  className={`cursor-pointer px-2.5 py-2 font-semibold whitespace-nowrap transition-colors ${
                                    colMatched
                                      ? 'bg-sky-100 text-sky-900 dark:bg-sky-900/50 dark:text-sky-100'
                                      : col.isProblem
                                        ? 'bg-orange-50 text-orange-900 dark:bg-orange-950/40 dark:text-orange-200'
                                        : 'text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800'
                                  }`}
                                >
                                  <div className="flex items-center gap-1">
                                    {col.isPk && (
                                      <span title="Primary Key (Gold Key Plate)" className="text-amber-600 dark:text-amber-400">
                                        <KeyRound className="h-3.5 w-3.5" />
                                      </span>
                                    )}
                                    {col.isFk && (
                                      <span
                                        title={`Foreign Key linking to ${col.fkTargetShelf}`}
                                        className="text-blue-600 dark:text-blue-400"
                                      >
                                        <Link2 className="h-3.5 w-3.5" />
                                      </span>
                                    )}
                                    <span>{col.name}</span>
                                    {col.problemTag && (
                                      <span className="ml-1 rounded bg-orange-200/80 px-1 py-0.5 text-[10px] font-medium text-orange-900 dark:bg-orange-900/70 dark:text-orange-200">
                                        {col.problemTag}
                                      </span>
                                    )}
                                    {mode === 'free' && (
                                      <button
                                        type="button"
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          onToggleCratePk(col.crateId);
                                        }}
                                        title="Toggle Primary Key status"
                                        className={`ml-1 rounded px-1 py-0.5 text-[10px] ${
                                          col.isPk
                                            ? 'bg-amber-200 text-amber-900 dark:bg-amber-800 dark:text-amber-100'
                                            : 'bg-slate-200 text-slate-600 hover:bg-amber-100 dark:bg-slate-700 dark:text-slate-300'
                                        }`}
                                      >
                                        PK
                                      </button>
                                    )}
                                  </div>
                                </th>
                              );
                            })}
                          </tr>
                        </thead>
                        <tbody>
                          {table.rows.map((row) => {
                            const rowActive = hoveredEntity?.rowKey === row.rowKey || selectedEntity?.rowKey === row.rowKey;
                            return (
                              <tr
                                key={row.rowKey}
                                onMouseEnter={(e) => {
                                  e.stopPropagation();
                                  onHoverEntity({ type: 'row', shelfId: table.shelfId, rowKey: row.rowKey });
                                }}
                                onClick={() =>
                                  onSelectEntity({ type: 'row', shelfId: table.shelfId, rowKey: row.rowKey })
                                }
                                className={`cursor-pointer border-b border-slate-100 last:border-0 transition-colors dark:border-slate-800/80 ${
                                  rowActive
                                    ? 'bg-sky-50 dark:bg-sky-950/50'
                                    : row.flashGreen
                                      ? 'nw-green-flash'
                                      : 'hover:bg-slate-50 dark:hover:bg-slate-800/40'
                                }`}
                              >
                                {table.columns.map((col) => {
                                  const isProblemCell = row.problemCols.includes(col.name);
                                  const isDupCell = row.duplicateCols.includes(col.name);
                                  return (
                                    <td
                                      key={col.crateId}
                                      onClick={(e) => {
                                        if (stage === 0 && onInspectStage0Cell) {
                                          e.stopPropagation();
                                          onInspectStage0Cell(col.name, row.rowKey, isDupCell);
                                          onSelectEntity({
                                            type: 'crate',
                                            shelfId: table.shelfId,
                                            crateId: col.crateId,
                                            attrName: col.name,
                                          });
                                        }
                                      }}
                                      className={`px-2.5 py-1.5 font-mono text-[11px] tabular-nums ${
                                        stage === 0 ? 'cursor-pointer hover:ring-1 hover:ring-inset hover:ring-sky-400' : ''
                                      } ${
                                        isProblemCell
                                          ? 'bg-orange-100/90 text-orange-950 dark:bg-orange-950/60 dark:text-orange-100'
                                          : isDupCell
                                            ? 'bg-red-50 text-red-900 dark:bg-red-950/40 dark:text-red-200'
                                            : 'text-slate-700 dark:text-slate-300'
                                      }`}
                                    >
                                      <div className="flex items-center gap-1.5">
                                        <span>{row.cells[col.name]}</span>
                                        {isProblemCell && (
                                          <span className="shrink-0 rounded bg-orange-200 px-1 py-0.5 font-sans text-[10px] font-semibold text-orange-950 dark:bg-orange-900 dark:text-orange-100">
                                            repeating group / multi-valued
                                          </span>
                                        )}
                                        {!isProblemCell && isDupCell && (
                                          <span
                                            title="Repeated value across rows"
                                            className="shrink-0 text-[10px] font-sans font-medium text-red-700 dark:text-red-300"
                                          >
                                            dup
                                          </span>
                                        )}
                                      </div>
                                    </td>
                                  );
                                })}
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              );
            })}

            {/* Collapsible SQL Peek */}
            <div className="rounded-xl border border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-950">
              <button
                type="button"
                onClick={() => setSqlOpen((o) => !o)}
                className="flex w-full items-center justify-between px-3.5 py-2.5 text-left text-xs font-semibold text-slate-800 dark:text-slate-200"
              >
                <span className="flex items-center gap-2">
                  <Code2 className="h-4 w-4 text-sky-600 dark:text-sky-400" />
                  SQL Peek (Live CREATE TABLE)
                </span>
                {sqlOpen ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
              </button>
              {sqlOpen && (
                <div className="border-t border-slate-200 p-3 dark:border-slate-800">
                  <pre className="overflow-x-auto font-mono text-[11px] leading-relaxed text-slate-800 dark:text-slate-200">
                    {snapshot.sqlStatements.join('\n\n')}
                  </pre>
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'dependencies' && (
          <div className="space-y-3">
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs text-slate-600 dark:border-slate-800 dark:bg-slate-800/60 dark:text-slate-300">
              Functional dependencies tell you which key column determines each detail column. In 3NF, every dependency should be marked{' '}
              <span className="font-semibold text-emerald-700 dark:text-emerald-400">OK</span>.
            </div>

            {snapshot.dependencies.map((dep) => {
              const badgeStyles =
                dep.status === 'ok'
                  ? 'bg-emerald-100 text-emerald-900 dark:bg-emerald-950 dark:text-emerald-200'
                  : dep.status === 'partial'
                    ? 'bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-200'
                    : dep.status === 'transitive'
                      ? 'bg-red-100 text-red-900 dark:bg-red-950 dark:text-red-200'
                      : 'bg-orange-100 text-orange-900 dark:bg-orange-950 dark:text-orange-200';

              const statusLabel =
                dep.status === 'ok'
                  ? 'OK · Full Key'
                  : dep.status === 'partial'
                    ? 'Partial (2NF issue)'
                    : dep.status === 'transitive'
                      ? 'Transitive (3NF issue)'
                      : 'Multi-valued (1NF issue)';

              return (
                <div
                  key={dep.id}
                  className="rounded-xl border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-slate-900"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-bold text-slate-900 dark:text-slate-100">
                      {dep.shelfName}
                    </span>
                    <span className={`inline-flex items-center gap-1 rounded px-2 py-0.5 text-[11px] font-semibold ${badgeStyles}`}>
                      {dep.status === 'ok' ? (
                        <CheckCircle2 className="h-3 w-3" />
                      ) : (
                        <AlertTriangle className="h-3 w-3" />
                      )}
                      {statusLabel}
                    </span>
                  </div>
                  <div className="mt-1.5 font-mono text-xs font-semibold text-slate-800 dark:text-slate-200">
                    {dep.determinant} → {dep.dependents.join(', ')}
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                    <TermText text={dep.explanation} />
                  </p>
                </div>
              );
            })}
          </div>
        )}

        {activeTab === 'diagram' && (
          <div className="space-y-3">
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Live Entity-Relationship (ER) diagram built automatically from your warehouse shelves and Foreign Key ropes.
            </p>
            <div className="overflow-x-auto rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-950">
              {(() => {
                const count = snapshot.tables.length;
                const cols = count <= 2 ? count : 2;
                const boxW = 210;
                const gapX = 48;
                const gapY = 36;
                const padding = 20;

                const positions = snapshot.tables.map((t, idx) => {
                  const row = Math.floor(idx / cols);
                  const col = idx % cols;
                  const boxH = 44 + Math.max(t.columns.length, 1) * 20;
                  return {
                    table: t,
                    x: padding + col * (boxW + gapX),
                    y: padding + row * 195,
                    w: boxW,
                    h: boxH,
                  };
                });

                const totalW = Math.max(480, padding * 2 + cols * boxW + Math.max(0, cols - 1) * gapX);
                const maxBottom = positions.reduce((m, p) => Math.max(m, p.y + p.h), 240);
                const totalH = maxBottom + padding;

                return (
                  <svg
                    viewBox={`0 0 ${totalW} ${totalH}`}
                    className="h-auto w-full min-w-[440px]"
                    role="img"
                    aria-label="Live ER Diagram"
                  >
                    <defs>
                      <marker
                        id="fk-arrow"
                        markerWidth="8"
                        markerHeight="8"
                        refX="7"
                        refY="4"
                        orient="auto"
                      >
                        <path d="M 0 0 L 8 4 L 0 8 z" fill="#2563eb" />
                      </marker>
                    </defs>

                    {/* Foreign Key connector lines */}
                    {snapshot.foreignKeys.map((fk, idx) => {
                      const from = positions.find((p) => p.table.shelfId === fk.fromShelfId);
                      const to = positions.find((p) => p.table.shelfId === fk.toShelfId);
                      if (!from || !to) return null;
                      const x1 = from.x + from.w / 2;
                      const y1 = from.y + from.h / 2;
                      const x2 = to.x + to.w / 2;
                      const y2 = to.y + 18;
                      const cx = (x1 + x2) / 2 + (idx % 2 === 0 ? -24 : 24);
                      const cy = (y1 + y2) / 2 - 22;
                      return (
                        <path
                          key={`${fk.fromCrateId}-${fk.toShelfId}-${idx}`}
                          d={`M ${x1} ${y1} Q ${cx} ${cy} ${x2} ${y2}`}
                          fill="none"
                          stroke="#2563eb"
                          strokeWidth="2.2"
                          strokeDasharray="5 3"
                          markerEnd="url(#fk-arrow)"
                        />
                      );
                    })}

                    {/* Table Entity Boxes */}
                    {positions.map((pos) => (
                      <g
                        key={pos.table.shelfId}
                        transform={`translate(${pos.x}, ${pos.y})`}
                        className="cursor-pointer"
                        onClick={() => onFocusShelf(pos.table.shelfId)}
                      >
                        <rect
                          width={pos.w}
                          height={pos.h}
                          rx="8"
                          className="fill-white stroke-slate-300 dark:fill-slate-900 dark:stroke-slate-700"
                          strokeWidth="1.5"
                        />
                        <rect
                          width={pos.w}
                          height="28"
                          rx="8"
                          className="fill-slate-800 dark:fill-slate-700"
                        />
                        <rect y="18" width={pos.w} height="10" className="fill-slate-800 dark:fill-slate-700" />
                        <text
                          x="10"
                          y="18"
                          fontSize="12"
                          fontWeight="700"
                          fill="#f8fafc"
                        >
                          {pos.table.tableName.split(' ')[0]}
                        </text>
                        {pos.table.columns.map((col, cIdx) => (
                          <text
                            key={col.crateId}
                            x="12"
                            y={46 + cIdx * 20}
                            fontSize="11"
                            className="fill-slate-700 font-mono dark:fill-slate-200"
                          >
                            {col.isPk ? 'PK ' : col.isFk ? 'FK ' : '   '}
                            {col.name}
                          </text>
                        ))}
                      </g>
                    ))}
                  </svg>
                );
              })()}
            </div>
          </div>
        )}

        {activeTab === 'anomalies' && (
          <div className="space-y-4">
            <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
              Test why normalization matters right now on your current shelves. Watch how unnormalized tables break vs how 2NF/3NF handle real Kampala shop edits cleanly.
            </p>

            {/* Three Anomaly Experiment Buttons */}
            <div className="grid grid-cols-1 gap-2">
              <button
                type="button"
                onClick={() => onTriggerAnomaly('update')}
                className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-left transition-colors hover:border-amber-400 hover:bg-amber-50/60 dark:border-slate-700 dark:bg-slate-800/70 dark:hover:border-amber-500"
              >
                <div>
                  <div className="text-xs font-bold text-slate-900 dark:text-slate-100">
                    1. Update Anomaly
                  </div>
                  <div className="text-[11px] text-slate-600 dark:text-slate-400">
                    Change the price of Pen to 1,800 UGX
                  </div>
                </div>
                <RefreshCw className="h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
              </button>

              <button
                type="button"
                onClick={() => onTriggerAnomaly('insert')}
                className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-left transition-colors hover:border-sky-400 hover:bg-sky-50/60 dark:border-slate-700 dark:bg-slate-800/70 dark:hover:border-sky-500"
              >
                <div>
                  <div className="text-xs font-bold text-slate-900 dark:text-slate-100">
                    2. Insert Anomaly
                  </div>
                  <div className="text-[11px] text-slate-600 dark:text-slate-400">
                    Add new product Stapler (5,000 UGX) with no orders yet
                  </div>
                </div>
                <Plus className="h-4 w-4 shrink-0 text-sky-600 dark:text-sky-400" />
              </button>

              <button
                type="button"
                onClick={() => onTriggerAnomaly('delete')}
                className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-left transition-colors hover:border-red-400 hover:bg-red-50/60 dark:border-slate-700 dark:bg-slate-800/70 dark:hover:border-red-500"
              >
                <div>
                  <div className="text-xs font-bold text-slate-900 dark:text-slate-100">
                    3. Delete Anomaly
                  </div>
                  <div className="text-[11px] text-slate-600 dark:text-slate-400">
                    Delete Order O3 (only order with a Calculator)
                  </div>
                </div>
                <Trash2 className="h-4 w-4 shrink-0 text-red-600 dark:text-red-400" />
              </button>
            </div>

            {/* Active Anomaly Before vs After Result */}
            {activeAnomaly && (
              <div className="nw-fade-in space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-3.5 dark:border-slate-700 dark:bg-slate-800/50">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-xs font-bold text-slate-900 dark:text-slate-100">
                    {activeAnomaly.title}
                  </h3>
                  <span
                    className={`inline-flex items-center gap-1 rounded px-2 py-0.5 text-[11px] font-semibold ${
                      activeAnomaly.outcomeStatus === 'fixed'
                        ? 'bg-emerald-100 text-emerald-900 dark:bg-emerald-950 dark:text-emerald-200'
                        : 'bg-red-100 text-red-900 dark:bg-red-950 dark:text-red-200'
                    }`}
                  >
                    {activeAnomaly.outcomeStatus === 'fixed' ? (
                      <CheckCircle2 className="h-3 w-3" />
                    ) : (
                      <XCircle className="h-3 w-3" />
                    )}
                    {activeAnomaly.statusBadge}
                  </span>
                </div>

                <p className="text-xs text-slate-700 dark:text-slate-300">
                  <TermText text={activeAnomaly.actionDescription} />
                </p>

                {activeAnomaly.errorMessage && (
                  <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-900 dark:border-red-900 dark:bg-red-950/60 dark:text-red-200">
                    <TermText text={activeAnomaly.errorMessage} />
                  </div>
                )}

                <div className="grid grid-cols-1 gap-2.5">
                  {activeAnomaly.beforeTable && (
                    <div>
                      <div className="mb-1 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                        Before
                      </div>
                      <CompactTablePreview table={activeAnomaly.beforeTable} />
                    </div>
                  )}
                  {activeAnomaly.afterTable && (
                    <div>
                      <div className="mb-1 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                        After
                      </div>
                      <CompactTablePreview
                        table={activeAnomaly.afterTable}
                        highlightConflict={activeAnomaly.outcomeStatus === 'broken'}
                      />
                    </div>
                  )}
                </div>

                <div className="rounded-lg bg-white px-3 py-2 text-xs font-medium text-slate-800 shadow-xs dark:bg-slate-900 dark:text-slate-200">
                  <span className="font-bold">Takeaway: </span>
                  <TermText text={activeAnomaly.takeaway} />
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
