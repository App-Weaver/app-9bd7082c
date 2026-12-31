"use client";

import React from "react";
import { formatMoney, type SpinStats } from "@/lib/slot-engine";

export function DebugDrawer({
  open,
  onToggle,
  stats,
  isDebugSession,
  lastSimRtp,
  disabled,
  onResetStats,
  onSimulate1000,
  onForce,
  onAddFunds,
  onStartCleanSession,
}: {
  open: boolean;
  onToggle: () => void;
  stats: SpinStats;
  isDebugSession: boolean;
  lastSimRtp: number | null;
  disabled: boolean;
  onResetStats: () => void;
  onSimulate1000: () => void;
  onForce: (
    type: "WILDS_3" | "WILDS_4" | "WILDS_5" | "BALLS_5" | "BALLS_6" | "BLACKOUT_15",
  ) => void;
  onAddFunds: () => void;
  onStartCleanSession: () => void;
}) {
  const totalRtp =
    stats.totalWageredCents > 0 ? (stats.totalWonCents / stats.totalWageredCents) * 100 : 0;
  const baseRtp =
    stats.totalWageredCents > 0 ? (stats.baseWonCents / stats.totalWageredCents) * 100 : 0;
  const hsRtp =
    stats.totalWageredCents > 0
      ? (stats.holdAndSpinWonCents / stats.totalWageredCents) * 100
      : 0;
  const fgRtp =
    stats.totalWageredCents > 0 ? (stats.freeGamesWonCents / stats.totalWageredCents) * 100 : 0;
  const hitRate =
    stats.totalSpins > 0 ? (stats.baseWinningSpins / stats.totalSpins) * 100 : 0;
  const hsRate =
    stats.holdAndSpinTriggers > 0
      ? `1 in ${(stats.totalSpins / stats.holdAndSpinTriggers).toFixed(1)}`
      : "—";
  const fgRate =
    stats.freeGamesTriggers > 0
      ? `1 in ${(stats.totalSpins / stats.freeGamesTriggers).toFixed(1)}`
      : "—";

  return (
    <section className="mx-auto mt-3 w-full max-w-2xl">
      <button
        type="button"
        onClick={onToggle}
        className="flex min-h-[44px] w-full items-center justify-between rounded-xl border border-amber-500/35 bg-emerald-950/90 px-4 py-2 text-xs font-bold tracking-wider text-amber-200 uppercase transition hover:border-amber-400/70 hover:bg-emerald-900/90"
        aria-expanded={open}
      >
        <span className="flex items-center gap-2">
          <span>⚙ Debug / Dev Tools &amp; Live RTP</span>
          {isDebugSession && (
            <span className="rounded bg-red-500/90 px-1.5 py-0.5 text-[10px] font-black text-white">
              DEBUG MODE
            </span>
          )}
        </span>
        <span className="font-mono text-amber-300">
          {stats.totalSpins > 0 ? `RTP ${totalRtp.toFixed(1)}%` : "0 spins"} {open ? "▲" : "▼"}
        </span>
      </button>

      {open && (
        <div className="animate-notice-in mt-2 space-y-4 rounded-2xl border border-amber-500/35 bg-[#041d15]/95 p-4 text-xs text-emerald-100 shadow-xl">
          {isDebugSession && (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-red-400/60 bg-red-950/70 px-3 py-2.5">
              <div>
                <div className="font-black text-red-300">
                  DEBUG MODE — EXCLUDED FROM LEADERBOARD
                </div>
                <div className="text-[11px] text-red-200/85">
                  Leaderboard submissions are locked until you start a clean ranked session.
                </div>
              </div>
              <button
                type="button"
                onClick={onStartCleanSession}
                className="min-h-[40px] rounded-lg bg-amber-400 px-3 py-1.5 text-xs font-black text-emerald-950 transition hover:bg-amber-300 active:scale-95"
              >
                Start Clean Ranked Session
              </button>
            </div>
          )}

          {/* Live RTP & Spin Telemetry */}
          <div>
            <div className="mb-2 flex items-center justify-between">
              <h3 className="font-extrabold tracking-wider text-amber-300 uppercase">
                Live Spin Stats &amp; RTP
              </h3>
              <button
                type="button"
                onClick={onResetStats}
                className="rounded-lg border border-emerald-600/50 bg-emerald-900/60 px-2.5 py-1 text-[11px] font-semibold text-emerald-200 transition hover:bg-emerald-800"
              >
                Reset Stats
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              <StatTile label="Total Spins" value={stats.totalSpins.toLocaleString()} />
              <StatTile label="Wagered" value={formatMoney(stats.totalWageredCents)} />
              <StatTile label="Total Won" value={formatMoney(stats.totalWonCents)} />
              <StatTile
                label="Actual RTP"
                value={`${totalRtp.toFixed(2)}%`}
                highlight
              />
              <StatTile label="Base RTP" value={`${baseRtp.toFixed(2)}%`} />
              <StatTile label="Hold & Spin RTP" value={`${hsRtp.toFixed(2)}%`} />
              <StatTile label="Free Games RTP" value={`${fgRtp.toFixed(2)}%`} />
              <StatTile label="Base Hit Rate" value={`${hitRate.toFixed(1)}%`} />
              <StatTile label="H&S Trigger" value={hsRate} />
              <StatTile label="FG Trigger" value={fgRate} />
              <StatTile
                label="Biggest Win"
                value={formatMoney(stats.biggestWinCents)}
                highlight
              />
              <StatTile
                label="Last 1k Sim"
                value={lastSimRtp !== null ? `${lastSimRtp.toFixed(2)}%` : "—"}
              />
            </div>
          </div>

          {/* Simulator & Funds */}
          <div className="border-t border-emerald-800/70 pt-3">
            <h3 className="mb-2 font-extrabold tracking-wider text-amber-300 uppercase">
              Simulator &amp; Bankroll (Triggers Debug Lockout)
            </h3>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                disabled={disabled}
                onClick={onSimulate1000}
                className="min-h-[44px] flex-1 rounded-xl border border-amber-400/50 bg-amber-500/20 px-3 py-2 font-bold text-amber-200 transition hover:bg-amber-500/30 active:scale-95 disabled:opacity-45"
              >
                Simulate 1,000 Spins (Active RTP)
              </button>
              <button
                type="button"
                onClick={onAddFunds}
                className="min-h-[44px] rounded-xl border border-emerald-400/50 bg-emerald-600/25 px-4 py-2 font-bold text-emerald-200 transition hover:bg-emerald-600/40 active:scale-95"
              >
                +$1,000 Funds
              </button>
            </div>
          </div>

          {/* Force Controls */}
          <div className="border-t border-emerald-800/70 pt-3">
            <h3 className="mb-2 font-extrabold tracking-wider text-amber-300 uppercase">
              Force Next Spin Outcome (Triggers Debug Lockout)
            </h3>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              <ForceBtn label="Force 3 Wilds (8 FG)" disabled={disabled} onClick={() => onForce("WILDS_3")} />
              <ForceBtn label="Force 4 Wilds (13 FG)" disabled={disabled} onClick={() => onForce("WILDS_4")} />
              <ForceBtn label="Force 5 Wilds (18 FG)" disabled={disabled} onClick={() => onForce("WILDS_5")} />
              <ForceBtn label="Force 5 Bonus Spheres" disabled={disabled} onClick={() => onForce("BALLS_5")} />
              <ForceBtn label="Force 6 Bonus Spheres" disabled={disabled} onClick={() => onForce("BALLS_6")} />
              <ForceBtn
                label="Force 15-Spot GRAND"
                disabled={disabled}
                highlight
                onClick={() => onForce("BLACKOUT_15")}
              />
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

function StatTile({
  label,
  value,
  highlight = false,
}: {
  label: string;
  value: string;
  highlight?: boolean;
}) {
  return (
    <div className="rounded-lg border border-emerald-800/60 bg-black/35 px-2.5 py-2">
      <div className="text-[10px] tracking-wide text-emerald-300/75 uppercase">{label}</div>
      <div
        className={`mt-0.5 font-mono text-xs font-bold ${
          highlight ? "text-amber-300" : "text-emerald-50"
        }`}
      >
        {value}
      </div>
    </div>
  );
}

function ForceBtn({
  label,
  disabled,
  highlight = false,
  onClick,
}: {
  label: string;
  disabled: boolean;
  highlight?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className={`min-h-[44px] rounded-xl border px-2.5 py-2 text-[11px] font-bold transition active:scale-95 disabled:opacity-45 ${
        highlight
          ? "border-amber-300/70 bg-gradient-to-b from-amber-500/35 to-amber-700/35 text-amber-200 hover:brightness-115"
          : "border-emerald-500/40 bg-emerald-900/55 text-emerald-100 hover:bg-emerald-800/70"
      }`}
    >
      {label}
    </button>
  );
}
