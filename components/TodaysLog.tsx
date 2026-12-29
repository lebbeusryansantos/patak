"use client";

import { memo, useMemo, useState } from "react";
import ConfirmDialog from "./ConfirmDialog";
import {
  AMOUNT_PRESETS,
  countActiveViewChanges,
  DEFAULT_LOG_PAGE_SIZE,
  DEFAULT_LOG_VIEW,
  filterLogs,
  groupLogs,
  paginateLogs,
  resolveVoidReason,
  sortLogs,
  summarizeLogs,
  VOID_REASON_PRESETS,
  type AmountFilterMode,
  type LogGroupBy,
  type LogSortOption,
  type LogStatusFilter,
  type LogViewState,
  type VoidReasonPreset,
} from "@/lib/water/logView";
import { formatMl, MAX_ENTRY_ML, type WaterLog } from "@/lib/water/rules";
import { formatManilaTime } from "@/lib/water/time";
import styles from "./TodaysLog.module.css";

type Props = {
  logs: WaterLog[];
  busy: boolean;
  view: LogViewState;
  onViewChange: (next: LogViewState) => void;
  onVoidOne: (id: string, reason: string) => void;
  onVoidSelected: (ids: string[], reason: string) => void;
  onVoidAll: (reason: string) => void;
};

type ReasonInputProps = {
  idPrefix: string;
  preset: VoidReasonPreset | "";
  custom: string;
  onPreset: (p: VoidReasonPreset | "") => void;
  onCustom: (v: string) => void;
};

function VoidReasonPicker({
  idPrefix,
  preset,
  custom,
  onPreset,
  onCustom,
}: ReasonInputProps) {
  return (
    <div className={styles.reasonBlock}>
      <span className={styles.reasonLabel}>Reason (optional)</span>
      <div className={styles.reasonChips} role="group" aria-label="Void reason presets">
        {VOID_REASON_PRESETS.map((option) => {
          const active = preset === option;
          return (
            <button
              key={option}
              type="button"
              aria-pressed={active}
              className={active ? styles.chipOn : styles.chipOff}
              onClick={() => onPreset(active ? "" : option)}
            >
              {option}
            </button>
          );
        })}
      </div>
      {(preset === "Other" || preset === "") && (
        <input
          id={`${idPrefix}-reason`}
          type="text"
          maxLength={200}
          placeholder={
            preset === "Other" ? "Describe reason (optional)" : "Or type a custom note"
          }
          aria-label="Custom void reason"
          value={custom}
          onChange={(e) => onCustom(e.target.value)}
        />
      )}
    </div>
  );
}

function parsePositiveInt(raw: string): number | undefined {
  if (raw.trim() === "") return undefined;
  const n = Number(raw);
  if (!Number.isFinite(n) || n < 0) return undefined;
  return Math.floor(n);
}

function TodaysLogInner({
  logs,
  busy,
  view,
  onViewChange,
  onVoidOne,
  onVoidSelected,
  onVoidAll,
}: Props) {
  const [controlsOpen, setControlsOpen] = useState(false);
  const [selectMode, setSelectMode] = useState(false);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [collapsedGroups, setCollapsedGroups] = useState<Record<string, boolean>>({});
  const [visibleCount, setVisibleCount] = useState(DEFAULT_LOG_PAGE_SIZE);

  // Dialog states
  const [voidTarget, setVoidTarget] = useState<WaterLog | null>(null);
  const [bulkVoidOpen, setBulkVoidOpen] = useState(false);
  const [voidAllOpen, setVoidAllOpen] = useState(false);
  const [reasonPreset, setReasonPreset] = useState<VoidReasonPreset | "">("");
  const [customReason, setCustomReason] = useState("");

  const summary = useMemo(() => summarizeLogs(logs), [logs]);
  const activeChanges = useMemo(() => countActiveViewChanges(view), [view]);

  const filteredSorted = useMemo(
    () => sortLogs(filterLogs(logs, view), view.sort),
    [logs, view],
  );

  const page = useMemo(
    () => paginateLogs(filteredSorted, visibleCount),
    [filteredSorted, visibleCount],
  );

  const groups = useMemo(
    () => groupLogs(page.items, view.groupBy),
    [page.items, view.groupBy],
  );

  // Scope bulk selection strictly to currently visible (uncollapsed) active entries.
  const visibleActiveLogs = useMemo(
    () =>
      groups.flatMap((g) =>
        view.groupBy !== "none" && collapsedGroups[g.key]
          ? []
          : g.logs.filter((l) => l.voided_at === null),
      ),
    [groups, view.groupBy, collapsedGroups],
  );
  const visibleActiveMap = useMemo(
    () => new Map(visibleActiveLogs.map((l) => [l.id, l])),
    [visibleActiveLogs],
  );
  const validSelectedIds = useMemo(
    () => selectedIds.filter((id) => visibleActiveMap.has(id)),
    [selectedIds, visibleActiveMap],
  );
  const validSelectedSet = useMemo(
    () => new Set(validSelectedIds),
    [validSelectedIds],
  );
  const selectedTotalMl = useMemo(
    () =>
      validSelectedIds.reduce(
        (sum, id) => sum + (visibleActiveMap.get(id)?.amount_ml ?? 0),
        0,
      ),
    [validSelectedIds, visibleActiveMap],
  );

  function updateView(next: LogViewState) {
    setVisibleCount(DEFAULT_LOG_PAGE_SIZE);
    onViewChange(next);
  }

  function clearFilters() {
    setVisibleCount(DEFAULT_LOG_PAGE_SIZE);
    setCollapsedGroups({});
    onViewChange(DEFAULT_LOG_VIEW);
  }

  function setStatus(status: LogStatusFilter) {
    updateView({ ...view, status });
  }

  function setSort(sort: LogSortOption) {
    updateView({ ...view, sort });
  }

  function setGroupBy(groupBy: LogGroupBy) {
    setCollapsedGroups({});
    updateView({ ...view, groupBy });
  }

  function setAmountMode(mode: AmountFilterMode) {
    updateView({ ...view, amount: { mode } });
  }

  function applyAmountPreset(ml: number) {
    const mode = view.amount.mode;
    if (mode === "min") {
      updateView({ ...view, amount: { mode: "min", min: ml } });
    } else if (mode === "max") {
      updateView({ ...view, amount: { mode: "max", max: ml } });
    } else if (mode === "range") {
      updateView({
        ...view,
        amount: { mode: "range", min: ml, max: view.amount.max },
      });
    } else {
      const toggledOff = mode === "exact" && view.amount.value === ml;
      updateView({
        ...view,
        amount: toggledOff ? { mode: "any" } : { mode: "exact", value: ml },
      });
    }
  }

  function toggleSelectMode() {
    setSelectMode((prev) => {
      if (prev) setSelectedIds([]);
      return !prev;
    });
  }

  function toggleItem(id: string) {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  }

  function selectAllVisible() {
    setSelectedIds(visibleActiveLogs.map((l) => l.id));
  }

  function openSingleVoid(log: WaterLog) {
    setReasonPreset("");
    setCustomReason("");
    setVoidTarget(log);
  }

  function openBulkVoid() {
    if (validSelectedIds.length === 0) return;
    setReasonPreset("");
    setCustomReason("");
    setBulkVoidOpen(true);
  }

  function openVoidAll() {
    setReasonPreset("");
    setCustomReason("");
    setVoidAllOpen(true);
  }

  const statusTabs: { value: LogStatusFilter; label: string; count: number }[] = [
    { value: "all", label: "All", count: summary.totalCount },
    { value: "active", label: "Active", count: summary.activeCount },
    { value: "voided", label: "Voided", count: summary.voidedCount },
  ];

  return (
    <section aria-labelledby="log-h" className={`glass ${styles.card}`}>
      <div className={styles.header}>
        <h2 id="log-h">Today&apos;s log</h2>
        {summary.totalCount > 0 && (
          <div className={styles.headerActions}>
            <button
              type="button"
              aria-expanded={controlsOpen}
              aria-controls="log-controls-panel"
              className={
                controlsOpen || activeChanges > 0 ? styles.toolBtnActive : styles.toolBtn
              }
              onClick={() => setControlsOpen((o) => !o)}
            >
              Filters{activeChanges > 0 ? ` (${activeChanges})` : ""}
            </button>
            {summary.activeCount > 0 && (
              <>
                <button
                  type="button"
                  aria-pressed={selectMode}
                  className={selectMode ? styles.toolBtnActive : styles.toolBtn}
                  disabled={busy}
                  onClick={toggleSelectMode}
                >
                  {selectMode ? "Done" : "Select"}
                </button>
                <button
                  type="button"
                  className={styles.link}
                  disabled={busy}
                  onClick={openVoidAll}
                >
                  Void all
                </button>
              </>
            )}
          </div>
        )}
      </div>

      {summary.totalCount === 0 ? (
        <p className={styles.empty}>
          Nothing logged yet today. Use +550 ml or enter an amount to start today&apos;s
          log.
        </p>
      ) : (
        <>
          <div className={styles.summary} aria-label="Today's log summary">
            <span>
              <strong>{summary.activeCount}</strong> active ({formatMl(summary.activeIntakeMl)})
            </span>
            <span aria-hidden="true">·</span>
            <span>
              <strong>{summary.voidedCount}</strong> voided
            </span>
            <span aria-hidden="true">·</span>
            <span>
              <strong>{summary.totalCount}</strong> total
            </span>
          </div>

          <div className={styles.statusRow}>
            <div role="group" aria-label="Filter log by status" className={styles.statusPills}>
              {statusTabs.map(({ value, label, count }) => (
                <button
                  key={value}
                  type="button"
                  aria-pressed={view.status === value}
                  className={view.status === value ? styles.pillOn : styles.pillOff}
                  onClick={() => setStatus(value)}
                >
                  {label} <span className={styles.count}>{count}</span>
                </button>
              ))}
            </div>

            {activeChanges > 0 && (
              <button
                type="button"
                className={styles.clearLink}
                onClick={clearFilters}
              >
                Clear filters
              </button>
            )}
          </div>

          {controlsOpen && (
            <div id="log-controls-panel" className={styles.panel}>
              <div className={styles.selectRow}>
                <label className={styles.field}>
                  <span>Sort</span>
                  <select
                    value={view.sort}
                    onChange={(e) => setSort(e.target.value as LogSortOption)}
                  >
                    <option value="newest">Newest first</option>
                    <option value="oldest">Oldest first</option>
                    <option value="highest">Highest amount</option>
                    <option value="lowest">Lowest amount</option>
                    <option value="recently_voided">Recently voided</option>
                  </select>
                </label>

                <label className={styles.field}>
                  <span>Group by</span>
                  <select
                    value={view.groupBy}
                    onChange={(e) => setGroupBy(e.target.value as LogGroupBy)}
                  >
                    <option value="none">None</option>
                    <option value="status">Status</option>
                    <option value="hour">Hour (Manila)</option>
                    <option value="period">Time of day</option>
                  </select>
                </label>
              </div>

              <div className={styles.amountSection}>
                <div className={styles.selectRow}>
                  <label className={styles.field}>
                    <span>Amount filter</span>
                    <select
                      value={view.amount.mode}
                      onChange={(e) => setAmountMode(e.target.value as AmountFilterMode)}
                    >
                      <option value="any">Any amount</option>
                      <option value="exact">Exact amount</option>
                      <option value="min">Minimum (ml)</option>
                      <option value="max">Maximum (ml)</option>
                      <option value="range">Custom range</option>
                    </select>
                  </label>

                  {view.amount.mode === "exact" && (
                    <label className={styles.field}>
                      <span>Exact (ml)</span>
                      <input
                        type="number"
                        inputMode="numeric"
                        min={1}
                        max={MAX_ENTRY_ML}
                        placeholder="e.g. 550"
                        value={view.amount.value ?? ""}
                        onChange={(e) =>
                          updateView({
                            ...view,
                            amount: {
                              mode: "exact",
                              value: parsePositiveInt(e.target.value),
                            },
                          })
                        }
                      />
                    </label>
                  )}

                  {view.amount.mode === "min" && (
                    <label className={styles.field}>
                      <span>Min (ml)</span>
                      <input
                        type="number"
                        inputMode="numeric"
                        min={1}
                        max={MAX_ENTRY_ML}
                        placeholder="e.g. 500"
                        value={view.amount.min ?? ""}
                        onChange={(e) =>
                          updateView({
                            ...view,
                            amount: {
                              mode: "min",
                              min: parsePositiveInt(e.target.value),
                            },
                          })
                        }
                      />
                    </label>
                  )}

                  {view.amount.mode === "max" && (
                    <label className={styles.field}>
                      <span>Max (ml)</span>
                      <input
                        type="number"
                        inputMode="numeric"
                        min={1}
                        max={MAX_ENTRY_ML}
                        placeholder="e.g. 550"
                        value={view.amount.max ?? ""}
                        onChange={(e) =>
                          updateView({
                            ...view,
                            amount: {
                              mode: "max",
                              max: parsePositiveInt(e.target.value),
                            },
                          })
                        }
                      />
                    </label>
                  )}
                </div>

                {view.amount.mode === "range" && (
                  <div className={styles.selectRow}>
                    <label className={styles.field}>
                      <span>From (ml)</span>
                      <input
                        type="number"
                        inputMode="numeric"
                        min={1}
                        max={MAX_ENTRY_ML}
                        placeholder="Min"
                        value={view.amount.min ?? ""}
                        onChange={(e) =>
                          updateView({
                            ...view,
                            amount: {
                              mode: "range",
                              min: parsePositiveInt(e.target.value),
                              max: view.amount.max,
                            },
                          })
                        }
                      />
                    </label>
                    <label className={styles.field}>
                      <span>To (ml)</span>
                      <input
                        type="number"
                        inputMode="numeric"
                        min={1}
                        max={MAX_ENTRY_ML}
                        placeholder="Max"
                        value={view.amount.max ?? ""}
                        onChange={(e) =>
                          updateView({
                            ...view,
                            amount: {
                              mode: "range",
                              min: view.amount.min,
                              max: parsePositiveInt(e.target.value),
                            },
                          })
                        }
                      />
                    </label>
                  </div>
                )}

                <div className={styles.presets} role="group" aria-label="Amount presets">
                  {AMOUNT_PRESETS.map((ml) => {
                    const isExact =
                      view.amount.mode === "exact" && view.amount.value === ml;
                    return (
                      <button
                        key={ml}
                        type="button"
                        aria-pressed={isExact}
                        className={isExact ? styles.chipOn : styles.chipOff}
                        onClick={() => applyAmountPreset(ml)}
                      >
                        {formatMl(ml)}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {selectMode && summary.activeCount > 0 && (
            <div className={styles.bulkBar} role="region" aria-label="Bulk selection">
              <span className={styles.bulkCount}>
                <strong>{validSelectedIds.length}</strong> selected
              </span>
              <div className={styles.bulkActions}>
                <button
                  type="button"
                  className={styles.toolBtn}
                  disabled={visibleActiveLogs.length === 0}
                  onClick={selectAllVisible}
                >
                  Select all ({visibleActiveLogs.length})
                </button>
                <button
                  type="button"
                  className={styles.toolBtn}
                  disabled={validSelectedIds.length === 0}
                  onClick={() => setSelectedIds([])}
                >
                  Clear
                </button>
                <button
                  type="button"
                  className={styles.bulkVoidBtn}
                  disabled={busy || validSelectedIds.length === 0}
                  onClick={openBulkVoid}
                >
                  Void selected
                </button>
              </div>
            </div>
          )}

          {filteredSorted.length === 0 ? (
            <div className={styles.emptyBox}>
              <p className={styles.empty}>No entries match the active filters.</p>
              <button type="button" className={styles.toolBtn} onClick={clearFilters}>
                Clear filters
              </button>
            </div>
          ) : (
            <div className={styles.groups}>
              {groups.map((group) => {
                const collapsible = view.groupBy !== "none";
                const collapsed = collapsible && Boolean(collapsedGroups[group.key]);
                return (
                  <div key={group.key} className={styles.group}>
                    {collapsible && (
                      <button
                        type="button"
                        className={styles.groupHeader}
                        aria-expanded={!collapsed}
                        onClick={() =>
                          setCollapsedGroups((prev) => ({
                            ...prev,
                            [group.key]: !prev[group.key],
                          }))
                        }
                      >
                        <span className={styles.groupTitle}>
                          <span
                            className={collapsed ? styles.chevClosed : styles.chevOpen}
                            aria-hidden="true"
                          >
                            ▾
                          </span>
                          {group.label}
                        </span>
                        <span className={styles.groupMeta}>
                          {group.logs.length}{" "}
                          {group.logs.length === 1 ? "entry" : "entries"}
                          {group.activeIntakeMl > 0
                            ? ` · ${formatMl(group.activeIntakeMl)}`
                            : ""}
                        </span>
                      </button>
                    )}

                    {!collapsed && (
                      <ul className={styles.list}>
                        {group.logs.map((l) => {
                          const isVoided = l.voided_at !== null;
                          const checked = !isVoided && validSelectedSet.has(l.id);
                          return (
                            <li
                              key={l.id}
                              className={isVoided ? styles.voided : undefined}
                            >
                              {selectMode &&
                                (isVoided ? (
                                  <span className={styles.checkSpacer} aria-hidden="true" />
                                ) : (
                                  <label className={styles.checkWrap}>
                                    <input
                                      type="checkbox"
                                      checked={checked}
                                      aria-label={`Select ${formatMl(l.amount_ml)} at ${formatManilaTime(l.logged_at)}`}
                                      onChange={() => toggleItem(l.id)}
                                    />
                                  </label>
                                ))}
                              <span className={styles.time}>
                                {formatManilaTime(l.logged_at)}
                              </span>
                              <div className={styles.entryBody}>
                                <span className={styles.amount}>
                                  {formatMl(l.amount_ml)}
                                </span>
                                {isVoided && (
                                  <span className={styles.tag}>
                                    voided {formatManilaTime(l.voided_at!)}
                                    {l.void_reason ? ` · ${l.void_reason}` : ""}
                                  </span>
                                )}
                              </div>
                              {!isVoided && (
                                <button
                                  type="button"
                                  className={styles.link}
                                  disabled={busy}
                                  onClick={() => openSingleVoid(l)}
                                >
                                  Void
                                </button>
                              )}
                            </li>
                          );
                        })}
                      </ul>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {page.hasMore && (
            <div className={styles.moreRow}>
              <span className={styles.moreMeta}>
                Showing {page.items.length} of {filteredSorted.length}
              </span>
              <button
                type="button"
                className={styles.toolBtn}
                onClick={() => setVisibleCount((c) => c + DEFAULT_LOG_PAGE_SIZE)}
              >
                Load more ({page.remainingCount} remaining)
              </button>
            </div>
          )}
        </>
      )}

      <ConfirmDialog
        open={voidTarget !== null}
        title="Void this entry?"
        confirmLabel="Void entry"
        busy={busy}
        onCancel={() => setVoidTarget(null)}
        onConfirm={() => {
          const target = voidTarget;
          const reason = resolveVoidReason(reasonPreset, customReason);
          setVoidTarget(null);
          if (target) onVoidOne(target.id, reason);
        }}
      >
        {voidTarget && (
          <>
            <p>
              <strong>{formatMl(voidTarget.amount_ml)}</strong> recorded at{" "}
              <strong>{formatManilaTime(voidTarget.logged_at)}</strong> (Asia/Manila).
              It stays permanently in the log marked void and no longer counts toward
              active intake.
            </p>
            <VoidReasonPicker
              idPrefix="void-one"
              preset={reasonPreset}
              custom={customReason}
              onPreset={setReasonPreset}
              onCustom={setCustomReason}
            />
          </>
        )}
      </ConfirmDialog>

      <ConfirmDialog
        open={bulkVoidOpen}
        title="Void selected entries?"
        confirmLabel={`Void ${validSelectedIds.length}`}
        busy={busy}
        onCancel={() => setBulkVoidOpen(false)}
        onConfirm={() => {
          const ids = validSelectedIds.slice();
          const reason = resolveVoidReason(reasonPreset, customReason);
          setBulkVoidOpen(false);
          setSelectedIds([]);
          setSelectMode(false);
          if (ids.length > 0) onVoidSelected(ids, reason);
        }}
      >
        <p>
          <strong>
            {validSelectedIds.length}{" "}
            {validSelectedIds.length === 1 ? "entry" : "entries"}
          </strong>{" "}
          ({formatMl(selectedTotalMl)}) from today will be marked void and excluded from
          active intake. Nothing is deleted, and other entries are untouched.
        </p>
        <VoidReasonPicker
          idPrefix="void-bulk"
          preset={reasonPreset}
          custom={customReason}
          onPreset={setReasonPreset}
          onCustom={setCustomReason}
        />
      </ConfirmDialog>

      <ConfirmDialog
        open={voidAllOpen}
        title="Void all of today's entries?"
        confirmLabel="Void all"
        busy={busy}
        onCancel={() => setVoidAllOpen(false)}
        onConfirm={() => {
          const reason = resolveVoidReason(reasonPreset, customReason);
          setVoidAllOpen(false);
          setSelectedIds([]);
          setSelectMode(false);
          onVoidAll(reason);
        }}
      >
        <p>
          <strong>
            {summary.activeCount} {summary.activeCount === 1 ? "entry" : "entries"}
          </strong>{" "}
          ({formatMl(summary.activeIntakeMl)}) logged today will be marked void and no
          longer count. Nothing is deleted, and this can&apos;t be undone.
        </p>
        <VoidReasonPicker
          idPrefix="void-all"
          preset={reasonPreset}
          custom={customReason}
          onPreset={setReasonPreset}
          onCustom={setCustomReason}
        />
      </ConfirmDialog>
    </section>
  );
}

export default memo(TodaysLogInner);
