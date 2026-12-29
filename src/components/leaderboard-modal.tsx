"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { formatMoney } from "@/lib/slot-engine";
import {
  getLocalDateKey,
  getOrCreateGuestId,
  loadGuestDisplayName,
  loadLocalLeaderboard,
  saveGuestDisplayName,
  saveLocalLeaderboardEntry,
  type LocalLeaderboardEntry,
} from "@/lib/slot-storage";
import { SignOutButton } from "./sign-out-button";

interface GlobalLeaderboardRow {
  playerKey: string;
  displayName: string;
  bestBalanceCents: number;
  biggestWinCents: number;
  totalSpins: number;
  isSignedInUser: boolean;
  updatedAt: string;
}

interface ProfileInfo {
  signedIn: boolean;
  userId: string | null;
  displayName: string | null;
  email: string | null;
}

export function LeaderboardModal({
  open,
  onClose,
  balanceCents,
  biggestWinCents,
  totalSpins,
  isDebugSession,
  onStartCleanSession,
  profile,
  onProfileNameUpdated,
}: {
  open: boolean;
  onClose: () => void;
  balanceCents: number;
  biggestWinCents: number;
  totalSpins: number;
  isDebugSession: boolean;
  onStartCleanSession: () => void;
  profile: ProfileInfo;
  onProfileNameUpdated: (nextName: string) => void;
}) {
  const [scope, setScope] = useState<"GLOBAL" | "LOCAL">("GLOBAL");
  const [metric, setMetric] = useState<"BALANCE" | "WIN">("BALANCE");
  const [displayName, setDisplayName] = useState("");
  const [localEntries, setLocalEntries] = useState<LocalLeaderboardEntry[]>([]);
  const [globalBalances, setGlobalBalances] = useState<GlobalLeaderboardRow[]>([]);
  const [globalWins, setGlobalWins] = useState<GlobalLeaderboardRow[]>([]);
  const [dbConfigured, setDbConfigured] = useState(true);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [savingName, setSavingName] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const fetchGlobal = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/leaderboard", { cache: "no-store" });
      if (res.ok) {
        const data = (await res.json()) as {
          dbConfigured: boolean;
          topBalances: GlobalLeaderboardRow[];
          topWins: GlobalLeaderboardRow[];
        };
        setDbConfigured(data.dbConfigured);
        setGlobalBalances(data.topBalances ?? []);
        setGlobalWins(data.topWins ?? []);
      }
    } catch {
      // Fallback to local
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!open) return;
    let active = true;
    void Promise.resolve().then(() => {
      if (!active) return;
      setLocalEntries(loadLocalLeaderboard());
      setDisplayName(
        profile.signedIn && profile.displayName
          ? profile.displayName
          : loadGuestDisplayName() || "",
      );
      setFeedback(null);
      void fetchGlobal();
    });
    return () => {
      active = false;
    };
  }, [open, profile.signedIn, profile.displayName, fetchGlobal]);

  if (!open) return null;

  async function handleSaveDisplayName() {
    const trimmed = displayName.trim();
    if (!trimmed || trimmed.length > 24) {
      setFeedback("Enter a display name (1–24 characters).");
      return;
    }
    if (!profile.signedIn) {
      saveGuestDisplayName(trimmed);
      setFeedback("Guest display name saved.");
      return;
    }
    setSavingName(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ displayName: trimmed }),
      });
      const data = (await res.json()) as { ok?: boolean; displayName?: string; error?: string };
      if (!res.ok) {
        setFeedback(data.error ?? "Could not update display name.");
      } else {
        onProfileNameUpdated(data.displayName ?? trimmed);
        setFeedback("Display name updated on profile and leaderboard.");
        void fetchGlobal();
      }
    } catch {
      setFeedback("Network error updating display name.");
    } finally {
      setSavingName(false);
    }
  }

  async function handleSubmitScore(e: React.FormEvent) {
    e.preventDefault();
    if (isDebugSession) {
      setFeedback("Debug sessions cannot submit to the leaderboard.");
      return;
    }
    const trimmed = displayName.trim();
    if (!trimmed || trimmed.length > 24) {
      setFeedback("Enter your initials or display name (1–24 chars).");
      return;
    }

    setSubmitting(true);
    setFeedback(null);
    try {
      if (!profile.signedIn) {
        saveGuestDisplayName(trimmed);
      }
      // Save to localStorage leaderboard
      const updatedLocal = saveLocalLeaderboardEntry(
        trimmed,
        balanceCents,
        biggestWinCents,
        totalSpins,
      );
      setLocalEntries(updatedLocal);

      // Submit to Neon Postgres global leaderboard (works for guests & signed-in users!)
      const res = await fetch("/api/leaderboard", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          guestId: getOrCreateGuestId(),
          displayName: trimmed,
          balanceCents,
          biggestWinCents,
          totalSpins,
          isDebugSession: false,
          playDate: getLocalDateKey(),
        }),
      });
      if (res.ok) {
        if (profile.signedIn) {
          onProfileNameUpdated(trimmed);
        }
        setFeedback("Score submitted to Local & Global Leaderboards!");
        await fetchGlobal();
      } else {
        const err = (await res.json().catch(() => ({}))) as { error?: string };
        setFeedback(err.error ?? "Saved locally; global leaderboard unavailable.");
      }
    } catch {
      setFeedback("Saved locally; could not reach global leaderboard.");
    } finally {
      setSubmitting(false);
    }
  }

  const sortedLocal = [...localEntries].sort((a, b) =>
    metric === "BALANCE"
      ? b.balanceCents - a.balanceCents
      : b.biggestWinCents - a.biggestWinCents,
  );
  const globalRows = metric === "BALANCE" ? globalBalances : globalWins;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-3 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Leaderboard"
      onClick={onClose}
    >
      <div
        className="animate-modal-in max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl border-2 border-amber-400/70 bg-gradient-to-b from-emerald-950 via-[#052e23] to-[#031b14] p-4 text-amber-50 shadow-[0_0_40px_rgba(251,191,36,0.25)] sm:p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-center justify-between border-b border-amber-500/30 pb-3">
          <div>
            <h2 className="text-lg font-black tracking-wide text-amber-300">
              VEGAS LEADERBOARD
            </h2>
            <p className="text-xs text-emerald-200/80">
              Top Bankrolls &amp; Single-Spin Wins • Guests &amp; Signed-In VIPs
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-11 w-11 items-center justify-center rounded-xl border border-amber-400/40 bg-emerald-900/70 text-lg font-bold text-amber-200 transition hover:bg-emerald-800 active:scale-95"
            aria-label="Close leaderboard"
          >
            ✕
          </button>
        </div>

        {/* Account & Display Name Bar */}
        <div className="mb-4 rounded-xl border border-emerald-500/30 bg-black/30 p-3">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-semibold text-emerald-200">
              {profile.signedIn
                ? `Signed in${profile.email ? ` (${profile.email})` : ""}`
                : "Playing as Guest (no sign-in required)"}
            </span>
            {profile.signedIn ? (
              <SignOutButton className="rounded-lg border border-amber-400/30 bg-emerald-900/70 px-2.5 py-1 text-xs font-semibold text-amber-200 transition hover:bg-emerald-800" />
            ) : (
              <Link
                href="/auth"
                className="rounded-lg border border-amber-400/40 bg-amber-500/20 px-2.5 py-1 text-xs font-semibold text-amber-200 transition hover:bg-amber-500/30"
              >
                Sign in / Google
              </Link>
            )}
          </div>

          {isDebugSession ? (
            <div className="rounded-lg border border-red-400/60 bg-red-950/60 p-3 text-xs text-red-100">
              <div className="font-black tracking-wide text-red-300">
                DEBUG MODE — EXCLUDED FROM LEADERBOARD
              </div>
              <p className="mt-1 text-red-200/90">
                State-modifying debug tools were used this session. Start a clean ranked session to
                submit scores.
              </p>
              <button
                type="button"
                onClick={onStartCleanSession}
                className="mt-2 min-h-[44px] w-full rounded-lg bg-amber-400 px-3 py-2 text-xs font-black text-emerald-950 transition hover:bg-amber-300 active:scale-98"
              >
                Start Clean Ranked Session ($1,000)
              </button>
            </div>
          ) : (
            <form onSubmit={(e) => void handleSubmitScore(e)} className="space-y-2">
              <div className="flex flex-col gap-2 sm:flex-row">
                <input
                  type="text"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  maxLength={24}
                  placeholder="Initials or Display Name (e.g. ACE)"
                  aria-label="Player display name"
                  className="min-h-[44px] flex-1 rounded-lg border border-amber-400/40 bg-emerald-950/80 px-3 text-sm text-amber-50 placeholder:text-emerald-400/50 focus:border-amber-300 focus:outline-none"
                />
                {profile.signedIn && (
                  <button
                    type="button"
                    disabled={savingName}
                    onClick={() => void handleSaveDisplayName()}
                    className="min-h-[44px] rounded-lg border border-emerald-400/40 bg-emerald-800/70 px-3 text-xs font-bold text-emerald-100 transition hover:bg-emerald-700 disabled:opacity-50"
                  >
                    {savingName ? "Saving…" : "Save Name"}
                  </button>
                )}
                <button
                  type="submit"
                  disabled={submitting}
                  className="min-h-[44px] rounded-lg bg-gradient-to-b from-amber-300 to-amber-500 px-4 text-xs font-black text-emerald-950 shadow-sm transition hover:brightness-110 active:scale-95 disabled:opacity-50"
                >
                  {submitting ? "Posting…" : "Post Score"}
                </button>
              </div>
              <div className="flex items-center justify-between text-[11px] text-emerald-200/80">
                <span>
                  Current Bankroll:{" "}
                  <strong className="text-amber-300">{formatMoney(balanceCents)}</strong>
                </span>
                <span>
                  Best Spin:{" "}
                  <strong className="text-amber-300">{formatMoney(biggestWinCents)}</strong>
                </span>
              </div>
            </form>
          )}
          {feedback && (
            <p className="mt-2 text-xs font-medium text-amber-300" role="status">
              {feedback}
            </p>
          )}
        </div>

        {/* Scope & Metric Tabs */}
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex rounded-xl border border-amber-500/30 bg-black/35 p-1">
            <button
              type="button"
              onClick={() => setScope("GLOBAL")}
              className={`min-h-[38px] rounded-lg px-3 text-xs font-bold transition ${
                scope === "GLOBAL"
                  ? "bg-amber-400 text-emerald-950"
                  : "text-emerald-200 hover:text-amber-200"
              }`}
            >
              Global
            </button>
            <button
              type="button"
              onClick={() => setScope("LOCAL")}
              className={`min-h-[38px] rounded-lg px-3 text-xs font-bold transition ${
                scope === "LOCAL"
                  ? "bg-amber-400 text-emerald-950"
                  : "text-emerald-200 hover:text-amber-200"
              }`}
            >
              Local Device
            </button>
          </div>
          <div className="flex rounded-xl border border-emerald-500/30 bg-black/35 p-1">
            <button
              type="button"
              onClick={() => setMetric("BALANCE")}
              className={`min-h-[38px] rounded-lg px-3 text-xs font-bold transition ${
                metric === "BALANCE"
                  ? "bg-emerald-500 text-emerald-950"
                  : "text-emerald-200 hover:text-amber-200"
              }`}
            >
              Top Bankrolls
            </button>
            <button
              type="button"
              onClick={() => setMetric("WIN")}
              className={`min-h-[38px] rounded-lg px-3 text-xs font-bold transition ${
                metric === "WIN"
                  ? "bg-emerald-500 text-emerald-950"
                  : "text-emerald-200 hover:text-amber-200"
              }`}
            >
              Top Spin Wins
            </button>
          </div>
        </div>

        {/* Rankings Table */}
        <div className="overflow-hidden rounded-xl border border-amber-500/25 bg-black/35">
          {scope === "GLOBAL" ? (
            loading ? (
              <div className="p-6 text-center text-xs text-emerald-200/70">
                Loading global rankings…
              </div>
            ) : !dbConfigured ? (
              <div className="p-6 text-center text-xs text-emerald-200/75">
                Global database leaderboard activates when DATABASE_URL is configured. Switch to{" "}
                <button
                  type="button"
                  onClick={() => setScope("LOCAL")}
                  className="font-bold text-amber-300 underline"
                >
                  Local Device
                </button>{" "}
                to view saved scores.
              </div>
            ) : globalRows.length === 0 ? (
              <div className="p-6 text-center text-xs text-emerald-200/75">
                No global scores yet. Spin and post the first high score!
              </div>
            ) : (
              <table className="w-full text-left text-xs">
                <thead className="border-b border-amber-500/20 bg-emerald-950/80 text-[10px] tracking-wider text-amber-300/80 uppercase">
                  <tr>
                    <th className="px-3 py-2">#</th>
                    <th className="px-3 py-2">Player</th>
                    <th className="px-3 py-2 text-right">
                      {metric === "BALANCE" ? "Bankroll" : "Best Win"}
                    </th>
                    <th className="px-3 py-2 text-right">Spins</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-emerald-800/40">
                  {globalRows.map((row, i) => (
                    <tr key={row.playerKey} className="hover:bg-emerald-900/25">
                      <td className="px-3 py-2 font-mono font-bold text-amber-300">
                        {i + 1}
                      </td>
                      <td className="px-3 py-2 font-semibold text-amber-50">
                        {row.displayName}
                        {row.isSignedInUser && (
                          <span className="ml-1.5 rounded bg-emerald-500/20 px-1 py-0.5 text-[9px] font-bold text-emerald-300">
                            VIP
                          </span>
                        )}
                      </td>
                      <td className="px-3 py-2 text-right font-mono font-bold text-amber-300">
                        {formatMoney(
                          metric === "BALANCE" ? row.bestBalanceCents : row.biggestWinCents,
                        )}
                      </td>
                      <td className="px-3 py-2 text-right font-mono text-emerald-200/80">
                        {row.totalSpins}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )
          ) : sortedLocal.length === 0 ? (
            <div className="p-6 text-center text-xs text-emerald-200/75">
              No local scores saved on this device yet.
            </div>
          ) : (
            <table className="w-full text-left text-xs">
              <thead className="border-b border-amber-500/20 bg-emerald-950/80 text-[10px] tracking-wider text-amber-300/80 uppercase">
                <tr>
                  <th className="px-3 py-2">#</th>
                  <th className="px-3 py-2">Initials</th>
                  <th className="px-3 py-2 text-right">
                    {metric === "BALANCE" ? "Bankroll" : "Best Win"}
                  </th>
                  <th className="px-3 py-2 text-right">Spins</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-emerald-800/40">
                {sortedLocal.map((row, i) => (
                  <tr key={row.id} className="hover:bg-emerald-900/25">
                    <td className="px-3 py-2 font-mono font-bold text-amber-300">{i + 1}</td>
                    <td className="px-3 py-2 font-semibold text-amber-50">{row.initials}</td>
                    <td className="px-3 py-2 text-right font-mono font-bold text-amber-300">
                      {formatMoney(
                        metric === "BALANCE" ? row.balanceCents : row.biggestWinCents,
                      )}
                    </td>
                    <td className="px-3 py-2 text-right font-mono text-emerald-200/80">
                      {row.totalSpins}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
