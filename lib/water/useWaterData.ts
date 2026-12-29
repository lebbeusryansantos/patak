"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { applyRealtimeLogEvent, upsertWaterLog } from "./logView";
import {
  earliestDate,
  firstUseFrom,
  HISTORY_DAYS,
  type Ctx,
  type GoalChange,
  type WaterLog,
} from "./rules";
import { addDays } from "./time";

type Supabase = ReturnType<typeof createClient>;

function messageOf(e: unknown): string {
  if (e && typeof e === "object" && "message" in e) {
    return String((e as { message: unknown }).message);
  }
  return "Something went wrong.";
}

async function fetchAllLogs(
  supabase: Supabase,
  fromDate: string | null,
): Promise<WaterLog[]> {
  const PAGE = 1000; // Supabase returns at most 1000 rows per request
  const out: WaterLog[] = [];
  for (let from = 0; ; from += PAGE) {
    let query = supabase
      .from("water_logs")
      .select("*")
      .order("logged_at", { ascending: true })
      .order("id", { ascending: true })
      .range(from, from + PAGE - 1);
    if (fromDate !== null) {
      query = query.gte("log_date", fromDate);
    }
    const { data, error } = await query;
    if (error) throw error;
    out.push(...(data as WaterLog[]));
    if (data.length < PAGE) break;
  }
  return out;
}

async function fetchSnapshot(supabase: Supabase, fromDate: string): Promise<Ctx> {
  const [logs, goalsRes, firstRes] = await Promise.all([
    fetchAllLogs(supabase, fromDate),
    supabase
      .from("goal_changes")
      .select("*")
      .order("effective_date", { ascending: true })
      .order("created_at", { ascending: true }),
    supabase
      .from("water_logs")
      .select("log_date")
      .order("logged_at", { ascending: true })
      .limit(1),
  ]);
  if (goalsRes.error) throw goalsRes.error;
  if (firstRes.error) throw firstRes.error;
  const goalChanges = goalsRes.data as GoalChange[];
  const firstLogDate = (firstRes.data?.[0]?.log_date as string | undefined) ?? null;
  return { logs, goalChanges, firstUse: firstUseFrom(logs, goalChanges, firstLogDate) };
}

function upsertGoal(goals: GoalChange[], row: GoalChange): GoalChange[] {
  return goals.some((g) => g.id === row.id) ? goals : [...goals, row];
}

/**
 * Loads logs + goal history, keeps them in sync through Supabase Realtime,
 * expands the loaded window when older history months are requested, and
 * exposes append/void/goal actions plus full-history export. Nothing is deleted.
 */
export function useWaterData(today: string) {
  const supabase = useMemo(() => createClient(), []);
  const [data, setData] = useState<Ctx | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [extraFrom, setExtraFrom] = useState<string | null>(null);
  const [loadedFrom, setLoadedFrom] = useState<string | null>(null);
  const loadRef = useRef<() => Promise<void>>(async () => {});
  const subscribedBefore = useRef(false);

  // One extra day before the history window, so the oldest row's carry-over is right.
  const defaultFrom = addDays(today, -(HISTORY_DAYS + 1));
  const fromDate = extraFrom && extraFrom < defaultFrom ? extraFrom : defaultFrom;
  const loadingOlder = data !== null && (loadedFrom === null || loadedFrom > fromDate);

  const ensureLoadedFrom = useCallback((targetFrom: string) => {
    setExtraFrom((prev) => (!prev || targetFrom < prev ? targetFrom : prev));
  }, []);

  // Reload on demand (reconnects, tab focus).
  const reload = useCallback(async () => {
    try {
      const snap = await fetchSnapshot(supabase, fromDate);
      setData(snap);
      setLoadedFrom(fromDate);
      setError(null);
    } catch (e) {
      setError(messageOf(e));
    }
  }, [supabase, fromDate]);

  useEffect(() => {
    loadRef.current = reload;
  }, [reload]);

  // Initial load, and again whenever the day or requested history window changes.
  useEffect(() => {
    let cancelled = false;
    fetchSnapshot(supabase, fromDate).then(
      (snap) => {
        if (cancelled) return;
        setData(snap);
        setLoadedFrom(fromDate);
        setError(null);
      },
      (e) => {
        if (!cancelled) setError(messageOf(e));
      },
    );
    return () => {
      cancelled = true;
    };
  }, [supabase, fromDate]);

  // Realtime: apply changes from any device, refetch after reconnects.
  useEffect(() => {
    const channel = supabase
      .channel("patak-sync")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "water_logs" },
        (payload) => {
          const row = (payload.new ?? null) as WaterLog | null;
          setData((d) =>
            d
              ? {
                  ...d,
                  logs: applyRealtimeLogEvent(d.logs, payload.eventType, row),
                  firstUse: row ? earliestDate([d.firstUse, row.log_date]) : d.firstUse,
                }
              : d,
          );
        },
      )
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "goal_changes" },
        (payload) => {
          const row = payload.new as GoalChange;
          setData((d) => (d ? { ...d, goalChanges: upsertGoal(d.goalChanges, row) } : d));
        },
      )
      .subscribe((status) => {
        if (status === "SUBSCRIBED") {
          // After a reconnect we may have missed events: reload to be sure.
          if (subscribedBefore.current) void loadRef.current();
          subscribedBefore.current = true;
        }
      });

    const refresh = () => {
      if (document.visibilityState === "visible") void loadRef.current();
    };
    document.addEventListener("visibilitychange", refresh);
    window.addEventListener("online", refresh);

    return () => {
      document.removeEventListener("visibilitychange", refresh);
      window.removeEventListener("online", refresh);
      void supabase.removeChannel(channel);
    };
  }, [supabase]);

  const addLog = useCallback(
    async (amountMl: number) => {
      const { data: row, error } = await supabase
        .from("water_logs")
        .insert({ amount_ml: amountMl })
        .select()
        .single();
      if (error) throw new Error(messageOf(error));
      const log = row as WaterLog;
      setData((d) =>
        d
          ? {
              ...d,
              logs: upsertWaterLog(d.logs, log),
              firstUse: earliestDate([d.firstUse, log.log_date]),
            }
          : d,
      );
    },
    [supabase],
  );

  const voidLog = useCallback(
    async (id: string, reason: string) => {
      const { data: row, error } = await supabase
        .from("water_logs")
        .update({
          voided_at: new Date().toISOString(), // the database stamps the real time
          void_reason: reason.trim() === "" ? null : reason.trim(),
        })
        .eq("id", id)
        .select()
        .single();
      if (error) throw new Error(messageOf(error));
      setData((d) => (d ? { ...d, logs: upsertWaterLog(d.logs, row as WaterLog) } : d));
    },
    [supabase],
  );

  const voidLogsByIds = useCallback(
    async (ids: string[], date: string, reason: string) => {
      if (ids.length === 0) return;
      const { data: rows, error } = await supabase
        .from("water_logs")
        .update({
          voided_at: new Date().toISOString(), // the database stamps the real time
          void_reason: reason.trim() === "" ? null : reason.trim(),
        })
        .in("id", ids)
        .eq("log_date", date)
        .is("voided_at", null)
        .select();
      if (error) throw new Error(messageOf(error));
      const updated = (rows ?? []) as WaterLog[];
      setData((d) =>
        d
          ? {
              ...d,
              logs: updated.reduce((acc, row) => upsertWaterLog(acc, row), d.logs),
            }
          : d,
      );
    },
    [supabase],
  );

  const voidAllToday = useCallback(
    async (date: string, reason: string) => {
      const { data: rows, error } = await supabase
        .from("water_logs")
        .update({
          voided_at: new Date().toISOString(), // the database stamps the real time
          void_reason: reason.trim() === "" ? null : reason.trim(),
        })
        .eq("log_date", date)
        .is("voided_at", null)
        .select();
      if (error) throw new Error(messageOf(error));
      const updated = (rows ?? []) as WaterLog[];
      setData((d) =>
        d
          ? {
              ...d,
              logs: updated.reduce((acc, row) => upsertWaterLog(acc, row), d.logs),
            }
          : d,
      );
    },
    [supabase],
  );

  const setGoal = useCallback(
    async (goalMl: number, effectiveDate: string) => {
      const { data: row, error } = await supabase
        .from("goal_changes")
        .insert({ goal_ml: goalMl, effective_date: effectiveDate })
        .select()
        .single();
      if (error) throw new Error(messageOf(error));
      const g = row as GoalChange;
      setData((d) =>
        d
          ? {
              ...d,
              goalChanges: upsertGoal(d.goalChanges, g),
              firstUse: earliestDate([d.firstUse, effectiveDate]),
            }
          : d,
      );
    },
    [supabase],
  );

  const fetchAllLogsForExport = useCallback(
    () => fetchAllLogs(supabase, null),
    [supabase],
  );

  return {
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
  };
}
