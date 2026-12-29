"use client";

export interface LocalLeaderboardEntry {
  id: string;
  initials: string;
  balanceCents: number;
  biggestWinCents: number;
  totalSpins: number;
  savedAt: string;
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

const LOCAL_LB_KEY = "moolah_local_leaderboard_v1";
const GUEST_ID_KEY = "moolah_guest_id_v1";
const GUEST_NAME_KEY = "moolah_guest_name_v1";
const VIP_META_KEY = "moolah_vip_meta_v1";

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
  // Pick the closest to completion (highest ratio)
  incomplete.sort((a, b) => b.current / b.target - a.current / a.target);
  return incomplete[0];
}
