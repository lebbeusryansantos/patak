"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import ConfirmDialog from "./ConfirmDialog";
import TodaysLog from "./TodaysLog";
import Vessel from "./Vessel";
import { useWaterData } from "@/lib/water/useWaterData";
import {
  buildLogsCsv,
  csvFilename,
  selectLogsForCsv,
  type CsvExportScope,
} from "@/lib/water/csv";
import {
  DEFAULT_LOG_VIEW,
  filterLogs,
  sortLogs,
  type LogViewState,
} from "@/lib/water/logView";
import {
  availableMonths,
  buildHistory,
  buildHistoryForMonth,
  dayStatus,
  filterHistory,
  formatMl,
  GOAL_OPTIONS,
  hourCheck,
  MAX_ENTRY_ML,
  QUICK_ADD_ML,
  type HistoryOutcome,
} from "@/lib/water/rules";
import {
  addDays,
  formatDateLabel,
  formatMonthLabel,
  manilaDate,
  monthBounds,
  msUntilNextManilaMidnight,
} from "@/lib/water/time";
import styles from "./Tracker.module.css";

type Warning = { amount: number; recent: number; total: number };

const OUTCOME_FILTERS: { value: HistoryOutcome; label: string }[] = [
  { value: "all", label: "All" },
  { value: "met", label: "Met" },
  { value: "missed", label: "Missed" },
];

const EXPORT_OPTIONS: { scope: CsvExportScope; label: string }[] = [
  { scope: "all", label: "Export All Records" },
  { scope: "filtered", label: "Export Current Filtered Results" },
  { scope: "active", label: "Export Active Records" },
  { scope: "voided", label: "Export Voided Records" },
];

export default function Tracker() {
  const [today, setToday] = useState(() => manilaDate(new Date()));
  const {
    data,
    error,
    loadingOlder,
    ensureLoadedFrom,
    addLog,
    voidLog,
    voidLogsByIds,
    voidAllToday,
    setGoal,
    fetchAllLogsForExport,
  } = useWaterData(today);

  const [busy, setBusy] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [exportMenuOpen, setExportMenuOpen] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const [manual, setManual] = useState("");
  const [warning, setWarning] = useState<Warning | null>(null);
  const [logView, setLogView] = useState<LogViewState>(DEFAULT_LOG_VIEW);
  const [historyOutcome, setHistoryOutcome] = useState<HistoryOutcome>("all");
  const [historyMonth, setHistoryMonth] = useState<string>("recent");
  const [celebrate, setCelebrate] = useState(false);
  const exportMenuRef = useRef<HTMLDivElement>(null);

  // Day resets at midnight Asia/Manila (timer, plus a check when the tab wakes up).
  useEffect(() => {
    const t = setTimeout(
      () => setToday(manilaDate(new Date())),
      msUntilNextManilaMidnight(new Date()) + 250,
    );
    return () => clearTimeout(t);
  }, [today]);

  useEffect(() => {
    const check = () => {
      if (document.visibilityState === "visible") setToday(manilaDate(new Date()));
    };
    document.addEventListener("visibilitychange", check);
    return () => document.removeEventListener("visibilitychange", check);
  }, []);

  // Close the export popover on Escape or outside click.
  useEffect(() => {
    if (!exportMenuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setExportMenuOpen(false);
    };
    const onPointerDown = (e: PointerEvent) => {
      if (
        exportMenuRef.current &&
        !exportMenuRef.current.contains(e.target as Node)
      ) {
        setExportMenuOpen(false);
      }
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointerDown);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, [exportMenuOpen]);

  const status = useMemo(() => (data ? dayStatus(today, data) : null), [data, today]);
  const months = useMemo(
    () => (data ? availableMonths(today, data.firstUse) : []),
    [data, today],
  );
  const activeMonth =
    historyMonth !== "recent" && months.includes(historyMonth)
      ? historyMonth
      : "recent";

  const history = useMemo(() => {
    if (!data) return [];
    const base =
      activeMonth === "recent"
        ? buildHistory(today, data)
        : buildHistoryForMonth(today, activeMonth, data);
    return filterHistory(base, historyOutcome);
  }, [data, today, activeMonth, historyOutcome]);

  const todaysLogs = useMemo(
    () => (data ? data.logs.filter((l) => l.log_date === today) : []),
    [data, today],
  );

  const filteredTodaysLogs = useMemo(
    () => sortLogs(filterLogs(todaysLogs, logView), logView.sort),
    [todaysLogs, logView],
  );

  // Celebrate when the goal is reached while the app is open (from any device).
  const met = status?.met ?? null;
  const prev = useRef<{ day: string; met: boolean } | null>(null);
  useEffect(() => {
    if (met === null) return;
    const before = prev.current;
    prev.current = { day: today, met };
    // Only a false -> true change within the same day counts as reaching the goal.
    const crossed = before !== null && before.day === today && !before.met && met;
    if (!crossed) return;
    // Defer so the state update isn't synchronous inside the effect.
    const start = setTimeout(() => setCelebrate(true), 0);
    const stop = setTimeout(() => setCelebrate(false), 6000);
    return () => {
      clearTimeout(start);
      clearTimeout(stop);
    };
  }, [met, today]);

  const run = useCallback(async (action: () => Promise<void>) => {
    setBusy(true);
    setActionError(null);
    try {
      await action();
    } catch (e) {
      setActionError(e instanceof Error ? e.message : "Something went wrong.");
    } finally {
      setBusy(false);
    }
  }, []);

  const handleVoidOne = useCallback(
    (id: string, reason: string) => {
      void run(() => voidLog(id, reason));
    },
    [run, voidLog],
  );

  const handleVoidSelected = useCallback(
    (ids: string[], reason: string) => {
      void run(() => voidLogsByIds(ids, today, reason));
    },
    [run, voidLogsByIds, today],
  );

  const handleVoidAll = useCallback(
    (reason: string) => {
      void run(() => voidAllToday(today, reason));
    },
    [run, voidAllToday, today],
  );

  function selectMonth(value: string) {
    setHistoryMonth(value);
    if (value !== "recent") {
      // Load one extra day before the month starts so day 1's carry-over is exact.
      const { start } = monthBounds(value);
      ensureLoadedFrom(addDays(start, -1));
    }
  }

  async function handleExportCsv(scope: CsvExportScope) {
    setExportMenuOpen(false);
    setExporting(true);
    setActionError(null);
    try {
      const targetLogs =
        scope === "filtered"
          ? selectLogsForCsv([], "filtered", filteredTodaysLogs)
          : selectLogsForCsv(await fetchAllLogsForExport(), scope);
      const csv = buildLogsCsv(targetLogs);
      const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = csvFilename(today, scope);
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch (e) {
      setActionError(e instanceof Error ? e.message : "Could not export CSV.");
    } finally {
      setExporting(false);
    }
  }

  function requestAdd(amount: number) {
    if (!data) return;
    setActionError(null);
    const check = hourCheck(data.logs, Date.now(), amount);
    if (check.warn) {
      setWarning({ amount, recent: check.recent, total: check.total });
      return;
    }
    void run(() => addLog(amount));
  }

  function submitManual(e: React.FormEvent) {
    e.preventDefault();
    const amount = Number(manual);
    if (!Number.isInteger(amount) || amount < 1 || amount > MAX_ENTRY_ML) {
      setActionError(`Enter a whole number from 1 to ${MAX_ENTRY_ML} ml.`);
      return;
    }
    setManual("");
    requestAdd(amount);
  }

  if (error && !data) {
    return (
      <p role="alert" className={styles.error}>
        Could not load your data: {error}
      </p>
    );
  }
  if (!data || !status) return <p>Loading…</p>;

  return (
    <div className={styles.tracker}>
      <div className={styles.colA}>
        <section aria-labelledby="today-h" className={`glass ${styles.card}`}>
          <h2 id="today-h">Today · {formatDateLabel(today)}</h2>
          <div className={styles.todayHero}>
            <Vessel
              fraction={status.intake / status.target}
              met={status.met}
              ripple={celebrate}
            />
            <div className={styles.todayInfo}>
              {status.met ? (
                <div className={styles.metRow}>
                  <p className={styles.big}>{formatMl(status.intake)}</p>
                  <span role="status" className={styles.goalMetLabel}>
                    Goal met
                  </span>
                </div>
              ) : (
                <p className={styles.big}>
                  {formatMl(status.remaining)} <span>remaining</span>
                </p>
              )}
              <p>
                {formatMl(status.intake)} of {formatMl(status.target)}
                {status.carryover > 0 && (
                  <>
                    {" "}
                    ({formatMl(status.baseGoal)} goal + {formatMl(status.carryover)} carried
                    over from yesterday)
                  </>
                )}
              </p>
              {status.met && status.intake > status.target && (
                <p>{formatMl(status.intake - status.target)} over the goal.</p>
              )}

              <div role="group" aria-label="Daily goal" className={styles.goals}>
                {GOAL_OPTIONS.map((g) => (
                  <button
                    key={g}
                    type="button"
                    aria-pressed={status.baseGoal === g}
                    className={status.baseGoal === g ? styles.on : styles.off}
                    disabled={busy}
                    onClick={() => {
                      if (g !== status.baseGoal) void run(() => setGoal(g, today));
                    }}
                  >
                    {g / 1000} L
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section aria-labelledby="add-h" className={`glass ${styles.card}`}>
          <h2 id="add-h">Add water</h2>
          <button
            type="button"
            className={styles.quick}
            disabled={busy}
            onClick={() => requestAdd(QUICK_ADD_ML)}
          >
            +{QUICK_ADD_ML} ml
          </button>
          <form onSubmit={submitManual} className={styles.manual}>
            <label htmlFor="manual-ml">Other amount (ml)</label>
            <div>
              <input
                id="manual-ml"
                type="number"
                inputMode="numeric"
                min={1}
                max={MAX_ENTRY_ML}
                step={1}
                value={manual}
                onChange={(e) => setManual(e.target.value)}
                placeholder="e.g. 250"
              />
              <button type="submit" disabled={busy || manual === ""}>
                Add
              </button>
            </div>
          </form>
          {actionError && (
            <p role="alert" className={styles.error}>
              {actionError}
            </p>
          )}
          {error && (
            <p role="alert" className={styles.error}>
              Sync problem: {error}
            </p>
          )}
        </section>
      </div>

      <div className={styles.colB}>
        <TodaysLog
          logs={todaysLogs}
          busy={busy}
          view={logView}
          onViewChange={setLogView}
          onVoidOne={handleVoidOne}
          onVoidSelected={handleVoidSelected}
          onVoidAll={handleVoidAll}
        />

        <section aria-labelledby="hist-h" className={`glass ${styles.card}`}>
          <div className={styles.cardHeader}>
            <h2 id="hist-h">History</h2>
            <div className={styles.exportWrap} ref={exportMenuRef}>
              <button
                type="button"
                className={styles.subtleBtn}
                disabled={exporting}
                aria-haspopup="menu"
                aria-expanded={exportMenuOpen}
                onClick={() => setExportMenuOpen((o) => !o)}
              >
                {exporting ? "Exporting…" : "Export CSV ▾"}
              </button>
              {exportMenuOpen && (
                <div role="menu" className={`glass ${styles.exportMenu}`}>
                  {EXPORT_OPTIONS.map(({ scope, label }) => (
                    <button
                      key={scope}
                      type="button"
                      role="menuitem"
                      className={styles.exportItem}
                      onClick={() => void handleExportCsv(scope)}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {months.length > 0 && (
            <div className={styles.filters}>
              <div role="group" aria-label="Filter by outcome" className={styles.filterPills}>
                {OUTCOME_FILTERS.map(({ value, label }) => (
                  <button
                    key={value}
                    type="button"
                    aria-pressed={historyOutcome === value}
                    className={historyOutcome === value ? styles.on : styles.off}
                    onClick={() => setHistoryOutcome(value)}
                  >
                    {label}
                  </button>
                ))}
              </div>
              <select
                aria-label="Filter by month"
                className={styles.monthSelect}
                value={activeMonth}
                onChange={(e) => selectMonth(e.target.value)}
              >
                <option value="recent">Last 30 days</option>
                {months.map((m) => (
                  <option key={m} value={m}>
                    {formatMonthLabel(m)}
                  </option>
                ))}
              </select>
            </div>
          )}

          {loadingOlder ? (
            <p className={styles.muted}>Loading older days…</p>
          ) : months.length === 0 ? (
            <p>No past days yet. Yesterday and earlier will appear here.</p>
          ) : history.length === 0 ? (
            <p className={styles.muted}>No matching days.</p>
          ) : (
            <ol className={styles.history}>
              {history.map((d) => (
                <li key={d.date}>
                  <span className={styles.hdate}>{formatDateLabel(d.date)}</span>
                  <span>
                    {formatMl(d.intake)} / {formatMl(d.target)}
                    {d.carryover > 0 && (
                      <small> (incl. +{d.carryover} carried)</small>
                    )}
                  </span>
                  <span className={d.met ? styles.met : styles.missed}>
                    {d.met ? "Met" : "Missed"}
                  </span>
                </li>
              ))}
            </ol>
          )}
        </section>
      </div>

      <ConfirmDialog
        open={warning !== null}
        title="That's a lot in an hour"
        confirmLabel="Log anyway"
        busy={busy}
        onCancel={() => setWarning(null)}
        onConfirm={() => {
          const w = warning;
          setWarning(null);
          if (w) void run(() => addLog(w.amount));
        }}
      >
        {warning && (
          <p>
            You&apos;ve logged {formatMl(warning.recent)} in the last hour. Adding{" "}
            {formatMl(warning.amount)} makes {formatMl(warning.total)}, which is more
            than 1 L in an hour.
          </p>
        )}
      </ConfirmDialog>
    </div>
  );
}
