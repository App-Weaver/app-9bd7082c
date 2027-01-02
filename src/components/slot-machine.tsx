"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { Settings } from "lucide-react";
import { slotAudio } from "@/lib/slot-audio";
import {
  BET_MULTIPLIERS,
  buildForcedSpin,
  calculateHoldAndSpinPayout,
  createInitialProgressives,
  createInitialStats,
  DEFAULT_RTP_SETTINGS,
  DENOMINATIONS,
  formatAmount,
  formatMoney,
  generateDynamicSpacePrizeReels,
  generateTopMatrix,
  getHoldSpinThreshold,
  getMiniCents,
  getMinorCents,
  getTotalBetCents,
  GRAND_CONTRIBUTION_RATE,
  GRAND_SEED_CENTS,
  MAJOR_CONTRIBUTION_RATE,
  MAJOR_SEED_CENTS,
  PAYLINE_COLORS,
  performSpin,
  runHoldAndSpinStep,
  simulateSpinsHeadless,
  STARTING_BALANCE_CENTS,
  type BetMultiplier,
  type DenomCents,
  type LineWin,
  type ProgressiveState,
  type ReelCell,
  type RtpSettings,
  type SpacePrizeReel,
  type SpinOutcome,
  type SpinStats,
  type SymbolId,
  type TopPrizeCell,
} from "@/lib/slot-engine";
import {
  createInitialVipMeta,
  getClosestMilestone,
  loadAutoSaveState,
  loadRtpSettings,
  loadVipMeta,
  saveAutoSaveState,
  saveRtpSettings,
  saveVipMeta,
  type SavedGameSnapshot,
  type VipMetaProgress,
} from "@/lib/slot-storage";
import { DebugDrawer } from "./debug-drawer";
import { LeaderboardModal } from "./leaderboard-modal";
import { PaytableModal } from "./paytable-modal";
import { RtpSettingsModal } from "./rtp-settings-modal";
import { SaveSlotsModal } from "./save-slots-modal";
import { GoldBallBadge, GoldBallPrizeIcon, SlotSymbolArt } from "./slot-symbols";

type GamePhase = "IDLE" | "SPINNING" | "HOLD_AND_SPIN" | "HOLD_SPINNING";
type ReelMotion = "idle" | "windup" | "scrolling" | "settling";

// 6-symbol visual strips per reel (doubled to 12 during scroll for seamless -50% -> 0% downward loop)
const SCROLL_STRIP_PER_COL: SymbolId[][] = [
  ["RED7", "GOLD_COIN", "GOLD_COIN", "GOLD_COIN", "BAR3", "WATERMELON"],
  ["BLUE7BAR", "ORANGE", "BAR2", "WILD", "LEMON", "RED7"],
  ["BAR1", "GOLD_COIN", "GOLD_COIN", "GOLD_COIN", "WILD", "PLUM"],
  ["LEMON", "BLUE7BAR", "BAR2", "ORANGE", "WILD", "RED7"],
  ["WATERMELON", "GOLD_COIN", "GOLD_COIN", "GOLD_COIN", "BAR3", "PLUM"],
];

// Raised 3D gold ridge gradients (rounded-peak inverted-V cross-section: bright center peak sloping down both sides)
const GOLD_RIDGE_H =
  "linear-gradient(180deg, #713f12 0%, #b45309 18%, #eab308 36%, #fef9c3 50%, #eab308 64%, #b45309 82%, #713f12 100%)";
const GOLD_RIDGE_V =
  "linear-gradient(90deg, #713f12 0%, #b45309 18%, #eab308 36%, #fef9c3 50%, #eab308 64%, #b45309 82%, #713f12 100%)";
const GOLD_RIDGE_JOINT =
  "radial-gradient(circle at 50% 50%, #fef9c3 0%, #eab308 42%, #b45309 75%, #713f12 100%)";

interface HoldAndSpinState {
  locked: boolean[][];
  respinsLeft: number;
  lockedCount: number;
  fromFreeGames: boolean;
  bannerText: string;
  prizeReels: SpacePrizeReel[][];
}

interface Particle {
  id: number;
  x: number;
  y: number;
  dx: number;
  dy: number;
  color: string;
}

interface ProfileInfo {
  signedIn: boolean;
  userId: string | null;
  displayName: string | null;
  email: string | null;
}

function createInitialGrid(): ReelCell[][] {
  return [
    [
      { symbol: "RED7", hasGoldBall: false },
      { symbol: "WILD", hasGoldBall: false },
      { symbol: "BAR3", hasGoldBall: false },
    ],
    [
      { symbol: "WATERMELON", hasGoldBall: false },
      { symbol: "GOLD_COIN", hasGoldBall: true },
      { symbol: "BAR2", hasGoldBall: false },
    ],
    [
      { symbol: "BLUE7BAR", hasGoldBall: false },
      { symbol: "WILD", hasGoldBall: false },
      { symbol: "GOLD_COIN", hasGoldBall: true },
    ],
    [
      { symbol: "ORANGE", hasGoldBall: false },
      { symbol: "RED7", hasGoldBall: false },
      { symbol: "BAR1", hasGoldBall: false },
    ],
    [
      { symbol: "PLUM", hasGoldBall: false },
      { symbol: "GOLD_COIN", hasGoldBall: true },
      { symbol: "LEMON", hasGoldBall: false },
    ],
  ];
}

export function SlotMachine() {
  // Core machine state
  const [balanceCents, setBalanceCents] = useState<number>(STARTING_BALANCE_CENTS);
  const [denomCents, setDenomCents] = useState<DenomCents>(1);
  const [betMult, setBetMult] = useState<BetMultiplier>(1);
  const [displayMode, setDisplayMode] = useState<"DOLLARS" | "CREDITS">("DOLLARS");
  const [progressives, setProgressives] = useState<ProgressiveState>(createInitialProgressives);

  // Grids
  const [topMatrix, setTopMatrix] = useState<TopPrizeCell[][]>(() => generateTopMatrix(1, 1));
  const [grid, setGrid] = useState<ReelCell[][]>(createInitialGrid);

  // Spin & Animation state
  const [phase, setPhase] = useState<GamePhase>("IDLE");
  const [reelSpinning, setReelSpinning] = useState<[boolean, boolean, boolean, boolean, boolean]>([
    false,
    false,
    false,
    false,
    false,
  ]);
  const [reelMotion, setReelMotion] = useState<
    [ReelMotion, ReelMotion, ReelMotion, ReelMotion, ReelMotion]
  >(["idle", "idle", "idle", "idle", "idle"]);
  const [anticipationReels, setAnticipationReels] = useState<
    [boolean, boolean, boolean, boolean, boolean]
  >([false, false, false, false, false]);
  const [lineWins, setLineWins] = useState<LineWin[]>([]);
  const [activeWinIndex, setActiveWinIndex] = useState<number>(0);
  const [lastWinCents, setLastWinCents] = useState<number>(0);
  const [statusBanner, setStatusBanner] = useState<string>(
    "TAP SPIN OR PRESS SPACE TO PLAY!",
  );
  const [shakeActive, setShakeActive] = useState(false);
  const [particles, setParticles] = useState<Particle[]>([]);

  // Bonus states
  const [freeGamesLeft, setFreeGamesLeft] = useState<number>(0);
  const [freeGamesTotalWinCents, setFreeGamesTotalWinCents] = useState<number>(0);
  const [holdSpin, setHoldSpin] = useState<HoldAndSpinState | null>(null);
  const [postBonusLocked, setPostBonusLocked] = useState<boolean[][] | null>(null);
  const [celebrationOverlay, setCelebrationOverlay] = useState<{
    title: string;
    subtitle: string;
    amountCents?: number;
    isMonetary?: boolean;
  } | null>(null);

  // Controls & Modals
  const [autoSpin, setAutoSpin] = useState(false);
  const [muted, setMuted] = useState(false);
  const [paytableOpen, setPaytableOpen] = useState(false);
  const [leaderboardOpen, setLeaderboardOpen] = useState(false);
  const [saveSlotsOpen, setSaveSlotsOpen] = useState(false);
  const [rtpSettingsOpen, setRtpSettingsOpen] = useState(false);
  const [rtpSettings, setRtpSettings] = useState<RtpSettings>(DEFAULT_RTP_SETTINGS);
  const [debugOpen, setDebugOpen] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  // Debug, RTP stats & Lockout
  const [stats, setStats] = useState<SpinStats>(createInitialStats);
  const [isDebugSession, setIsDebugSession] = useState(false);
  const [lastSimRtp, setLastSimRtp] = useState<number | null>(null);

  // Persistent VIP Meta Loop
  const [vipMeta, setVipMeta] = useState<VipMetaProgress>(createInitialVipMeta);

  // Signed-in Profile
  const [profile, setProfile] = useState<ProfileInfo>({
    signedIn: false,
    userId: null,
    displayName: null,
    email: null,
  });

  // Refs for timers & slam-stop
  const timersRef = useRef<ReturnType<typeof setTimeout>[]>([]);
  const pendingOutcomeRef = useRef<{
    outcome: SpinOutcome;
    matrix: TopPrizeCell[][];
    wasFreeGame: boolean;
    betCents: number;
    freeGamesRemainingAfterSpin: number;
  } | null>(null);
  const particleIdRef = useRef(1);
  const wakeLockRef = useRef<{ release: () => Promise<void> } | null>(null);

  const clearAllTimers = useCallback(() => {
    for (const t of timersRef.current) clearTimeout(t);
    timersRef.current = [];
  }, []);

  const schedule = useCallback((fn: () => void, ms: number) => {
    const id = setTimeout(fn, ms);
    timersRef.current.push(id);
    return id;
  }, []);

  const applySnapshot = useCallback(
    (snap: SavedGameSnapshot, bannerOverride?: string) => {
      clearAllTimers();
      pendingOutcomeRef.current = null;
      setAutoSpin(false);
      setReelSpinning([false, false, false, false, false]);
      setReelMotion(["idle", "idle", "idle", "idle", "idle"]);
      setAnticipationReels([false, false, false, false, false]);
      setCelebrationOverlay(null);
      setBalanceCents(snap.balanceCents);
      setDenomCents(snap.denomCents);
      setBetMult(snap.betMult);
      setDisplayMode(snap.displayMode === "CREDITS" ? "CREDITS" : "DOLLARS");
      setProgressives({
        grandCents: Math.max(GRAND_SEED_CENTS, snap.progressives.grandCents),
        majorCents: Math.max(MAJOR_SEED_CENTS, snap.progressives.majorCents),
      });
      setTopMatrix(snap.topMatrix);
      setGrid(snap.grid);
      setLineWins(Array.isArray(snap.lineWins) ? snap.lineWins : []);
      setActiveWinIndex(0);
      setLastWinCents(snap.lastWinCents ?? 0);
      setFreeGamesLeft(snap.freeGamesLeft ?? 0);
      setFreeGamesTotalWinCents(snap.freeGamesTotalWinCents ?? 0);
      setHoldSpin(
        snap.holdSpin
          ? {
              ...snap.holdSpin,
              prizeReels:
                snap.holdSpin.prizeReels && snap.holdSpin.prizeReels.length === 5
                  ? snap.holdSpin.prizeReels
                  : generateDynamicSpacePrizeReels(
                      snap.betMult,
                      snap.holdSpin.locked,
                      snap.topMatrix,
                      snap.denomCents,
                    ),
            }
          : null,
      );
      setPostBonusLocked(
        !snap.holdSpin && Array.isArray(snap.postBonusLocked) && snap.postBonusLocked.length === 5
          ? snap.postBonusLocked
          : null,
      );
      setPhase(snap.holdSpin ? "HOLD_AND_SPIN" : "IDLE");
      setStats(snap.stats);
      setIsDebugSession(Boolean(snap.isDebugSession));
      setMuted(Boolean(snap.muted));
      setStatusBanner(bannerOverride ?? snap.statusBanner ?? "WELCOME BACK!");
    },
    [clearAllTimers],
  );

  // Load persisted auto-save, VIP meta & auth profile on mount
  useEffect(() => {
    let active = true;
    void Promise.resolve().then(() => {
      if (!active) return;
      setVipMeta(loadVipMeta());
      setRtpSettings(loadRtpSettings());
      const saved = loadAutoSaveState();
      if (saved) {
        applySnapshot(saved);
      }
      setHydrated(true);
    });
    fetch("/api/profile", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: ProfileInfo | null) => {
        if (active && data) {
          setProfile(data);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
      clearAllTimers();
    };
  }, [applySnapshot, clearAllTimers]);

  // Sync mute state
  useEffect(() => {
    slotAudio.setMuted(muted);
  }, [muted]);

  // Cycle winning paylines visually
  useEffect(() => {
    if (lineWins.length <= 1 || phase !== "IDLE") return;
    const interval = setInterval(() => {
      setActiveWinIndex((prev) => (prev + 1) % lineWins.length);
    }, 1150);
    return () => clearInterval(interval);
  }, [lineWins.length, phase]);

  const totalBetCents = getTotalBetCents(denomCents, betMult);
  const holdThreshold = getHoldSpinThreshold(denomCents);
  const miniCents = getMiniCents(denomCents);
  const minorCents = getMinorCents(denomCents);
  const isFreeGamesActive = freeGamesLeft > 0;
  const isBust =
    phase === "IDLE" &&
    !isFreeGamesActive &&
    !holdSpin &&
    balanceCents < totalBetCents;

  const triggerShake = useCallback(() => {
    setShakeActive(true);
    schedule(() => setShakeActive(false), 360);
  }, [schedule]);

  const spawnParticles = useCallback(
    (count = 16, originX = 50, originY = 55) => {
      const palette = ["#FDE047", "#F59E0B", "#34D399", "#FEF08A", "#FBBF24"];
      const batch: Particle[] = Array.from({ length: count }, () => {
        const angle = Math.random() * Math.PI * 2;
        const dist = 30 + Math.random() * 65;
        return {
          id: particleIdRef.current++,
          x: originX + (Math.random() * 14 - 7),
          y: originY + (Math.random() * 14 - 7),
          dx: Math.cos(angle) * dist,
          dy: Math.sin(angle) * dist - 20,
          color: palette[Math.floor(Math.random() * palette.length)],
        };
      });
      setParticles((prev) => [...prev.slice(-24), ...batch]);
      schedule(() => {
        const ids = new Set(batch.map((p) => p.id));
        setParticles((prev) => prev.filter((p) => !ids.has(p.id)));
      }, 750);
    },
    [schedule],
  );

  const updateVipMeta = useCallback((updater: (prev: VipMetaProgress) => VipMetaProgress) => {
    setVipMeta((prev) => {
      const next = updater(prev);
      saveVipMeta(next);
      return next;
    });
  }, []);

  // Finalize a spin outcome after all 5 reels have landed (or on slam-stop)
  const finalizeSpinOutcome = useCallback(
    (
      outcome: SpinOutcome,
      matrix: TopPrizeCell[][],
      wasFreeGame: boolean,
      betCents: number,
      freeGamesRemainingAfterSpin: number,
    ) => {
      pendingOutcomeRef.current = null;
      setReelSpinning([false, false, false, false, false]);
      setReelMotion(["idle", "idle", "idle", "idle", "idle"]);
      setAnticipationReels([false, false, false, false, false]);
      setGrid(outcome.grid);
      setLineWins(outcome.lineWins);
      setActiveWinIndex(0);

      const lineWinCents = outcome.totalLineWinCents;
      const nextFreeGamesTotal = wasFreeGame
        ? Math.round((freeGamesTotalWinCents + lineWinCents) * 100) / 100
        : freeGamesTotalWinCents;

      if (wasFreeGame) {
        // Accumulate continuously in the Win meter; defer balance transfer until Free Games conclude
        setFreeGamesTotalWinCents(nextFreeGamesTotal);
        setLastWinCents(nextFreeGamesTotal);
      } else if (lineWinCents > 0) {
        setBalanceCents((prev) => {
          const next = Math.round((prev + lineWinCents) * 100) / 100;
          updateVipMeta((m) => ({
            ...m,
            highestBalanceCents: Math.max(m.highestBalanceCents, next),
            biggestSingleWinCents: Math.max(m.biggestSingleWinCents, lineWinCents),
          }));
          return next;
        });
        setLastWinCents(lineWinCents);
      }

      if (lineWinCents > 0) {
        const ratio = lineWinCents / betCents;
        if (ratio >= 10) {
          slotAudio.playWin("big");
          triggerShake();
          spawnParticles(22);
        } else if (ratio >= 2) {
          slotAudio.playWin("medium");
          spawnParticles(12);
        } else {
          slotAudio.playWin("small");
        }
      }

      // Update live stats
      setStats((prev) => {
        const nextTotalWon = prev.totalWonCents + lineWinCents;
        return {
          ...prev,
          totalWonCents: nextTotalWon,
          baseWonCents: wasFreeGame ? prev.baseWonCents : prev.baseWonCents + lineWinCents,
          freeGamesWonCents: wasFreeGame
            ? prev.freeGamesWonCents + lineWinCents
            : prev.freeGamesWonCents,
          baseWinningSpins:
            !wasFreeGame && lineWinCents > 0
              ? prev.baseWinningSpins + 1
              : prev.baseWinningSpins,
          biggestWinCents: Math.max(prev.biggestWinCents, lineWinCents),
        };
      });

      // Handle Free Games trigger or retrigger
      if (outcome.freeGamesAwarded > 0) {
        slotAudio.playBonusTrigger("free-games");
        triggerShake();
        spawnParticles(24);
        setFreeGamesLeft((prev) => prev + outcome.freeGamesAwarded);
        if (!wasFreeGame) {
          setFreeGamesTotalWinCents(0);
          setStats((prev) => ({ ...prev, freeGamesTriggers: prev.freeGamesTriggers + 1 }));
          updateVipMeta((m) => ({ ...m, freeGamesCount: m.freeGamesCount + 1 }));
        }
        setCelebrationOverlay({
          title: wasFreeGame ? "FREE GAMES RETRIGGER!" : "WILD FREE GAMES!",
          subtitle: `+${outcome.freeGamesAwarded} FREE SPINS • WILDS TRIGGER TOP MATRIX SPHERES!`,
        });
        schedule(() => setCelebrationOverlay(null), 1900);
      }

      // Handle Hold & Spin (Top Prize Matrix) trigger
      if (outcome.triggersHoldAndSpin) {
        const locked = outcome.grid.map((col) => col.map((cell) => cell.hasGoldBall));
        let lockedCount = 0;
        for (let c = 0; c < 5; c++) {
          for (let r = 0; r < 3; r++) {
            if (locked[c][r]) lockedCount++;
          }
        }
        // Build fresh dynamically generated per-space prize reels for this new bonus game
        const dynamicReels = generateDynamicSpacePrizeReels(betMult, locked, matrix, denomCents);
        slotAudio.playBonusTrigger("hold-spin");
        triggerShake();
        spawnParticles(28);
        setStats((prev) => ({ ...prev, holdAndSpinTriggers: prev.holdAndSpinTriggers + 1 }));
        updateVipMeta((m) => ({ ...m, holdAndSpinCount: m.holdAndSpinCount + 1 }));
        setTopMatrix(matrix);
        setPostBonusLocked(null);
        setHoldSpin({
          locked,
          respinsLeft: 3,
          lockedCount,
          fromFreeGames: wasFreeGame,
          bannerText: `${lockedCount} SPHERES LOCKED! 3 RESPINS — TAP RESPIN!`,
          prizeReels: dynamicReels,
        });
        setPhase("HOLD_AND_SPIN");
        setStatusBanner("TOP PRIZE MATRIX BONUS TRIGGERED!");
        setCelebrationOverlay({
          title: "TOP PRIZE MATRIX BONUS!",
          subtitle: `${lockedCount} PRIZES LOCKED • DYNAMIC REELS ACTIVE!`,
        });
        schedule(() => setCelebrationOverlay(null), 1900);
        return;
      }

      // If this was the final Free Game (no retriggers & no Hold & Spin), transfer total accumulated Free Games win to balance
      const remainingFreeGamesTotal = freeGamesRemainingAfterSpin + outcome.freeGamesAwarded;
      if (wasFreeGame && remainingFreeGamesTotal === 0) {
        if (nextFreeGamesTotal > 0) {
          setBalanceCents((prev) => {
            const next = Math.round((prev + nextFreeGamesTotal) * 100) / 100;
            updateVipMeta((m) => ({
              ...m,
              highestBalanceCents: Math.max(m.highestBalanceCents, next),
              biggestSingleWinCents: Math.max(m.biggestSingleWinCents, nextFreeGamesTotal),
            }));
            return next;
          });
          slotAudio.playWin("big");
          spawnParticles(28);
        }
        setCelebrationOverlay({
          title: "FREE GAMES COMPLETE!",
          subtitle: `Total Free Games Win: ${formatMoney(nextFreeGamesTotal)}`,
          amountCents: nextFreeGamesTotal,
          isMonetary: true,
        });
        setStatusBanner(`Total Free Games Win: ${formatMoney(nextFreeGamesTotal)}`);
        schedule(() => setCelebrationOverlay(null), 3000);
        setPhase("IDLE");
        return;
      }

      // Status text
      if (outcome.freeGamesAwarded > 0) {
        setStatusBanner(
          wasFreeGame
            ? `RETRIGGER! +${outcome.freeGamesAwarded} FREE SPINS!`
            : `${outcome.wildCount} WILDS! ${outcome.freeGamesAwarded} FREE GAMES AWARDED!`,
        );
      } else if (lineWinCents > 0) {
        setStatusBanner(
          `${outcome.lineWins.length} WINNING ${outcome.lineWins.length === 1 ? "LINE" : "LINES"} • WON ${formatAmount(lineWinCents, denomCents, displayMode)}!`,
        );
      } else if (wasFreeGame) {
        setStatusBanner("FREE GAMES ACTIVE — WILDS TRIGGER TOP MATRIX SPHERES!");
      } else {
        setStatusBanner("SPIN AGAIN TO MAKE THAT MOOLAH!");
      }

      setPhase("IDLE");
    },
    [
      betMult,
      denomCents,
      displayMode,
      freeGamesTotalWinCents,
      schedule,
      spawnParticles,
      triggerShake,
      updateVipMeta,
    ],
  );

  // Start a normal, Free Game, or Forced spin
  const startSpin = useCallback(
    (
      forceType?: "WILDS_3" | "WILDS_4" | "WILDS_5" | "BALLS_5" | "BALLS_6" | "BLACKOUT_15",
    ) => {
      if (phase === "SPINNING") {
        // Tap-to-skip / slam-stop!
        if (pendingOutcomeRef.current) {
          clearAllTimers();
          const { outcome, matrix, wasFreeGame, betCents, freeGamesRemainingAfterSpin } =
            pendingOutcomeRef.current;
          slotAudio.playReelStop(4);
          finalizeSpinOutcome(outcome, matrix, wasFreeGame, betCents, freeGamesRemainingAfterSpin);
        }
        return;
      }

      if (phase !== "IDLE" || holdSpin) return;

      const isFG = freeGamesLeft > 0;
      const freeGamesRemainingAfterSpin = isFG ? Math.max(0, freeGamesLeft - 1) : 0;
      const betCents = getTotalBetCents(denomCents, betMult);

      if (!isFG && !forceType && balanceCents < betCents) {
        setAutoSpin(false);
        setStatusBanner("INSUFFICIENT BALANCE — LOWER BET OR RELOAD $1,000");
        return;
      }

      // Deduct wager & grow progressives on base spin
      if (isFG) {
        setFreeGamesLeft(freeGamesRemainingAfterSpin);
      } else {
        if (!forceType) {
          setBalanceCents((prev) => Math.round((prev - betCents) * 100) / 100);
        } else if (balanceCents >= betCents) {
          setBalanceCents((prev) => Math.round((prev - betCents) * 100) / 100);
        }
        setProgressives((prev) => ({
          grandCents: prev.grandCents + betCents * GRAND_CONTRIBUTION_RATE,
          majorCents: prev.majorCents + betCents * MAJOR_CONTRIBUTION_RATE,
        }));
        setStats((prev) => ({
          ...prev,
          totalSpins: prev.totalSpins + 1,
          totalWageredCents: prev.totalWageredCents + betCents,
        }));
        updateVipMeta((m) => ({ ...m, lifetimeSpins: m.lifetimeSpins + 1 }));
      }

      // Reset any post-bonus Top Matrix display & populate fresh 5x3 Top Prize Matrix for this spin
      setPostBonusLocked(null);
      const freshMatrix = generateTopMatrix(betMult, denomCents);
      setTopMatrix(freshMatrix);
      setLineWins([]);
      // During Free Games, keep the accumulated Free Games win visible in the main Win meter
      setLastWinCents(isFG ? freeGamesTotalWinCents : 0);
      setCelebrationOverlay(null);

      const outcome = forceType
        ? buildForcedSpin(forceType, denomCents, betMult, isFG)
        : performSpin(denomCents, betMult, isFG, rtpSettings);

      pendingOutcomeRef.current = {
        outcome,
        matrix: freshMatrix,
        wasFreeGame: isFG,
        betCents,
        freeGamesRemainingAfterSpin,
      };

      setPhase("SPINNING");
      setReelSpinning([true, true, true, true, true]);
      setReelMotion(["windup", "windup", "windup", "windup", "windup"]);
      setAnticipationReels([false, false, false, false, false]);
      setStatusBanner(isFG ? "FREE SPINNING..." : "GOOD LUCK!");
      slotAudio.playSpinStart();

      // ~60ms upward anticipation wind-up -> accelerate into fast downward strip scroll
      schedule(() => {
        setReelMotion((prev) =>
          prev.map((m) => (m === "windup" ? "scrolling" : m)) as [
            ReelMotion,
            ReelMotion,
            ReelMotion,
            ReelMotion,
            ReelMotion,
          ],
        );
      }, 60);

      // Sequential Reel 1 -> Reel 5 stops; Wild-only anticipation teaser (+520ms) when 2+ Wilds landed on earlier reels
      const stopTimes = [360, 520, 680, 840, 1000];
      for (let col = 1; col < 5; col++) {
        if (outcome.anticipationReels[col]) {
          for (let k = col; k < 5; k++) {
            stopTimes[k] += 520;
          }
        }
      }

      let runningBalls = 0;
      let runningWilds = 0;

      for (let col = 0; col < 5; col++) {
        schedule(() => {
          setReelSpinning((prev) => {
            const next = [...prev] as [boolean, boolean, boolean, boolean, boolean];
            next[col] = false;
            return next;
          });
          setReelMotion((prev) => {
            const next = [...prev] as [
              ReelMotion,
              ReelMotion,
              ReelMotion,
              ReelMotion,
              ReelMotion,
            ];
            next[col] = "settling";
            return next;
          });
          schedule(() => {
            setReelMotion((prev) => {
              if (prev[col] !== "settling") return prev;
              const next = [...prev] as [
                ReelMotion,
                ReelMotion,
                ReelMotion,
                ReelMotion,
                ReelMotion,
              ];
              next[col] = "idle";
              return next;
            });
          }, 220);

          setGrid((prev) => {
            const next = prev.map((c) => [...c]);
            next[col] = outcome.grid[col];
            return next;
          });
          slotAudio.playReelStop(col);

          // Per-reel audio cues for Gold Balls & Wilds
          let colBalls = 0;
          let colWilds = 0;
          for (let r = 0; r < 3; r++) {
            if (outcome.grid[col][r].hasGoldBall) colBalls++;
            if (outcome.grid[col][r].symbol === "WILD") colWilds++;
          }
          if (colBalls > 0) {
            runningBalls += colBalls;
            slotAudio.playGoldBallLand(runningBalls);
          }
          if (colWilds > 0) {
            runningWilds += colWilds;
            slotAudio.playWildLand(runningWilds);
          }

          // Wild-only anticipation highlight on the next unstopped reel when 2+ Wilds have landed
          if (col < 4 && outcome.anticipationReels[col + 1]) {
            const nextAnticipation: [boolean, boolean, boolean, boolean, boolean] = [
              false,
              false,
              false,
              false,
              false,
            ];
            nextAnticipation[col + 1] = true;
            setAnticipationReels(nextAnticipation);
            slotAudio.playAnticipation();
          } else {
            setAnticipationReels([false, false, false, false, false]);
          }

          if (col === 4) {
            schedule(() => {
              finalizeSpinOutcome(
                outcome,
                freshMatrix,
                isFG,
                betCents,
                freeGamesRemainingAfterSpin,
              );
            }, 160);
          }
        }, stopTimes[col]);
      }
    },
    [
      balanceCents,
      betMult,
      clearAllTimers,
      denomCents,
      finalizeSpinOutcome,
      freeGamesLeft,
      freeGamesTotalWinCents,
      holdSpin,
      phase,
      rtpSettings,
      schedule,
      updateVipMeta,
    ],
  );

  // Execute one Hold & Spin respin
  const executeHoldRespin = useCallback(() => {
    if (!holdSpin || phase !== "HOLD_AND_SPIN") return;

    // Immediate finish if already 15 locked (e.g. forced blackout)
    if (holdSpin.lockedCount >= 15) {
      const payout = calculateHoldAndSpinPayout(
        holdSpin.locked,
        topMatrix,
        denomCents,
        progressives,
      );
      setProgressives(payout.nextProgressives);
      const nextFreeGamesTotal = holdSpin.fromFreeGames
        ? Math.round((freeGamesTotalWinCents + payout.totalCents) * 100) / 100
        : freeGamesTotalWinCents;

      if (holdSpin.fromFreeGames) {
        setFreeGamesTotalWinCents(nextFreeGamesTotal);
        setLastWinCents(nextFreeGamesTotal);
        if (freeGamesLeft === 0 && nextFreeGamesTotal > 0) {
          setBalanceCents((prev) => Math.round((prev + nextFreeGamesTotal) * 100) / 100);
        }
      } else {
        setBalanceCents((prev) => Math.round((prev + payout.totalCents) * 100) / 100);
        setLastWinCents(payout.totalCents);
      }

      setStats((prev) => ({
        ...prev,
        totalWonCents: prev.totalWonCents + payout.totalCents,
        holdAndSpinWonCents: prev.holdAndSpinWonCents + payout.totalCents,
        biggestWinCents: Math.max(prev.biggestWinCents, payout.totalCents),
      }));
      updateVipMeta((m) => ({
        ...m,
        highestBalanceCents: Math.max(
          m.highestBalanceCents,
          balanceCents + (holdSpin.fromFreeGames ? nextFreeGamesTotal : payout.totalCents),
        ),
        biggestSingleWinCents: Math.max(m.biggestSingleWinCents, payout.totalCents),
        jackpotsWon: {
          ...m.jackpotsWon,
          grand: m.jackpotsWon.grand + (payout.wonGrand ? 1 : 0),
          major: m.jackpotsWon.major + (payout.wonMajor ? 1 : 0),
        },
      }));
      slotAudio.playWin("jackpot");
      triggerShake();
      spawnParticles(36);
      setCelebrationOverlay({
        title: "GRAND JACKPOT BLACKOUT!",
        subtitle: "ALL 15 SPOTS LOCKED!",
        amountCents: payout.totalCents,
        isMonetary: true,
      });
      setStatusBanner(`GRAND BLACKOUT WON ${formatMoney(payout.totalCents)}!`);
      setPostBonusLocked(holdSpin.locked);
      setHoldSpin(null);
      setPhase("IDLE");
      if (holdSpin.fromFreeGames && freeGamesLeft === 0) {
        schedule(() => {
          setCelebrationOverlay({
            title: "FREE GAMES COMPLETE!",
            subtitle: `Total Free Games Win: ${formatMoney(nextFreeGamesTotal)}`,
            amountCents: nextFreeGamesTotal,
            isMonetary: true,
          });
          setStatusBanner(`Total Free Games Win: ${formatMoney(nextFreeGamesTotal)}`);
          schedule(() => setCelebrationOverlay(null), 3000);
        }, 2600);
      } else {
        schedule(() => setCelebrationOverlay(null), 3200);
      }
      return;
    }

    setPhase("HOLD_SPINNING");
    slotAudio.playSpinStart();

    schedule(() => {
      const step = runHoldAndSpinStep(
        holdSpin.locked,
        topMatrix,
        holdSpin.prizeReels,
        betMult,
        denomCents,
        rtpSettings,
      );
      const activeMatrix = step.nextTopMatrix ?? topMatrix;
      if (step.nextTopMatrix) {
        setTopMatrix(step.nextTopMatrix);
      }
      const gotNew = step.newBalls.length > 0;
      const nextRespins = gotNew ? 3 : holdSpin.respinsLeft - 1;

      if (gotNew) {
        slotAudio.playBallLock(step.totalLocked);
        spawnParticles(14);
        if (step.totalLocked >= 12) triggerShake();
      } else {
        slotAudio.playReelStop(2);
      }

      if (step.totalLocked >= 15 || nextRespins <= 0) {
        // Hold & Spin finished — award sum of locked Top Matrix prizes + GRAND if 15/15
        const payout = calculateHoldAndSpinPayout(
          step.nextLocked,
          activeMatrix,
          denomCents,
          progressives,
        );
        setProgressives(payout.nextProgressives);
        const nextFreeGamesTotal = holdSpin.fromFreeGames
          ? Math.round((freeGamesTotalWinCents + payout.totalCents) * 100) / 100
          : freeGamesTotalWinCents;

        if (holdSpin.fromFreeGames) {
          setFreeGamesTotalWinCents(nextFreeGamesTotal);
          setLastWinCents(nextFreeGamesTotal);
          if (freeGamesLeft === 0 && nextFreeGamesTotal > 0) {
            setBalanceCents((prev) => Math.round((prev + nextFreeGamesTotal) * 100) / 100);
          }
        } else {
          setBalanceCents((prev) => Math.round((prev + payout.totalCents) * 100) / 100);
          setLastWinCents(payout.totalCents);
        }

        setStats((prev) => ({
          ...prev,
          totalWonCents: prev.totalWonCents + payout.totalCents,
          holdAndSpinWonCents: prev.holdAndSpinWonCents + payout.totalCents,
          biggestWinCents: Math.max(prev.biggestWinCents, payout.totalCents),
        }));
        updateVipMeta((m) => ({
          ...m,
          highestBalanceCents: Math.max(
            m.highestBalanceCents,
            balanceCents + (holdSpin.fromFreeGames ? nextFreeGamesTotal : payout.totalCents),
          ),
          biggestSingleWinCents: Math.max(m.biggestSingleWinCents, payout.totalCents),
          jackpotsWon: {
            ...m.jackpotsWon,
            grand: m.jackpotsWon.grand + (payout.wonGrand ? 1 : 0),
            major: m.jackpotsWon.major + (payout.wonMajor ? 1 : 0),
          },
        }));

        if (payout.wonGrand || payout.wonMajor) {
          slotAudio.playWin("jackpot");
          triggerShake();
          spawnParticles(36);
        } else {
          slotAudio.playWin("big");
          spawnParticles(22);
        }

        // Always display Top Matrix winnings in monetary dollar format with comma separators
        setCelebrationOverlay({
          title: payout.wonGrand
            ? "GRAND PROGRESSIVE WON!"
            : payout.wonMajor
              ? "MAJOR PROGRESSIVE WON!"
              : "HOLD & SPIN COMPLETE!",
          subtitle: `${payout.lockedCount} / 15 PRIZES COLLECTED`,
          amountCents: payout.totalCents,
          isMonetary: true,
        });
        setStatusBanner(`HOLD & SPIN WON ${formatMoney(payout.totalCents)}!`);
        setPostBonusLocked(step.nextLocked);
        setHoldSpin(null);
        setPhase("IDLE");
        if (holdSpin.fromFreeGames && freeGamesLeft === 0) {
          schedule(() => {
            setCelebrationOverlay({
              title: "FREE GAMES COMPLETE!",
              subtitle: `Total Free Games Win: ${formatMoney(nextFreeGamesTotal)}`,
              amountCents: nextFreeGamesTotal,
              isMonetary: true,
            });
            setStatusBanner(`Total Free Games Win: ${formatMoney(nextFreeGamesTotal)}`);
            schedule(() => setCelebrationOverlay(null), 3000);
          }, 2400);
        } else {
          schedule(() => setCelebrationOverlay(null), 2600);
        }
      } else {
        setHoldSpin({
          ...holdSpin,
          locked: step.nextLocked,
          lockedCount: step.totalLocked,
          respinsLeft: nextRespins,
          bannerText: gotNew
            ? `+${step.newBalls.length} ${step.newBalls.length === 1 ? "SPHERE" : "SPHERES"} LOCKED! RESPINS RESET TO 3!`
            : `${nextRespins} ${nextRespins === 1 ? "RESPIN" : "RESPINS"} LEFT — ${15 - step.totalLocked} TO GRAND!`,
        });
        setPhase("HOLD_AND_SPIN");
      }
    }, 460);
  }, [
    balanceCents,
    betMult,
    denomCents,
    freeGamesLeft,
    freeGamesTotalWinCents,
    holdSpin,
    phase,
    progressives,
    rtpSettings,
    schedule,
    spawnParticles,
    topMatrix,
    triggerShake,
    updateVipMeta,
  ]);

  // Auto-spin & automatic bonus flow
  useEffect(() => {
    if (celebrationOverlay) return;
    if (phase === "HOLD_AND_SPIN" && autoSpin) {
      const id = setTimeout(() => executeHoldRespin(), 700);
      return () => clearTimeout(id);
    }
    if (phase === "IDLE" && !holdSpin) {
      if (freeGamesLeft > 0) {
        const id = setTimeout(() => startSpin(), 950);
        return () => clearTimeout(id);
      }
      if (autoSpin) {
        const id = setTimeout(() => {
          if (balanceCents < totalBetCents) {
            setAutoSpin(false);
          } else {
            startSpin();
          }
        }, 850);
        return () => clearTimeout(id);
      }
    }
  }, [
    autoSpin,
    balanceCents,
    celebrationOverlay,
    executeHoldRespin,
    freeGamesLeft,
    holdSpin,
    phase,
    startSpin,
    totalBetCents,
  ]);

  // Keep screen awake (best-effort, silent) strictly while Auto-spin is active
  // (including Free Games and Hold & Spin rounds that Auto-spin plays through).
  // Releases immediately when Auto-spin stops or the page is hidden/unmounted.
  useEffect(() => {
    const releaseWakeLock = () => {
      const sentinel = wakeLockRef.current;
      wakeLockRef.current = null;
      if (sentinel) {
        sentinel.release().catch(() => {});
      }
    };

    if (!autoSpin) {
      releaseWakeLock();
      return;
    }

    let cancelled = false;

    const requestWakeLock = () => {
      if (cancelled || typeof document === "undefined" || document.visibilityState !== "visible") {
        return;
      }
      if (typeof navigator === "undefined" || !("wakeLock" in navigator)) return;
      const wl = (
        navigator as Navigator & {
          wakeLock?: { request: (type: "screen") => Promise<{ release: () => Promise<void> }> };
        }
      ).wakeLock;
      if (!wl) return;
      wl.request("screen")
        .then((sentinel) => {
          if (cancelled) {
            sentinel.release().catch(() => {});
          } else {
            wakeLockRef.current = sentinel;
          }
        })
        .catch(() => {
          // Silent best-effort: never prompt, block, or warn if unsupported/rejected
        });
    };

    requestWakeLock();

    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        requestWakeLock();
      } else {
        releaseWakeLock();
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () => {
      cancelled = true;
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      releaseWakeLock();
    };
  }, [autoSpin]);

  const getCurrentSnapshot = useCallback((): SavedGameSnapshot => {
    return {
      version: 1,
      savedAt: new Date().toISOString(),
      balanceCents,
      denomCents,
      betMult,
      displayMode,
      progressives,
      topMatrix,
      grid,
      lineWins,
      lastWinCents,
      statusBanner,
      freeGamesLeft,
      freeGamesTotalWinCents,
      holdSpin,
      postBonusLocked,
      stats,
      isDebugSession,
      muted,
    };
  }, [
    balanceCents,
    betMult,
    denomCents,
    displayMode,
    freeGamesLeft,
    freeGamesTotalWinCents,
    grid,
    holdSpin,
    isDebugSession,
    lastWinCents,
    lineWins,
    muted,
    postBonusLocked,
    progressives,
    stats,
    statusBanner,
    topMatrix,
  ]);

  // Continuous internal auto-save so returning to the app feels like you never left
  useEffect(() => {
    if (!hydrated) return;
    if (phase === "SPINNING" || phase === "HOLD_SPINNING") return;
    saveAutoSaveState(getCurrentSnapshot());
  }, [getCurrentSnapshot, hydrated, phase]);

  // Flush auto-save on tab hide / page exit (iOS Safari & desktop)
  useEffect(() => {
    if (!hydrated) return;
    const flush = () => {
      if (phase === "IDLE" || phase === "HOLD_AND_SPIN") {
        saveAutoSaveState(getCurrentSnapshot());
      }
    };
    const onVisChange = () => {
      if (document.visibilityState === "hidden") flush();
    };
    window.addEventListener("pagehide", flush);
    window.addEventListener("beforeunload", flush);
    document.addEventListener("visibilitychange", onVisChange);
    return () => {
      window.removeEventListener("pagehide", flush);
      window.removeEventListener("beforeunload", flush);
      document.removeEventListener("visibilitychange", onVisChange);
    };
  }, [getCurrentSnapshot, hydrated, phase]);

  // Spacebar shortcut to Spin / Slam-Stop / Respin
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code !== "Space") return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.isContentEditable)
      ) {
        return;
      }
      if (paytableOpen || leaderboardOpen || saveSlotsOpen || rtpSettingsOpen) return;
      e.preventDefault();
      if (celebrationOverlay) {
        setCelebrationOverlay(null);
        return;
      }
      if (phase === "HOLD_AND_SPIN") {
        executeHoldRespin();
      } else {
        startSpin();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [
    celebrationOverlay,
    executeHoldRespin,
    leaderboardOpen,
    paytableOpen,
    phase,
    rtpSettingsOpen,
    saveSlotsOpen,
    startSpin,
  ]);

  // Debug actions (each state-modifying tool sets isDebugSession = true)
  const handleSimulate1000 = useCallback(() => {
    if (phase !== "IDLE" || holdSpin) return;
    setIsDebugSession(true);
    const res = simulateSpinsHeadless(
      1000,
      denomCents,
      betMult,
      progressives,
      stats,
      rtpSettings,
    );
    setStats(res.stats);
    setProgressives(res.progressives);
    setBalanceCents((prev) => Math.max(0, Math.round((prev + res.netCents) * 100) / 100));
    setLastSimRtp(res.simRtpPercent);
    setStatusBanner(
      `SIMULATED 1,000 SPINS • RTP: ${res.simRtpPercent.toFixed(2)}% (NET ${res.netCents >= 0 ? "+" : ""}${formatMoney(res.netCents)})`,
    );
    slotAudio.playClick();
  }, [betMult, denomCents, holdSpin, phase, progressives, rtpSettings, stats]);

  const handleForce = useCallback(
    (type: "WILDS_3" | "WILDS_4" | "WILDS_5" | "BALLS_5" | "BALLS_6" | "BLACKOUT_15") => {
      if (phase !== "IDLE" || holdSpin) return;
      setIsDebugSession(true);
      startSpin(type);
    },
    [holdSpin, phase, startSpin],
  );

  const handleAddFunds = useCallback(() => {
    setIsDebugSession(true);
    setBalanceCents((prev) => prev + 100_000);
    setStatusBanner("DEBUG: +$1,000.00 ADDED (EXCLUDED FROM LEADERBOARD)");
    slotAudio.playClick();
  }, []);

  const handleStartCleanSession = useCallback(() => {
    clearAllTimers();
    pendingOutcomeRef.current = null;
    setAutoSpin(false);
    setHoldSpin(null);
    setPostBonusLocked(null);
    setFreeGamesLeft(0);
    setFreeGamesTotalWinCents(0);
    setPhase("IDLE");
    setReelSpinning([false, false, false, false, false]);
      setReelMotion(["idle", "idle", "idle", "idle", "idle"]);
    setAnticipationReels([false, false, false, false, false]);
    setLineWins([]);
    setLastWinCents(0);
    setCelebrationOverlay(null);
    setBalanceCents(STARTING_BALANCE_CENTS);
    setProgressives(createInitialProgressives());
    setStats(createInitialStats());
    setIsDebugSession(false);
    setLastSimRtp(null);
    setTopMatrix(generateTopMatrix(betMult, denomCents));
    setStatusBanner("CLEAN RANKED SESSION READY • $1,000.00 BANKROLL!");
    slotAudio.playClick();
  }, [betMult, clearAllTimers, denomCents]);

  // Quick 1-tap reload on bust (preserves ranked mode if not in debug!)
  const handleBustReload = useCallback(() => {
    setBalanceCents(STARTING_BALANCE_CENTS);
    setLastWinCents(0);
    setLineWins([]);
    setPostBonusLocked(null);
    setTopMatrix(generateTopMatrix(betMult, denomCents));
    setStatusBanner("RELOADED $1,000.00 — TAP SPIN TO PLAY!");
    slotAudio.playClick();
  }, [betMult, denomCents]);

  // Highlighted winning coordinates on current active payline
  const activeLineWin = lineWins[activeWinIndex] ?? null;
  const winningCoordSet = useMemo(() => {
    const s = new Set<string>();
    if (!activeLineWin) return s;
    for (const [c, r] of activeLineWin.positions) {
      s.add(`${c}-${r}`);
    }
    return s;
  }, [activeLineWin]);

  const closestMilestone = useMemo(() => getClosestMilestone(vipMeta), [vipMeta]);
  const milestonePct = Math.min(
    100,
    Math.round((closestMilestone.current / Math.max(1, closestMilestone.target)) * 100),
  );

  const controlsLocked = phase !== "IDLE" || isFreeGamesActive || Boolean(holdSpin);

  return (
    <div className="flex min-h-screen flex-col items-center bg-[radial-gradient(ellipse_at_top,_#065f46_0%,_#022c22_48%,_#01130e_100%)] px-2 pt-2 pb-6 text-amber-50 sm:px-4 sm:pt-3">
      {/* Main Gold & Emerald Casino Cabinet */}
      <div
        className={`relative w-full max-w-2xl overflow-hidden rounded-[24px] border-[3px] border-amber-400/85 bg-gradient-to-b from-[#064e3b] via-[#042f24] to-[#021912] shadow-[0_0_50px_rgba(245,158,11,0.22),inset_0_1px_0_rgba(254,240,138,0.5)] ${
          shakeActive ? "animate-cabinet-shake" : ""
        }`}
      >
        {/* Particle Burst Layer */}
        {particles.length > 0 && (
          <div className="pointer-events-none absolute inset-0 z-30 overflow-hidden">
            {particles.map((p) => (
              <span
                key={p.id}
                className="animate-particle-burst absolute h-2.5 w-2.5 rounded-full shadow-[0_0_8px_rgba(251,191,36,0.9)]"
                style={
                  {
                    left: `${p.x}%`,
                    top: `${p.y}%`,
                    backgroundColor: p.color,
                    "--dx": `${p.dx}px`,
                    "--dy": `${p.dy}px`,
                  } as React.CSSProperties
                }
              />
            ))}
          </div>
        )}

        {/* Tap-to-skip Celebration Overlay */}
        {celebrationOverlay && (
          <button
            type="button"
            onClick={() => setCelebrationOverlay(null)}
            className="animate-modal-in absolute inset-0 z-40 flex flex-col items-center justify-center bg-black/65 p-4 text-center backdrop-blur-[2px]"
          >
            <div className="rounded-2xl border-2 border-amber-300 bg-gradient-to-b from-emerald-900/95 via-emerald-950/95 to-black/95 px-6 py-5 shadow-[0_0_45px_rgba(251,191,36,0.55)]">
              <div className="text-xl font-black tracking-wider text-amber-300 drop-shadow sm:text-2xl">
                {celebrationOverlay.title}
              </div>
              <div className="mt-1 text-xs font-bold tracking-wide text-emerald-200 sm:text-sm">
                {celebrationOverlay.subtitle}
              </div>
              {celebrationOverlay.amountCents !== undefined && (
                <div className="mt-2 font-mono text-3xl font-black text-amber-200 drop-shadow-[0_2px_10px_rgba(251,191,36,0.8)] sm:text-4xl">
                  {celebrationOverlay.isMonetary
                    ? formatMoney(celebrationOverlay.amountCents)
                    : formatAmount(celebrationOverlay.amountCents, denomCents, displayMode)}
                </div>
              )}
              <div className="mt-2 text-[10px] tracking-widest text-amber-300/70 uppercase">
                Tap anywhere to continue
              </div>
            </div>
          </button>
        )}

        {/* Illuminated MAKE THAT MOOLAH Marquee */}
        <header className="relative border-b-2 border-amber-400/70 bg-gradient-to-b from-[#043927] via-[#064e3b] to-[#02241a] px-3 pt-2.5 pb-2">
          {/* Chaser Lights Top Row */}
          <div className="mb-1.5 flex justify-between px-1" aria-hidden="true">
            {Array.from({ length: 14 }).map((_, i) => (
              <span
                key={i}
                className={`h-1.5 w-1.5 rounded-full bg-amber-300 shadow-[0_0_6px_#FDE047] ${
                  i % 2 === 0 ? "animate-marquee-bulb" : "animate-marquee-bulb-alt"
                }`}
              />
            ))}
          </div>

          <div className="flex items-center justify-between gap-2">
            {/* Utility Left */}
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => {
                  slotAudio.playClick();
                  setPaytableOpen(true);
                }}
                className="flex h-9 items-center rounded-lg border border-amber-400/40 bg-black/35 px-2 text-[11px] font-bold text-amber-200 transition hover:bg-emerald-800/70 active:scale-95"
                title="Paytable & Rules"
              >
                Info
              </button>
              <button
                type="button"
                onClick={() => {
                  slotAudio.playClick();
                  setLeaderboardOpen(true);
                }}
                className="flex h-9 items-center rounded-lg border border-amber-400/40 bg-black/35 px-2 text-[11px] font-bold text-amber-200 transition hover:bg-emerald-800/70 active:scale-95"
                title="Leaderboard"
              >
                Ranks
              </button>
              <button
                type="button"
                onClick={() => {
                  slotAudio.playClick();
                  setSaveSlotsOpen(true);
                }}
                className="flex h-9 items-center rounded-lg border border-amber-400/40 bg-black/35 px-2 text-[11px] font-bold text-amber-200 transition hover:bg-emerald-800/70 active:scale-95"
                title="Save Slots"
              >
                Saves
              </button>
            </div>

            {/* Marquee Title */}
            <div className="text-center">
              <h1 className="bg-gradient-to-b from-amber-100 via-amber-300 to-amber-500 bg-clip-text text-lg font-black tracking-wider text-transparent drop-shadow-[0_2px_6px_rgba(251,191,36,0.45)] sm:text-2xl">
                MAKE THAT MOOLAH
              </h1>
            </div>

            {/* Utility Right */}
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  slotAudio.playClick();
                  setRtpSettingsOpen(true);
                }}
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-amber-400/40 bg-black/35 text-amber-200 transition hover:bg-emerald-800/70 active:scale-95"
                aria-label="RTP Settings"
                title="RTP Settings"
              >
                <Settings className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setMuted((m) => !m)}
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-amber-400/40 bg-black/35 text-sm text-amber-200 transition hover:bg-emerald-800/70 active:scale-95"
                aria-label={muted ? "Unmute sound effects" : "Mute sound effects"}
                title={muted ? "Unmute SFX" : "Mute SFX"}
              >
                {muted ? "🔇" : "🔊"}
              </button>
              <Link
                href="/auth"
                className="hidden h-9 items-center rounded-lg border border-emerald-400/40 bg-emerald-900/60 px-2.5 text-[11px] font-bold text-emerald-100 transition hover:bg-emerald-800 sm:inline-flex"
              >
                {profile.signedIn ? profile.displayName || "VIP" : "Sign in"}
              </Link>
            </div>
          </div>
        </header>

        {/* Debug Mode Lockout Banner */}
        {isDebugSession && (
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-red-400/50 bg-red-950/90 px-3 py-1.5 text-[11px]">
            <span className="font-black tracking-wide text-red-200">
              ⚠ DEBUG MODE — EXCLUDED FROM LEADERBOARD
            </span>
            <button
              type="button"
              onClick={handleStartCleanSession}
              className="rounded-md bg-amber-400 px-2.5 py-1 text-[10px] font-black text-emerald-950 transition hover:bg-amber-300"
            >
              Start Clean Ranked Session
            </button>
          </div>
        )}

        {/* Jackpot Progressive Meters (always monetary dollar format with commas) */}
        <div className="grid grid-cols-4 gap-1.5 border-b border-amber-500/35 bg-black/45 px-2.5 py-2 sm:gap-2 sm:px-3">
          <JackpotMeter
            label="GRAND"
            value={formatMoney(progressives.grandCents)}
            variant="grand"
          />
          <JackpotMeter
            label="MAJOR"
            value={formatMoney(progressives.majorCents)}
            variant="major"
          />
          <JackpotMeter
            label="MINOR"
            value={formatMoney(minorCents)}
            variant="minor"
          />
          <JackpotMeter
            label="MINI"
            value={formatMoney(miniCents)}
            variant="mini"
          />
        </div>

        {/* 5+ Gold Balls Banner & Active Bonus Status */}
        <div className="flex flex-wrap items-center justify-between gap-1.5 border-b border-amber-500/25 bg-gradient-to-r from-emerald-950 via-[#064e3b] to-emerald-950 px-3 py-1.5 text-[11px]">
          <button
            type="button"
            disabled={controlsLocked || denomCents >= 5}
            onClick={() => {
              slotAudio.playClick();
              setDenomCents(5);
            }}
            className={`flex items-center gap-1.5 font-extrabold tracking-wide transition ${
              denomCents >= 5
                ? "text-amber-300"
                : "text-emerald-200/90 hover:text-amber-300"
            }`}
          >
            <GoldBallBadge size="sm" />
            <span>5+ SPHERES TRIGGER ON 5¢ &amp; 10¢!</span>
            {denomCents >= 5 && (
              <span className="rounded bg-amber-400 px-1.5 py-0.5 text-[9px] font-black text-emerald-950">
                ACTIVE
              </span>
            )}
          </button>

          {holdSpin ? (
            <span className="rounded-md bg-amber-400 px-2 py-0.5 font-mono text-[11px] font-black text-emerald-950">
              RESPINS: {holdSpin.respinsLeft} • {holdSpin.lockedCount}/15 LOCKED
            </span>
          ) : isFreeGamesActive ? (
            <span className="rounded-md bg-emerald-400 px-2 py-0.5 font-mono text-[11px] font-black text-emerald-950">
              FREE GAMES: {freeGamesLeft} LEFT • WON{" "}
              {formatAmount(freeGamesTotalWinCents, denomCents, displayMode)}
            </span>
          ) : (
            <span className="font-mono text-[10px] text-emerald-300/80">
              30 LINES • {holdThreshold}+ SPHERES
            </span>
          )}
        </div>

        {/* TOP GRID: 5x3 SQUARE PRIZE MATRIX */}
        <div className="px-2.5 pt-2 pb-1.5 sm:px-3">
          <div className="mb-1 flex items-center justify-between text-[10px] font-bold tracking-wider text-amber-300/85 uppercase">
            <span>Top Prize Matrix</span>
            <span>
              {holdSpin
                ? "Dynamic Per-Space Prize Reels Active"
                : postBonusLocked
                  ? "Bonus Complete — Landed Prizes Locked"
                  : "Bonus Spheres Reveal Matching Prizes"}
            </span>
          </div>
          {/* Uniform 5px raised 3D gold ridge outer frame & interior dividers, strictly sharp 90° corners, shadowless pure black cells */}
          <div
            className="mx-auto grid max-w-[440px] rounded-none"
            style={{
              gridTemplateColumns:
                "5px minmax(0,1fr) 5px minmax(0,1fr) 5px minmax(0,1fr) 5px minmax(0,1fr) 5px minmax(0,1fr) 5px",
              gridTemplateRows: "5px auto 5px auto 5px auto 5px",
            }}
          >
            {[0, 1, 2, 3, 4, 5, 6].map((gr) =>
              [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((gc) => {
                const isRowRidge = gr % 2 === 0;
                const isColRidge = gc % 2 === 0;

                if (isRowRidge && isColRidge) {
                  return (
                    <div
                      key={`ridge-j-${gr}-${gc}`}
                      className="rounded-none"
                      style={{ background: GOLD_RIDGE_JOINT }}
                      aria-hidden="true"
                    />
                  );
                }
                if (isRowRidge) {
                  return (
                    <div
                      key={`ridge-h-${gr}-${gc}`}
                      className="rounded-none"
                      style={{ background: GOLD_RIDGE_H }}
                      aria-hidden="true"
                    />
                  );
                }
                if (isColRidge) {
                  return (
                    <div
                      key={`ridge-v-${gr}-${gc}`}
                      className="rounded-none"
                      style={{ background: GOLD_RIDGE_V }}
                      aria-hidden="true"
                    />
                  );
                }

                const row = (gr - 1) / 2;
                const col = (gc - 1) / 2;
                const isLocked = holdSpin
                  ? holdSpin.locked[col][row]
                  : postBonusLocked
                    ? postBonusLocked[col][row]
                    : false;
                const isSpinningBonusReel =
                  Boolean(holdSpin) && !isLocked && phase === "HOLD_SPINNING";
                const matchesBottomCoin =
                  !holdSpin && !postBonusLocked && !reelSpinning[col] && grid[col][row].hasGoldBall;

                // Show prize value when matched by a Bonus Sphere (or locked/spinning in bonus, or post-bonus)
                const isRevealed = isLocked || isSpinningBonusReel || matchesBottomCoin;

                // During Hold & Spin respin, each unlocked cell scrolls its own 12-stop virtual mini-reel downward (Bonus Spheres + blank black stops)
                const spaceReel = holdSpin?.prizeReels?.[col]?.[row];
                const cell = topMatrix[col][row];

                return (
                  <div
                    key={`top-${col}-${row}`}
                    className="relative flex aspect-square flex-col items-center justify-center overflow-hidden rounded-none bg-black text-center"
                  >
                    {/* Flush yellow inner border (inset-0, zero black gap outside), rounded inner corners, soft inner fade */}
                    {isLocked && (
                      <div
                        className="pointer-events-none absolute inset-0 z-0 rounded-md border-[2px] border-[#fde047]"
                        style={{
                          background:
                            "radial-gradient(circle at 50% 50%, rgba(0,0,0,0) 42%, rgba(250,204,21,0.22) 78%, rgba(253,224,71,0.52) 100%)",
                        }}
                        aria-hidden="true"
                      />
                    )}
                    {isSpinningBonusReel && spaceReel && spaceReel.length > 0 ? (
                      <div
                        className="animate-reel-strip-fast absolute inset-x-0 top-0 z-10 flex flex-col"
                        style={{
                          height: `${spaceReel.length * 2 * 100}%`,
                          animationDelay: `-${((col * 3 + row) * 37) % 240}ms`,
                        }}
                      >
                        {[...spaceReel, ...spaceReel].map((stopCell, stopIdx) => (
                          <div
                            key={stopIdx}
                            className="flex w-full flex-1 items-center justify-center bg-black"
                          >
                            {stopCell ? <GoldBallPrizeIcon cell={stopCell} /> : null}
                          </div>
                        ))}
                      </div>
                    ) : isRevealed ? (
                      <div className="relative z-10 flex h-full w-full items-center justify-center">
                        <GoldBallPrizeIcon cell={cell} locked={isLocked} />
                      </div>
                    ) : (
                      <span
                        className="font-mono text-[10px] font-bold tracking-widest text-amber-200/35 select-none"
                        aria-hidden="true"
                      >
                        {holdSpin ? "" : "•"}
                      </span>
                    )}
                  </div>
                );
              }),
            )}
          </div>
        </div>

        {/* Hidden SVG filter for authentic vertical-only reel motion blur */}
        <svg className="pointer-events-none absolute h-0 w-0" aria-hidden="true">
          <defs>
            <filter id="reelVerticalBlur" x="-5%" y="-15%" width="110%" height="130%">
              <feGaussianBlur in="SourceGraphic" stdDeviation="0 2.4" />
            </filter>
          </defs>
        </svg>

        {/* BOTTOM GRID: 5x3 CONTINUOUS 3D WHITE CYLINDRICAL REELS + BLACK SILVER-DOT FRAMES */}
        <div className="px-2.5 py-1.5 sm:px-3">
          <div
            className={`relative overflow-hidden rounded-2xl border-[3px] border-amber-400/85 bg-black p-1 shadow-[inset_0_0_24px_rgba(0,0,0,0.9)] transition-all duration-300 sm:p-1.5 ${
              holdSpin ? "opacity-35 brightness-60 saturate-75" : "opacity-100 brightness-100"
            }`}
          >
            <div className="flex items-stretch overflow-hidden rounded-xl bg-black">
              {/* Outer left black vertical frame with silver row-center dots */}
              <ReelDividerFrame />

              {[0, 1, 2, 3, 4].map((col) => {
                const isSpinningCol = reelSpinning[col];
                const motion = reelMotion[col];
                const isAnticipating = anticipationReels[col] && isSpinningCol;
                const baseStrip = SCROLL_STRIP_PER_COL[col];

                return (
                  <React.Fragment key={`reel-wrap-${col}`}>
                    {/* Continuous 3D white cylindrical slot reel window (overflow: hidden) */}
                    <div
                      className={`relative h-[198px] flex-1 overflow-hidden transition sm:h-[240px] ${
                        isAnticipating
                          ? "animate-anticipation ring-2 ring-amber-300 shadow-[0_0_18px_rgba(251,191,36,0.75)]"
                          : ""
                      }`}
                      style={{
                        background:
                          "linear-gradient(180deg, #b5bcc8 0%, #e4e8ef 8%, #f8fafc 22%, #ffffff 50%, #f8fafc 78%, #e2e6ee 92%, #adb4c2 100%)",
                      }}
                    >
                      {/* 3D drum top/bottom curvature shading & center gloss */}
                      <div
                        className="pointer-events-none absolute inset-0 z-10 shadow-[inset_0_16px_18px_-8px_rgba(15,23,42,0.44),inset_0_-16px_18px_-8px_rgba(15,23,42,0.44),inset_6px_0_8px_-6px_rgba(15,23,42,0.22),inset_-6px_0_8px_-6px_rgba(15,23,42,0.22)]"
                        aria-hidden="true"
                      />

                      {motion === "scrolling" ? (
                        /* Continuous vertically scrolling strip translating smoothly DOWNWARD (-50% -> 0%) */
                        <div
                          className={`flex flex-col ${
                            isAnticipating
                              ? "animate-reel-strip-teaser"
                              : "animate-reel-strip-fast"
                          }`}
                          style={{ filter: "url(#reelVerticalBlur)" }}
                        >
                          {[...baseStrip, ...baseStrip].map((sym, idx) => {
                            const isSphere = sym === "GOLD_COIN";
                            return (
                              <div
                                key={`scroll-${col}-${idx}`}
                                className="relative flex h-[66px] shrink-0 items-center justify-center overflow-visible sm:h-[80px]"
                                style={{ zIndex: 20 - idx }}
                              >
                                <div
                                  className={
                                    isSphere
                                      ? "h-[112%] w-[74px] sm:w-[90px]"
                                      : "h-[56px] w-[66px] sm:h-[68px] sm:w-[80px]"
                                  }
                                >
                                  <SlotSymbolArt symbol={sym} />
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      ) : (
                        /* Landed 3-row strip: windup (~60ms up), mechanical overshoot + spring-back settle, or idle */
                        <div
                          className={`flex flex-col ${
                            motion === "windup"
                              ? "animate-reel-windup"
                              : motion === "settling"
                                ? "animate-reel-settle"
                                : ""
                          }`}
                        >
                          {[0, 1, 2].map((row) => {
                            const cell = grid[col][row];
                            const isSphere = cell.symbol === "GOLD_COIN";
                            const isWinCell =
                              !holdSpin && phase === "IDLE" && winningCoordSet.has(`${col}-${row}`);

                            return (
                              <div
                                key={`cell-${col}-${row}`}
                                className={`relative flex h-[66px] shrink-0 items-center justify-center overflow-visible transition-colors sm:h-[80px] ${
                                  isWinCell
                                    ? "bg-amber-300/25 ring-2 ring-amber-400/90 ring-inset"
                                    : ""
                                }`}
                                style={{ zIndex: isWinCell ? 8 - row : 5 - row }}
                              >
                                <div
                                  className={
                                    isSphere
                                      ? "h-[112%] w-[74px] sm:w-[90px]"
                                      : "h-[56px] w-[66px] sm:h-[68px] sm:w-[80px]"
                                  }
                                >
                                  <SlotSymbolArt symbol={cell.symbol} />
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>

                    {/* Black vertical divider frame (between reels & outer right of Reel 5) */}
                    <ReelDividerFrame />
                  </React.Fragment>
                );
              })}
            </div>

            {/* SVG Winning Payline Overlay */}
            {!holdSpin && phase === "IDLE" && activeLineWin && (
              <svg
                viewBox="0 0 500 300"
                preserveAspectRatio="none"
                className="pointer-events-none absolute inset-0 z-20 h-full w-full"
                aria-hidden="true"
              >
                <polyline
                  fill="none"
                  stroke={PAYLINE_COLORS[activeLineWin.lineIndex % PAYLINE_COLORS.length]}
                  strokeWidth="7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  opacity="0.92"
                  className="drop-shadow-[0_0_8px_rgba(251,191,36,0.9)]"
                  points={activeLineWin.positions
                    .map(([c, r]) => `${50 + c * 100},${50 + r * 100}`)
                    .join(" ")}
                />
                {activeLineWin.positions.map(([c, r]) => (
                  <circle
                    key={`${c}-${r}`}
                    cx={50 + c * 100}
                    cy={50 + r * 100}
                    r="11"
                    fill={PAYLINE_COLORS[activeLineWin.lineIndex % PAYLINE_COLORS.length]}
                    stroke="#022c22"
                    strokeWidth="3"
                  />
                ))}
              </svg>
            )}
          </div>
        </div>

        {/* Status Ticker Bar */}
        <div className="mx-2.5 my-1 rounded-lg border border-amber-500/30 bg-black/50 px-3 py-1.5 text-center text-[11px] font-extrabold tracking-wide text-amber-300 sm:mx-3 sm:text-xs">
          {holdSpin
            ? holdSpin.bannerText
            : activeLineWin && phase === "IDLE"
              ? `LINE #${activeLineWin.lineIndex + 1}: ${activeLineWin.count}× ${activeLineWin.symbol} PAYS ${formatAmount(activeLineWin.winCents, denomCents, displayMode)}`
              : statusBanner}
        </div>

        {/* Bust-Out / Instant 1-Tap Retry Banner */}
        {isBust && (
          <div className="mx-2.5 mb-2 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-400/70 bg-gradient-to-r from-amber-950/90 to-emerald-950/90 px-3 py-2.5 sm:mx-3">
            <div className="text-xs">
              <div className="font-black text-amber-300">
                Out of Credits for {formatAmount(totalBetCents, denomCents, displayMode)} Bet
              </div>
              <div className="text-[11px] text-emerald-200/85">
                Lower your denom/multiplier or reload instantly to keep chasing{" "}
                <strong className="text-amber-200">{closestMilestone.title}</strong> ({milestonePct}
                %).
              </div>
            </div>
            <button
              type="button"
              onClick={handleBustReload}
              className="min-h-[44px] rounded-xl bg-gradient-to-b from-amber-300 to-amber-500 px-4 text-xs font-black text-emerald-950 shadow transition hover:brightness-110 active:scale-95"
            >
              Reload $1,000 — Play Again
            </button>
          </div>
        )}

        {/* BOTTOM THUMB-ZONE CONTROL DECK */}
        <div className="border-t-2 border-amber-500/45 bg-gradient-to-b from-[#042a20] to-[#02150f] px-2.5 pt-2.5 pb-3 sm:px-3">
          {/* Digital Readouts: Balance / Bet / Win + $/CR Toggle */}
          <div className="mb-2.5 grid grid-cols-12 gap-1.5">
            <div className="col-span-4 rounded-xl border border-amber-500/35 bg-black/55 px-2.5 py-1.5">
              <div className="text-[9px] font-bold tracking-wider text-emerald-300/80 uppercase">
                Balance
              </div>
              <div className="truncate font-mono text-sm font-black text-amber-200 sm:text-base">
                {formatAmount(balanceCents, denomCents, displayMode)}
              </div>
            </div>
            <div className="col-span-3 rounded-xl border border-amber-500/35 bg-black/55 px-2 py-1.5 text-center">
              <div className="text-[9px] font-bold tracking-wider text-emerald-300/80 uppercase">
                Total Bet
              </div>
              <div className="truncate font-mono text-sm font-black text-emerald-200 sm:text-base">
                {formatAmount(totalBetCents, denomCents, displayMode)}
              </div>
            </div>
            <div className="col-span-3 rounded-xl border border-amber-500/35 bg-black/55 px-2 py-1.5 text-center">
              <div className="text-[9px] font-bold tracking-wider text-emerald-300/80 uppercase">
                Win
              </div>
              <div
                className={`truncate font-mono text-sm font-black sm:text-base ${
                  lastWinCents > 0 ? "text-amber-300" : "text-emerald-400/60"
                }`}
              >
                {formatAmount(lastWinCents, denomCents, displayMode)}
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                slotAudio.playClick();
                setDisplayMode((m) => (m === "DOLLARS" ? "CREDITS" : "DOLLARS"));
              }}
              className="col-span-2 flex min-h-[44px] flex-col items-center justify-center rounded-xl border border-amber-400/45 bg-emerald-900/70 text-[11px] font-black text-amber-200 transition hover:bg-emerald-800 active:scale-95"
              title="Toggle Dollars / Credits display"
            >
              <span>{displayMode === "DOLLARS" ? "$" : "CR"}</span>
              <span className="text-[8px] font-semibold text-emerald-300">VIEW</span>
            </button>
          </div>

          {/* Denomination & Bet Multiplier Selectors */}
          <div className="mb-2.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
            {/* Denoms */}
            <div className="flex items-center gap-1">
              <span className="w-11 shrink-0 text-[10px] font-bold tracking-wider text-emerald-300/80 uppercase">
                Denom
              </span>
              <div className="grid flex-1 grid-cols-4 gap-1">
                {DENOMINATIONS.map((d) => (
                  <button
                    key={d}
                    type="button"
                    disabled={controlsLocked}
                    onClick={() => {
                      slotAudio.playClick();
                      setDenomCents(d);
                    }}
                    className={`flex h-[44px] min-h-[44px] items-center justify-center rounded-xl border font-mono text-[26px] leading-none font-black tracking-tighter whitespace-nowrap transition active:scale-95 disabled:opacity-45 sm:text-[28px] ${
                      denomCents === d
                        ? "border-amber-200 bg-gradient-to-b from-amber-300 to-amber-500 text-emerald-950 shadow-[0_0_12px_rgba(251,191,36,0.5)]"
                        : "border-emerald-700/70 bg-emerald-950/80 text-emerald-100 hover:border-amber-400/60"
                    }`}
                  >
                    {d}¢
                  </button>
                ))}
              </div>
            </div>

            {/* Bet Multipliers */}
            <div className="flex items-center gap-1">
              <span className="w-16 shrink-0 text-[9px] font-extrabold tracking-wider text-emerald-300/85 uppercase">
                MULTIPLIER
              </span>
              <div className="grid flex-1 grid-cols-5 gap-1">
                {BET_MULTIPLIERS.map((m) => (
                  <button
                    key={m}
                    type="button"
                    disabled={controlsLocked}
                    onClick={() => {
                      slotAudio.playClick();
                      // Lock landed icons on screen: do NOT regenerate topMatrix on bet/multiplier change
                      setBetMult(m);
                    }}
                    className={`flex h-[44px] min-h-[44px] items-center justify-center rounded-xl border font-mono text-[24px] leading-none font-black tracking-tighter whitespace-nowrap transition active:scale-95 disabled:opacity-45 sm:text-[26px] ${
                      betMult === m
                        ? "border-amber-200 bg-gradient-to-b from-amber-300 to-amber-500 text-emerald-950 shadow-[0_0_12px_rgba(251,191,36,0.5)]"
                        : "border-emerald-700/70 bg-emerald-950/80 text-emerald-100 hover:border-amber-400/60"
                    }`}
                  >
                    {m}x
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Primary Action Row: AUTO + Big SPIN Button (Thumb Zone) */}
          <div className="flex items-stretch gap-2">
            <button
              type="button"
              onClick={() => {
                slotAudio.playClick();
                setAutoSpin((a) => !a);
              }}
              className={`min-h-[54px] w-24 shrink-0 rounded-2xl border-2 text-xs font-black tracking-wider uppercase transition active:scale-95 sm:w-28 ${
                autoSpin
                  ? "border-amber-300 bg-amber-400 text-emerald-950 shadow-[0_0_16px_rgba(251,191,36,0.5)]"
                  : "border-emerald-500/50 bg-emerald-900/70 text-emerald-100 hover:bg-emerald-800/80"
              }`}
            >
              {autoSpin ? "AUTO ON" : "AUTO"}
            </button>

            <button
              type="button"
              disabled={phase === "HOLD_SPINNING" || (isBust && !holdSpin)}
              onClick={() => {
                if (phase === "HOLD_AND_SPIN") {
                  executeHoldRespin();
                } else {
                  startSpin();
                }
              }}
              className={`min-h-[54px] flex-1 rounded-2xl border-2 text-base font-black tracking-widest uppercase shadow-lg transition active:scale-[0.98] disabled:opacity-50 sm:text-lg ${
                phase === "HOLD_AND_SPIN"
                  ? "border-amber-200 bg-gradient-to-b from-amber-300 via-amber-400 to-amber-600 text-emerald-950 shadow-[0_0_24px_rgba(251,191,36,0.6)]"
                  : phase === "SPINNING"
                    ? "border-amber-300/80 bg-gradient-to-b from-red-500 to-red-700 text-white"
                    : "border-amber-200 bg-gradient-to-b from-emerald-400 via-emerald-500 to-emerald-700 text-emerald-950 shadow-[0_0_22px_rgba(16,185,129,0.45)] hover:brightness-110"
              }`}
            >
              {phase === "HOLD_AND_SPIN"
                ? `RESPIN (${holdSpin?.respinsLeft ?? 0} LEFT)`
                : phase === "HOLD_SPINNING"
                  ? "LOCKING..."
                  : phase === "SPINNING"
                    ? "STOP"
                    : isFreeGamesActive
                      ? `FREE SPIN (${freeGamesLeft})`
                      : "SPIN"}
            </button>
          </div>

          {/* Persistent VIP Meta Milestone Bar */}
          <div className="mt-2.5 flex items-center gap-2 rounded-xl border border-emerald-800/70 bg-black/35 px-3 py-1.5 text-[10px]">
            <span className="shrink-0 font-bold text-amber-300">VIP GOAL:</span>
            <span className="truncate text-emerald-100/90">{closestMilestone.title}</span>
            <div className="ml-auto flex items-center gap-2">
              <div className="h-1.5 w-16 overflow-hidden rounded-full bg-emerald-950 sm:w-24">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-amber-300 transition-all duration-300"
                  style={{ width: `${milestonePct}%` }}
                />
              </div>
              <span className="font-mono font-bold text-amber-300">{milestonePct}%</span>
            </div>
          </div>
        </div>
      </div>

      {/* Collapsible Debug / Dev Tools Drawer */}
      <DebugDrawer
        open={debugOpen}
        onToggle={() => {
          slotAudio.playClick();
          setDebugOpen((o) => !o);
        }}
        stats={stats}
        isDebugSession={isDebugSession}
        lastSimRtp={lastSimRtp}
        disabled={phase !== "IDLE" || Boolean(holdSpin)}
        onResetStats={() => {
          slotAudio.playClick();
          setStats(createInitialStats());
          setLastSimRtp(null);
        }}
        onSimulate1000={handleSimulate1000}
        onForce={handleForce}
        onAddFunds={handleAddFunds}
        onStartCleanSession={handleStartCleanSession}
      />

      {/* Modals */}
      <RtpSettingsModal
        open={rtpSettingsOpen}
        onClose={() => setRtpSettingsOpen(false)}
        rtpSettings={rtpSettings}
        activeDenom={denomCents}
        onChange={(next) => {
          const saved = saveRtpSettings(next);
          setRtpSettings(saved);
        }}
        onReset={() => {
          slotAudio.playClick();
          const restored = saveRtpSettings({
            lowDenom: { ...DEFAULT_RTP_SETTINGS.lowDenom },
            highDenom: { ...DEFAULT_RTP_SETTINGS.highDenom },
          });
          setRtpSettings(restored);
          setStatusBanner("RTP SETTINGS RESET TO CASINO DEFAULTS!");
        }}
      />
      <PaytableModal open={paytableOpen} onClose={() => setPaytableOpen(false)} />
      <SaveSlotsModal
        open={saveSlotsOpen}
        onClose={() => setSaveSlotsOpen(false)}
        canSave={phase === "IDLE" || phase === "HOLD_AND_SPIN"}
        getCurrentSnapshot={getCurrentSnapshot}
        onLoadSnapshot={(snap, slotLabel) => {
          applySnapshot(snap, `LOADED "${slotLabel.toUpperCase()}"!`);
          saveAutoSaveState(snap);
        }}
      />
      <LeaderboardModal
        open={leaderboardOpen}
        onClose={() => setLeaderboardOpen(false)}
        balanceCents={balanceCents}
        biggestWinCents={stats.biggestWinCents}
        totalSpins={stats.totalSpins}
        isDebugSession={isDebugSession}
        onStartCleanSession={handleStartCleanSession}
        profile={profile}
        onProfileNameUpdated={(nextName) =>
          setProfile((prev) => ({ ...prev, displayName: nextName }))
        }
      />
    </div>
  );
}

function ReelDividerFrame() {
  return (
    <div
      className="relative flex w-2.5 shrink-0 flex-col bg-gradient-to-r from-[#09090b] via-[#1c1917] to-[#09090b] sm:w-3"
      aria-hidden="true"
    >
      {[0, 1, 2].map((row) => (
        <div
          key={row}
          className="flex flex-1 items-center justify-center"
        >
          <span
            className="h-1.5 w-1.5 rounded-full shadow-[0_1px_2px_rgba(0,0,0,0.9)] sm:h-2 sm:w-2"
            style={{
              background:
                "radial-gradient(circle at 35% 30%, #ffffff 0%, #e2e8f0 42%, #94a3b8 78%, #475569 100%)",
            }}
          />
        </div>
      ))}
    </div>
  );
}

function JackpotMeter({
  label,
  value,
  variant,
}: {
  label: string;
  value: string;
  variant: "grand" | "major" | "minor" | "mini";
}) {
  // Tier color themes: Red = GRAND, Green = MAJOR, Blue = MINOR, Orange = MINI
  const styles =
    variant === "grand"
      ? "border-red-400/85 bg-gradient-to-b from-red-700 via-red-950 to-black text-red-50 shadow-[0_0_12px_rgba(239,68,68,0.45)]"
      : variant === "major"
        ? "border-emerald-400/80 bg-gradient-to-b from-emerald-700 via-emerald-950 to-black text-emerald-50 shadow-[0_0_10px_rgba(16,185,129,0.3)]"
        : variant === "minor"
          ? "border-blue-400/80 bg-gradient-to-b from-blue-700 via-blue-950 to-black text-blue-50 shadow-[0_0_10px_rgba(59,130,246,0.3)]"
          : "border-orange-400/80 bg-gradient-to-b from-orange-600 via-orange-950 to-black text-orange-50 shadow-[0_0_10px_rgba(249,115,22,0.3)]";

  const labelColor =
    variant === "grand"
      ? "text-red-200"
      : variant === "major"
        ? "text-emerald-200"
        : variant === "minor"
          ? "text-blue-200"
          : "text-orange-200";

  return (
    <div className={`rounded-xl border px-1.5 py-1 text-center ${styles}`}>
      <div className={`text-[9px] font-black tracking-wider uppercase sm:text-[10px] ${labelColor}`}>
        {label}
      </div>
      <div className="truncate font-mono text-[11px] font-black sm:text-sm">{value}</div>
    </div>
  );
}
