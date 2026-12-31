"use client";

import {
  clampRtpRange,
  DEFAULT_RTP_SETTINGS,
  type BetMultiplier,
  type DenomCents,
  type LineWin,
  type ProgressiveState,
  type ReelCell,
  type RtpSettings,
  type SpacePrizeReel,
  type SpinStats,
  type TopPrizeCell,
} from "./slot-engine";

export interface LocalLeaderboardEntry {
  id: string;
  initials: string;
  balanceCents: number;
  biggestWinCents: number;
  totalSpins: number;
  savedAt: string;
}

export interface SavedHoldAndSpinState {
  locked: boolean[][];
  respinsLeft: number;
  lockedCount: number;
  fromFreeGames: boolean;
  bannerText: string;
  /** Dynamically generated per-space prize reels for this Top Prize Matrix game */
  prizeReels?: SpacePrizeReel[][];
}

export interface SavedGameSnapshot {
  version: 1;
  savedAt: string;
  balanceCents: number;
  denomCents: DenomCents;
  betMult: BetMultiplier;
  displayMode: "DOLLARS" | "CREDITS";
  progressives: ProgressiveState;
  topMatrix: TopPrizeCell[][];
  grid: ReelCell[][];
  lineWins: LineWin[];
  lastWinCents: number;
  statusBanner: string;
  freeGamesLeft: number;
  freeGamesTotalWinCents: number;
  holdSpin: SavedHoldAndSpinState | null;
  postBonusLocked?: boolean[][] | null;
  stats: SpinStats;
  isDebugSession: boolean;
  muted: boolean;
}

export interface SaveSlotRecord {
  slotIndex: number;
  label: string;
  snapshot: SavedGameSnapshot;
}

export interface VipMetaProgress {
  lifetimeSpins: number;
  holdAndSpinCount: number;
  freeGamesCount: number;
  highestBalanceCents: number;
  biggestSingleWinCents: number;
  jackpotsWon: {
    mini: number;
    minor: number;
    major: number;
    grand: number;
  };
}

export interface MilestoneItem {
  id: string;
  title: string;
  current: number;
  target: number;
  unit?: string;
}

export const SAVE_SLOT_COUNT = 3;

const LOCAL_LB_KEY = "moolah_local_leaderboard_v1";
const GUEST_ID_KEY = "moolah_guest_id_v1";
const GUEST_NAME_KEY = "moolah_guest_name_v1";
const VIP_META_KEY = "moolah_vip_meta_v1";
const AUTOSAVE_KEY = "moolah_autosave_v1";
const SAVE_SLOTS_KEY = "moolah_save_slots_v1";

const VALID_DENOMS = new Set<number>([1, 2, 5, 10]);
const VALID_MULTS = new Set<number>([1, 2, 3, 5, 10]);

export function isValidSnapshot(raw: unknown): raw is SavedGameSnapshot {
  if (!raw || typeof raw !== "object") return false;
  const s = raw as Partial<SavedGameSnapshot>;
  if (s.version !== 1) return false;
  if (typeof s.balanceCents !== "number" || !Number.isFinite(s.balanceCents) || s.balanceCents < 0) {
    return false;
  }
  if (typeof s.denomCents !== "number" || !VALID_DENOMS.has(s.denomCents)) return false;
  if (typeof s.betMult !== "number" || !VALID_MULTS.has(s.betMult)) return false;
  if (!s.progressives || typeof s.progressives.grandCents !== "number" || typeof s.progressives.majorCents !== "number") {
    return false;
  }
  if (!Array.isArray(s.topMatrix) || s.topMatrix.length !== 5) return false;
  if (!Array.isArray(s.grid) || s.grid.length !== 5) return false;
  if (!s.stats || typeof s.stats.totalSpins !== "number") return false;
  return true;
}

export function loadAutoSaveState(): SavedGameSnapshot | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(AUTOSAVE_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    return isValidSnapshot(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

export function saveAutoSaveState(snapshot: SavedGameSnapshot): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(AUTOSAVE_KEY, JSON.stringify(snapshot));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadSaveSlots(): (SaveSlotRecord | null)[] {
  const empty: (SaveSlotRecord | null)[] = Array.from({ length: SAVE_SLOT_COUNT }, () => null);
  if (typeof window === "undefined") return empty;
  try {
    const raw = window.localStorage.getItem(SAVE_SLOTS_KEY);
    if (!raw) return empty;
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return empty;
    return empty.map((_, idx) => {
      const item = parsed[idx] as Partial<SaveSlotRecord> | null | undefined;
      if (
        item &&
        typeof item === "object" &&
        typeof item.label === "string" &&
        isValidSnapshot(item.snapshot)
      ) {
        return {
          slotIndex: idx,
          label: item.label.trim().slice(0, 24) || `Slot ${idx + 1}`,
          snapshot: item.snapshot,
        };
      }
      return null;
    });
  } catch {
    return empty;
  }
}

export function writeSaveSlot(
  slotIndex: number,
  label: string,
  snapshot: SavedGameSnapshot,
): (SaveSlotRecord | null)[] {
  const slots = loadSaveSlots();
  if (slotIndex < 0 || slotIndex >= SAVE_SLOT_COUNT) return slots;
  const cleanLabel = label.trim().slice(0, 24) || `Slot ${slotIndex + 1}`;
  slots[slotIndex] = {
    slotIndex,
    label: cleanLabel,
    snapshot: { ...snapshot, savedAt: new Date().toISOString() },
  };
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(SAVE_SLOTS_KEY, JSON.stringify(slots));
    } catch {
      // Ignore storage errors
    }
  }
  return slots;
}

export function deleteSaveSlot(slotIndex: number): (SaveSlotRecord | null)[] {
  const slots = loadSaveSlots();
  if (slotIndex < 0 || slotIndex >= SAVE_SLOT_COUNT) return slots;
  slots[slotIndex] = null;
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(SAVE_SLOTS_KEY, JSON.stringify(slots));
    } catch {
      // Ignore storage errors
    }
  }
  return slots;
}

export function getLocalDateKey(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function getOrCreateGuestId(): string {
  if (typeof window === "undefined") return "guest-ssr";
  try {
    const existing = window.localStorage.getItem(GUEST_ID_KEY);
    if (existing && /^[A-Za-z0-9_-]{6,64}$/.test(existing)) {
      return existing;
    }
    const created =
      typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
        ? crypto.randomUUID().replace(/-/g, "").slice(0, 20)
        : `g${Date.now().toString(36)}${Math.random().toString(36).slice(2, 10)}`;
    window.localStorage.setItem(GUEST_ID_KEY, created);
    return created;
  } catch {
    return `g${Date.now().toString(36)}`;
  }
}

export function loadGuestDisplayName(): string {
  if (typeof window === "undefined") return "";
  try {
    return window.localStorage.getItem(GUEST_NAME_KEY) ?? "";
  } catch {
    return "";
  }
}

export function saveGuestDisplayName(name: string): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(GUEST_NAME_KEY, name.trim().slice(0, 24));
  } catch {
    // Ignore storage errors
  }
}

export function loadLocalLeaderboard(): LocalLeaderboardEntry[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(LOCAL_LB_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (x): x is LocalLeaderboardEntry =>
        Boolean(x && typeof x === "object" && typeof x.initials === "string"),
    );
  } catch {
    return [];
  }
}

export function saveLocalLeaderboardEntry(
  initials: string,
  balanceCents: number,
  biggestWinCents: number,
  totalSpins: number,
): LocalLeaderboardEntry[] {
  const existing = loadLocalLeaderboard();
  const cleanName = initials.trim().slice(0, 24) || "VIP";
  const next: LocalLeaderboardEntry = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    initials: cleanName,
    balanceCents,
    biggestWinCents,
    totalSpins,
    savedAt: new Date().toISOString(),
  };
  const updated = [next, ...existing]
    .sort((a, b) => b.balanceCents - a.balanceCents)
    .slice(0, 30);

  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(LOCAL_LB_KEY, JSON.stringify(updated));
    } catch {
      // Ignore storage errors
    }
  }
  return updated;
}

export function createInitialVipMeta(): VipMetaProgress {
  return {
    lifetimeSpins: 0,
    holdAndSpinCount: 0,
    freeGamesCount: 0,
    highestBalanceCents: 100_000,
    biggestSingleWinCents: 0,
    jackpotsWon: { mini: 0, minor: 0, major: 0, grand: 0 },
  };
}

export function loadVipMeta(): VipMetaProgress {
  if (typeof window === "undefined") return createInitialVipMeta();
  try {
    const raw = window.localStorage.getItem(VIP_META_KEY);
    if (!raw) return createInitialVipMeta();
    const parsed = JSON.parse(raw) as Partial<VipMetaProgress>;
    return {
      lifetimeSpins: Number(parsed.lifetimeSpins ?? 0),
      holdAndSpinCount: Number(parsed.holdAndSpinCount ?? 0),
      freeGamesCount: Number(parsed.freeGamesCount ?? 0),
      highestBalanceCents: Math.max(100_000, Number(parsed.highestBalanceCents ?? 100_000)),
      biggestSingleWinCents: Number(parsed.biggestSingleWinCents ?? 0),
      jackpotsWon: {
        mini: Number(parsed.jackpotsWon?.mini ?? 0),
        minor: Number(parsed.jackpotsWon?.minor ?? 0),
        major: Number(parsed.jackpotsWon?.major ?? 0),
        grand: Number(parsed.jackpotsWon?.grand ?? 0),
      },
    };
  } catch {
    return createInitialVipMeta();
  }
}

export function saveVipMeta(meta: VipMetaProgress): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(VIP_META_KEY, JSON.stringify(meta));
  } catch {
    // Ignore storage errors
  }
}

export function getClosestMilestone(meta: VipMetaProgress): MilestoneItem {
  const candidates: MilestoneItem[] = [
    { id: "spins-25", title: "Vegas Regular (25 Spins)", current: meta.lifetimeSpins, target: 25 },
    { id: "hs-1", title: "Trigger Hold & Spin", current: meta.holdAndSpinCount, target: 1 },
    { id: "fg-1", title: "Trigger Free Games", current: meta.freeGamesCount, target: 1 },
    {
      id: "bank-1500",
      title: "High Roller ($1,500 Bankroll)",
      current: Math.round(meta.highestBalanceCents / 100),
      target: 1500,
      unit: "$",
    },
    { id: "spins-100", title: "Emerald VIP (100 Spins)", current: meta.lifetimeSpins, target: 100 },
    { id: "hs-5", title: "Moolah Collector (5 Hold & Spins)", current: meta.holdAndSpinCount, target: 5 },
    {
      id: "bank-5000",
      title: "Whale Status ($5,000 Bankroll)",
      current: Math.round(meta.highestBalanceCents / 100),
      target: 5000,
      unit: "$",
    },
  ];

  const incomplete = candidates.filter((m) => m.current < m.target);
  if (incomplete.length === 0) {
    return {
      id: "spins-legend",
      title: "Grand Floor Legend",
      current: meta.lifetimeSpins,
      target: Math.max(500, Math.ceil((meta.lifetimeSpins + 1) / 250) * 250),
    };
  }
  incomplete.sort((a, b) => b.current / b.target - a.current / a.target);
  return incomplete[0];
}

const RTP_SETTINGS_KEY = "mtm_rtp_settings_v1";

export function loadRtpSettings(): RtpSettings {
  if (typeof window === "undefined") {
    return {
      lowDenom: { ...DEFAULT_RTP_SETTINGS.lowDenom },
      highDenom: { ...DEFAULT_RTP_SETTINGS.highDenom },
    };
  }
  try {
    const raw = window.localStorage.getItem(RTP_SETTINGS_KEY);
    if (!raw) {
      return {
        lowDenom: { ...DEFAULT_RTP_SETTINGS.lowDenom },
        highDenom: { ...DEFAULT_RTP_SETTINGS.highDenom },
      };
    }
    const parsed = JSON.parse(raw) as Partial<RtpSettings>;
    return {
      lowDenom: parsed.lowDenom
        ? clampRtpRange(parsed.lowDenom)
        : { ...DEFAULT_RTP_SETTINGS.lowDenom },
      highDenom: parsed.highDenom
        ? clampRtpRange(parsed.highDenom)
        : { ...DEFAULT_RTP_SETTINGS.highDenom },
    };
  } catch {
    return {
      lowDenom: { ...DEFAULT_RTP_SETTINGS.lowDenom },
      highDenom: { ...DEFAULT_RTP_SETTINGS.highDenom },
    };
  }
}

export function saveRtpSettings(settings: RtpSettings): RtpSettings {
  const normalized: RtpSettings = {
    lowDenom: clampRtpRange(settings.lowDenom),
    highDenom: clampRtpRange(settings.highDenom),
  };
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(RTP_SETTINGS_KEY, JSON.stringify(normalized));
    } catch {
      // Ignore storage quota errors
    }
  }
  return normalized;
}
