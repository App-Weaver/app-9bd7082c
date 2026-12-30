export type SymbolId =
  | "WILD"
  | "GOLD_COIN"
  | "RED7"
  | "BLUE7BAR"
  | "BAR3"
  | "BAR2"
  | "BAR1"
  | "WATERMELON"
  | "GRAPES"
  | "PLUM"
  | "ORANGE"
  | "LEMON"
  | "CHERRIES";

export type DenomCents = 1 | 2 | 5 | 10;
export type BetMultiplier = 1 | 2 | 3 | 5 | 10;

export const DENOMINATIONS: readonly DenomCents[] = [1, 2, 5, 10];
export const BET_MULTIPLIERS: readonly BetMultiplier[] = [1, 2, 3, 5, 10];
export const BASE_CREDITS_PER_BET = 50; // 30 lines + 20 bonus/progressive ante
export const STARTING_BALANCE_CENTS = 100_000; // $1,000.00
export const GRAND_SEED_CENTS = 500_000; // $5,000.00
export const MAJOR_SEED_CENTS = 50_000; // $500.00
export const GRAND_CONTRIBUTION_RATE = 0.015; // 1.5%
export const MAJOR_CONTRIBUTION_RATE = 0.01; // 1.0%

export const BASE_GOLD_BALL_CHANCE = 0.135; // 13.5% on non-Wild symbols
export const HOLD_SPIN_BALL_CHANCE = 0.18; // 18% on unlocked spots
export const HOLD_SPIN_BALL_CHANCE_HIGH = 0.12; // 12% once 12+ spots locked

export const BAR_SYMBOLS: ReadonlySet<SymbolId> = new Set([
  "BAR1",
  "BAR2",
  "BAR3",
  "BLUE7BAR",
]);

export const PAYLINES: readonly [number, number, number, number, number][] = [
  [1, 1, 1, 1, 1], // 1
  [0, 0, 0, 0, 0], // 2
  [2, 2, 2, 2, 2], // 3
  [0, 1, 2, 1, 0], // 4
  [2, 1, 0, 1, 2], // 5
  [0, 0, 1, 0, 0], // 6
  [2, 2, 1, 2, 2], // 7
  [1, 0, 0, 0, 1], // 8
  [1, 2, 2, 2, 1], // 9
  [0, 1, 1, 1, 0], // 10
  [2, 1, 1, 1, 2], // 11
  [1, 0, 1, 0, 1], // 12
  [1, 2, 1, 2, 1], // 13
  [0, 1, 0, 1, 0], // 14
  [2, 1, 2, 1, 2], // 15
  [1, 1, 0, 1, 1], // 16
  [1, 1, 2, 1, 1], // 17
  [0, 2, 0, 2, 0], // 18
  [2, 0, 2, 0, 2], // 19
  [0, 2, 2, 2, 0], // 20
  [2, 0, 0, 0, 2], // 21
  [1, 0, 2, 0, 1], // 22
  [1, 2, 0, 2, 1], // 23
  [0, 0, 2, 0, 0], // 24
  [2, 2, 0, 2, 2], // 25
  [0, 1, 2, 2, 2], // 26
  [2, 1, 0, 0, 0], // 27
  [0, 0, 0, 1, 2], // 28
  [2, 2, 2, 1, 0], // 29
  [1, 0, 1, 2, 1], // 30
];

export const PAYLINE_COLORS: readonly string[] = [
  "#FBBF24",
  "#34D399",
  "#F87171",
  "#60A5FA",
  "#C084FC",
  "#FB923C",
  "#2DD4BF",
  "#F472B6",
  "#A3E635",
  "#38BDF8",
];

// Multipliers of Total Bet (Left-to-Right)
export const PAYTABLE: Record<SymbolId, Partial<Record<2 | 3 | 4 | 5, number>>> = {
  WILD: { 3: 0.5, 4: 2.0, 5: 10.0 },
  GOLD_COIN: {},
  RED7: { 2: 0.1, 3: 0.4, 4: 1.5, 5: 5.0 },
  BLUE7BAR: { 3: 0.3, 4: 1.0, 5: 3.0 },
  BAR3: { 3: 0.25, 4: 0.8, 5: 2.5 },
  BAR2: { 3: 0.2, 4: 0.6, 5: 2.0 },
  BAR1: { 3: 0.15, 4: 0.5, 5: 1.5 },
  WATERMELON: { 3: 0.1, 4: 0.4, 5: 1.2 },
  GRAPES: { 3: 0.1, 4: 0.4, 5: 1.2 },
  PLUM: { 3: 0.1, 4: 0.3, 5: 1.0 },
  ORANGE: { 3: 0.1, 4: 0.3, 5: 1.0 },
  LEMON: { 3: 0.05, 4: 0.2, 5: 0.8 },
  CHERRIES: { 3: 0.05, 4: 0.2, 5: 0.8 },
};

export const MIXED_BAR_PAYS: Record<3 | 4 | 5, number> = {
  3: 0.1,
  4: 0.3,
  5: 1.0,
};

export const SYMBOL_LABELS: Record<SymbolId | "MIXED_BAR", string> = {
  WILD: "WILD Emblem",
  GOLD_COIN: "Golden Coin",
  RED7: "Red 7",
  BLUE7BAR: "Blue 7 w/ Bar",
  BAR3: "Triple Bar",
  BAR2: "Double Bar",
  BAR1: "Single Bar",
  MIXED_BAR: "Any Bar",
  WATERMELON: "Watermelon",
  GRAPES: "Grapes",
  PLUM: "Plum",
  ORANGE: "Orange",
  LEMON: "Lemon",
  CHERRIES: "Cherries",
};

/**
 * 48-stop circular virtual reel strips per reel (~94% RTP):
 * - Standalone GOLD_COIN icons (never overlaid onto 7s, Bars, or Fruits)
 * - Spaced Wilds calibrated for ~1 in 115 base Free Games trigger rate
 * - 2-3 high vertical stacks of Red 7s and Bars
 */
export const REEL_STRIPS: readonly (readonly SymbolId[])[] = [
  // Reel 1 (48 stops: 1 WILD, 6 GOLD_COIN, 19 high/bar stacks, 22 fruit)
  [
    "WILD",
    "LEMON", "GOLD_COIN", "PLUM",
    "RED7", "RED7", "RED7",
    "ORANGE", "GRAPES", "GOLD_COIN", "LEMON",
    "BAR3", "BAR3", "BAR3",
    "CHERRIES", "PLUM", "GOLD_COIN",
    "BAR1", "BAR1", "BAR1",
    "LEMON", "CHERRIES", "WATERMELON", "GRAPES", "PLUM",
    "BLUE7BAR", "BLUE7BAR", "BLUE7BAR",
    "GOLD_COIN", "GOLD_COIN", "CHERRIES",
    "BAR2", "BAR2", "BAR2",
    "GRAPES", "PLUM", "WATERMELON", "ORANGE",
    "BAR1", "BAR1",
    "LEMON", "GOLD_COIN", "PLUM", "ORANGE",
    "RED7", "RED7",
    "WATERMELON", "GRAPES",
  ],

  // Reel 2 (48 stops: 2 spaced WILDs, 6 GOLD_COIN, 18 high/bar stacks, 22 fruit)
  [
    "WILD",
    "CHERRIES", "GOLD_COIN", "ORANGE",
    "BAR2", "BAR2", "BAR2",
    "PLUM", "GRAPES", "WATERMELON", "GOLD_COIN",
    "RED7", "RED7", "RED7",
    "LEMON", "ORANGE", "PLUM",
    "BAR1", "BAR1", "BAR1",
    "GOLD_COIN", "GOLD_COIN", "LEMON", "ORANGE",
    "WILD",
    "GRAPES", "PLUM", "CHERRIES",
    "BLUE7BAR", "BLUE7BAR", "BLUE7BAR",
    "LEMON", "GOLD_COIN", "ORANGE",
    "BAR3", "BAR3", "BAR3",
    "PLUM", "CHERRIES", "LEMON", "GRAPES",
    "ORANGE", "GOLD_COIN", "PLUM",
    "RED7", "RED7", "RED7",
    "CHERRIES",
  ],

  // Reel 3 (48 stops: 2 spaced WILDs, 6 GOLD_COIN, 18 high/bar stacks, 22 fruit)
  [
    "WILD",
    "ORANGE", "GOLD_COIN", "LEMON",
    "BAR3", "BAR3", "BAR3",
    "WATERMELON", "PLUM", "GOLD_COIN", "LEMON",
    "BAR1", "BAR1", "BAR1",
    "CHERRIES", "ORANGE", "PLUM",
    "RED7", "RED7", "RED7",
    "GOLD_COIN", "GOLD_COIN", "CHERRIES", "GRAPES",
    "WILD",
    "PLUM", "ORANGE", "LEMON",
    "BAR2", "BAR2", "BAR2",
    "CHERRIES", "GOLD_COIN", "PLUM",
    "BLUE7BAR", "BLUE7BAR", "BLUE7BAR",
    "ORANGE", "LEMON", "CHERRIES", "PLUM",
    "GRAPES", "GOLD_COIN", "ORANGE",
    "RED7", "RED7", "RED7",
    "LEMON",
  ],

  // Reel 4 (48 stops: 2 spaced WILDs, 6 GOLD_COIN, 18 high/bar stacks, 22 fruit)
  [
    "WILD",
    "PLUM", "GOLD_COIN", "CHERRIES",
    "BLUE7BAR", "BLUE7BAR", "BLUE7BAR",
    "ORANGE", "WATERMELON", "GOLD_COIN", "CHERRIES",
    "BAR2", "BAR2", "BAR2",
    "LEMON", "PLUM", "ORANGE",
    "BAR3", "BAR3", "BAR3",
    "GOLD_COIN", "GOLD_COIN", "LEMON", "WATERMELON",
    "WILD",
    "ORANGE", "PLUM", "CHERRIES",
    "RED7", "RED7", "RED7",
    "LEMON", "GOLD_COIN", "WATERMELON",
    "BAR1", "BAR1", "BAR1",
    "CHERRIES", "ORANGE", "PLUM", "LEMON",
    "WATERMELON", "GOLD_COIN", "CHERRIES",
    "RED7", "RED7", "RED7",
    "ORANGE",
  ],

  // Reel 5 (48 stops: 1 WILD, 6 GOLD_COIN, 19 high/bar stacks, 22 fruit)
  [
    "WILD",
    "GRAPES", "GOLD_COIN", "CHERRIES",
    "RED7", "RED7", "RED7",
    "PLUM", "ORANGE", "GOLD_COIN", "CHERRIES",
    "BAR1", "BAR1", "BAR1",
    "LEMON", "GRAPES", "GOLD_COIN",
    "BAR3", "BAR3", "BAR3",
    "ORANGE", "CHERRIES", "LEMON", "WATERMELON", "PLUM",
    "BLUE7BAR", "BLUE7BAR", "BLUE7BAR",
    "GOLD_COIN", "GOLD_COIN", "LEMON",
    "BAR2", "BAR2", "BAR2",
    "GRAPES", "WATERMELON", "PLUM", "CHERRIES",
    "BAR1", "BAR1",
    "LEMON", "GOLD_COIN", "GRAPES", "PLUM",
    "RED7", "RED7",
    "CHERRIES", "WATERMELON",
  ],
];

export type PrizeKind = "SMALL" | "MEDIUM" | "MINI" | "MINOR" | "MAJOR";

export interface TopPrizeCell {
  kind: PrizeKind;
  /** Credits value for cash/MINI/MINOR; 0 for MAJOR (uses live progressive) */
  credits: number;
  label: string;
}

/** Dynamically generated mini prize reel for a single Top Prize Matrix space */
export type SpacePrizeReel = TopPrizeCell[];

export const PRIZE_REEL_STOPS = 10;

export interface ReelCell {
  symbol: SymbolId;
  hasGoldBall: boolean;
}

export interface LineWin {
  lineIndex: number; // 0-based (0..29)
  symbol: SymbolId | "MIXED_BAR";
  count: number;
  multiplier: number;
  winCredits: number;
  winCents: number;
  positions: [number, number][]; // [col, row]
}

export interface ProgressiveState {
  grandCents: number;
  majorCents: number;
}

export interface SpinOutcome {
  stops: [number, number, number, number, number];
  /** grid[col][row] where col=0..4, row=0..2 */
  grid: ReelCell[][];
  lineWins: LineWin[];
  totalLineWinCredits: number;
  totalLineWinCents: number;
  wildCount: number;
  goldBallCount: number;
  freeGamesAwarded: number;
  triggersHoldAndSpin: boolean;
  anticipationReels: [boolean, boolean, boolean, boolean, boolean];
}

export interface SpinStats {
  totalSpins: number;
  totalWageredCents: number;
  totalWonCents: number;
  baseWonCents: number;
  holdAndSpinWonCents: number;
  freeGamesWonCents: number;
  baseWinningSpins: number;
  holdAndSpinTriggers: number;
  freeGamesTriggers: number;
  biggestWinCents: number;
}

export function createInitialStats(): SpinStats {
  return {
    totalSpins: 0,
    totalWageredCents: 0,
    totalWonCents: 0,
    baseWonCents: 0,
    holdAndSpinWonCents: 0,
    freeGamesWonCents: 0,
    baseWinningSpins: 0,
    holdAndSpinTriggers: 0,
    freeGamesTriggers: 0,
    biggestWinCents: 0,
  };
}

export function createInitialProgressives(): ProgressiveState {
  return {
    grandCents: GRAND_SEED_CENTS,
    majorCents: MAJOR_SEED_CENTS,
  };
}

export function getTotalBetCredits(betMult: BetMultiplier): number {
  return BASE_CREDITS_PER_BET * betMult;
}

export function getTotalBetCents(denomCents: DenomCents, betMult: BetMultiplier): number {
  return BASE_CREDITS_PER_BET * betMult * denomCents;
}

export function getHoldSpinThreshold(denomCents: DenomCents): number {
  return denomCents >= 5 ? 5 : 6;
}

export const MINI_CREDITS = 1_000; // $10 at 1c, $20 at 2c, $50 at 5c, $100 at 10c
export const MINOR_CREDITS = 5_000; // $50 at 1c, $100 at 2c, $250 at 5c, $500 at 10c

export function getMiniCredits(): number {
  return MINI_CREDITS;
}

export function getMinorCredits(): number {
  return MINOR_CREDITS;
}

export function getMiniCents(denomCents: DenomCents): number {
  return MINI_CREDITS * denomCents;
}

export function getMinorCents(denomCents: DenomCents): number {
  return MINOR_CREDITS * denomCents;
}

export function getFreeGamesAward(wildCount: number, isFreeGames: boolean): number {
  if (isFreeGames) {
    if (wildCount >= 5) return 18;
    if (wildCount === 4) return 13;
    if (wildCount === 3) return 8;
    if (wildCount === 2) return 5;
    return 0;
  }
  if (wildCount >= 5) return 18;
  if (wildCount === 4) return 13;
  if (wildCount === 3) return 8;
  return 0;
}

const SMALL_CASH_OPTIONS = [50, 75, 100, 150] as const;
const MEDIUM_CASH_OPTIONS = [200, 250, 500] as const;

function rollCashPrizeCell(betMult: BetMultiplier): TopPrizeCell {
  // 78% Small Cash, 22% Medium Cash (mirrors 70/90 vs 20/90 cash weighting)
  if (Math.random() < 70 / 90) {
    const base = SMALL_CASH_OPTIONS[Math.floor(Math.random() * SMALL_CASH_OPTIONS.length)];
    const credits = base * betMult;
    return { kind: "SMALL", credits, label: `${credits}` };
  }
  const base = MEDIUM_CASH_OPTIONS[Math.floor(Math.random() * MEDIUM_CASH_OPTIONS.length)];
  const credits = base * betMult;
  return { kind: "MEDIUM", credits, label: `${credits}` };
}

/**
 * Populate all 15 squares of the Top Prize Matrix (grid[col][row])
 * Enforces at most ONE of each jackpot type (MINI, MINOR, MAJOR) across the 15 spaces.
 */
export function generateTopMatrix(betMult: BetMultiplier): TopPrizeCell[][] {
  const flatIndices = Array.from({ length: 15 }, (_, i) => i);
  for (let i = flatIndices.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [flatIndices[i], flatIndices[j]] = [flatIndices[j], flatIndices[i]];
  }

  let cursor = 0;
  const majorFlatIdx = Math.random() < 0.01 ? flatIndices[cursor++] : -1;
  const minorFlatIdx = Math.random() < 0.35 ? flatIndices[cursor++] : -1;
  const miniFlatIdx = Math.random() < 0.6 ? flatIndices[cursor++] : -1;

  const matrix: TopPrizeCell[][] = [];
  for (let col = 0; col < 5; col++) {
    const column: TopPrizeCell[] = [];
    for (let row = 0; row < 3; row++) {
      const idx = col * 3 + row;
      if (idx === majorFlatIdx) {
        column.push({ kind: "MAJOR", credits: 0, label: "MAJOR" });
      } else if (idx === minorFlatIdx) {
        column.push({ kind: "MINOR", credits: getMinorCredits(), label: "MINOR" });
      } else if (idx === miniFlatIdx) {
        column.push({ kind: "MINI", credits: getMiniCredits(), label: "MINI" });
      } else {
        column.push(rollCashPrizeCell(betMult));
      }
    }
    matrix.push(column);
  }
  return matrix;
}

export function getPrizeCellCents(
  cell: TopPrizeCell,
  denomCents: DenomCents,
  majorCents: number,
): number {
  if (cell.kind === "MAJOR") {
    return majorCents;
  }
  if (cell.kind === "MINOR") {
    return getMinorCents(denomCents);
  }
  if (cell.kind === "MINI") {
    return getMiniCents(denomCents);
  }
  return cell.credits * denomCents;
}

export function spinReelStops(): [number, number, number, number, number] {
  return [
    Math.floor(Math.random() * REEL_STRIPS[0].length),
    Math.floor(Math.random() * REEL_STRIPS[1].length),
    Math.floor(Math.random() * REEL_STRIPS[2].length),
    Math.floor(Math.random() * REEL_STRIPS[3].length),
    Math.floor(Math.random() * REEL_STRIPS[4].length),
  ];
}

/**
 * Dynamically generate an individual prize reel for every [col][row] space
 * whenever a new Top Prize Matrix (Hold & Spin) bonus game begins.
 * Strictly enforces at most ONE icon of each jackpot type (MINI, MINOR, MAJOR)
 * when totaled across all 15 reels (including already-locked triggering spaces).
 * Different jackpot types may appear on separate reels or even the same reel.
 */
export function generateDynamicSpacePrizeReels(
  betMult: BetMultiplier,
  locked: boolean[][],
  currentTopMatrix: TopPrizeCell[][],
): SpacePrizeReel[][] {
  let boardHasMajor = false;
  let boardHasMinor = false;
  let boardHasMini = false;

  const unlockedCoords: [number, number][] = [];
  for (let c = 0; c < 5; c++) {
    for (let r = 0; r < 3; r++) {
      if (locked[c][r]) {
        const kind = currentTopMatrix[c][r]?.kind;
        if (kind === "MAJOR") boardHasMajor = true;
        else if (kind === "MINOR") boardHasMinor = true;
        else if (kind === "MINI") boardHasMini = true;
      } else {
        unlockedCoords.push([c, r]);
      }
    }
  }

  // Independently pick at most ONE unlocked reel for each remaining jackpot type
  // (they can land on separate reels or the same reel, but never >1 of any type across all 15 reels)
  const pickCoord = (chance: number): [number, number] | null => {
    if (unlockedCoords.length === 0 || Math.random() >= chance) return null;
    return unlockedCoords[Math.floor(Math.random() * unlockedCoords.length)];
  };

  const majorReelCoord = boardHasMajor ? null : pickCoord(0.15);
  const minorReelCoord = boardHasMinor ? null : pickCoord(0.35);
  const miniReelCoord = boardHasMini ? null : pickCoord(0.6);

  const reels: SpacePrizeReel[][] = [];
  for (let col = 0; col < 5; col++) {
    const colReels: SpacePrizeReel[] = [];
    for (let row = 0; row < 3; row++) {
      const strip: TopPrizeCell[] = [];
      if (locked[col][row]) {
        strip.push(currentTopMatrix[col][row]);
      } else {
        if (majorReelCoord && majorReelCoord[0] === col && majorReelCoord[1] === row) {
          strip.push({ kind: "MAJOR", credits: 0, label: "MAJOR" });
        }
        if (minorReelCoord && minorReelCoord[0] === col && minorReelCoord[1] === row) {
          strip.push({ kind: "MINOR", credits: getMinorCredits(), label: "MINOR" });
        }
        if (miniReelCoord && miniReelCoord[0] === col && miniReelCoord[1] === row) {
          strip.push({ kind: "MINI", credits: getMiniCredits(), label: "MINI" });
        }
      }

      while (strip.length < PRIZE_REEL_STOPS) {
        strip.push(rollCashPrizeCell(betMult));
      }

      // Shuffle unlocked space reels so every space has a distinct stop order
      if (!locked[col][row]) {
        for (let i = strip.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [strip[i], strip[j]] = [strip[j], strip[i]];
        }
      }
      colReels.push(strip);
    }
    reels.push(colReels);
  }
  return reels;
}

export function buildGridFromStops(
  stops: [number, number, number, number, number],
  isFreeGames: boolean,
): ReelCell[][] {
  const grid: ReelCell[][] = [];
  for (let col = 0; col < 5; col++) {
    const strip = REEL_STRIPS[col];
    const len = strip.length;
    const stop = stops[col];
    const column: ReelCell[] = [];
    for (let row = 0; row < 3; row++) {
      const symbol = strip[(stop + row) % len];
      // Golden Coins are their own standalone icon on the reel (never added onto 7s, Bars, or Fruits).
      // Exclusively during Free Games, Wilds also count as Golden Coins toward triggering Hold & Spin.
      const hasGoldBall = symbol === "GOLD_COIN" || (symbol === "WILD" && isFreeGames);
      column.push({ symbol, hasGoldBall });
    }
    grid.push(column);
  }
  return grid;
}

/**
 * Evaluate a single payline left-to-right.
 * Pure matches are evaluated before Mixed Bars; awards only the highest win per line.
 */
export function evaluatePayline(
  grid: ReelCell[][],
  lineIndex: number,
  denomCents: DenomCents,
  betMult: BetMultiplier,
): LineWin | null {
  const pattern = PAYLINES[lineIndex];
  const syms: SymbolId[] = [
    grid[0][pattern[0]].symbol,
    grid[1][pattern[1]].symbol,
    grid[2][pattern[2]].symbol,
    grid[3][pattern[3]].symbol,
    grid[4][pattern[4]].symbol,
  ];

  let bestSymbol: SymbolId | "MIXED_BAR" | null = null;
  let bestCount = 0;
  let bestMult = 0;

  // 1. Pure WILD match
  let wildLead = 0;
  for (let c = 0; c < 5; c++) {
    if (syms[c] === "WILD") wildLead++;
    else break;
  }
  if (wildLead >= 3) {
    const m = PAYTABLE.WILD[wildLead as 3 | 4 | 5] ?? 0;
    if (m > bestMult) {
      bestMult = m;
      bestSymbol = "WILD";
      bestCount = wildLead;
    }
  }

  // 2. Pure non-Wild symbol match (with WILD substitution; GOLD_COIN does not pay on lines)
  const firstNonWild = syms.find((s) => s !== "WILD");
  if (firstNonWild && firstNonWild !== "GOLD_COIN") {
    let pureCount = 0;
    for (let c = 0; c < 5; c++) {
      if (syms[c] === firstNonWild || syms[c] === "WILD") pureCount++;
      else break;
    }
    if (pureCount >= 2) {
      const m = PAYTABLE[firstNonWild][pureCount as 2 | 3 | 4 | 5] ?? 0;
      if (m > bestMult) {
        bestMult = m;
        bestSymbol = firstNonWild;
        bestCount = pureCount;
      }
    }
  }

  // 3. Mixed Bars ("Any Bar") - only beats pure match if strictly higher
  let barCount = 0;
  for (let c = 0; c < 5; c++) {
    if (syms[c] === "WILD" || BAR_SYMBOLS.has(syms[c])) barCount++;
    else break;
  }
  if (barCount >= 3) {
    const m = MIXED_BAR_PAYS[barCount as 3 | 4 | 5];
    if (m > bestMult) {
      bestMult = m;
      bestSymbol = "MIXED_BAR";
      bestCount = barCount;
    }
  }

  if (!bestSymbol || bestMult <= 0) return null;

  const totalBetCredits = getTotalBetCredits(betMult);
  const winCredits = Math.round(totalBetCredits * bestMult * 100) / 100;
  const winCents = Math.round(winCredits * denomCents * 100) / 100;
  const positions: [number, number][] = [];
  for (let c = 0; c < bestCount; c++) {
    positions.push([c, pattern[c]]);
  }

  return {
    lineIndex,
    symbol: bestSymbol,
    count: bestCount,
    multiplier: bestMult,
    winCredits,
    winCents,
    positions,
  };
}

export function evaluateSpinGrid(
  stops: [number, number, number, number, number],
  grid: ReelCell[][],
  denomCents: DenomCents,
  betMult: BetMultiplier,
  isFreeGames: boolean,
): SpinOutcome {
  const lineWins: LineWin[] = [];
  let totalLineWinCredits = 0;
  let totalLineWinCents = 0;

  for (let i = 0; i < PAYLINES.length; i++) {
    const win = evaluatePayline(grid, i, denomCents, betMult);
    if (win) {
      lineWins.push(win);
      totalLineWinCredits += win.winCredits;
      totalLineWinCents += win.winCents;
    }
  }

  totalLineWinCredits = Math.round(totalLineWinCredits * 100) / 100;
  totalLineWinCents = Math.round(totalLineWinCents * 100) / 100;

  let wildCount = 0;
  let goldBallCount = 0;
  let wildsFirst3 = 0;
  let ballsFirst3 = 0;
  let wildsFirst4 = 0;
  let ballsFirst4 = 0;

  for (let col = 0; col < 5; col++) {
    for (let row = 0; row < 3; row++) {
      const cell = grid[col][row];
      if (cell.symbol === "WILD") {
        wildCount++;
        if (col < 3) wildsFirst3++;
        if (col < 4) wildsFirst4++;
      }
      if (cell.hasGoldBall) {
        goldBallCount++;
        if (col < 3) ballsFirst3++;
        if (col < 4) ballsFirst4++;
      }
    }
  }

  const threshold = getHoldSpinThreshold(denomCents);
  const freeGamesAwarded = getFreeGamesAward(wildCount, isFreeGames);
  const triggersHoldAndSpin = goldBallCount >= threshold;

  // Reel anticipation slow-down on R4/R5 when R1-R3 already have 2+ Wilds or 4+ Gold Balls
  const r4Anticipation = wildsFirst3 >= 2 || ballsFirst3 >= 4;
  const r5Anticipation = wildsFirst4 >= 2 || ballsFirst4 >= 4;

  return {
    stops,
    grid,
    lineWins,
    totalLineWinCredits,
    totalLineWinCents,
    wildCount,
    goldBallCount,
    freeGamesAwarded,
    triggersHoldAndSpin,
    anticipationReels: [false, false, false, r4Anticipation, r5Anticipation],
  };
}

export function performSpin(
  denomCents: DenomCents,
  betMult: BetMultiplier,
  isFreeGames: boolean,
): SpinOutcome {
  const stops = spinReelStops();
  const grid = buildGridFromStops(stops, isFreeGames);
  return evaluateSpinGrid(stops, grid, denomCents, betMult, isFreeGames);
}

/** Force specific outcomes for the Debug/Dev Tools panel */
export function buildForcedSpin(
  forceType: "WILDS_3" | "WILDS_4" | "WILDS_5" | "BALLS_5" | "BALLS_6" | "BLACKOUT_15",
  denomCents: DenomCents,
  betMult: BetMultiplier,
  isFreeGames: boolean,
): SpinOutcome {
  const stops = spinReelStops();
  const grid = buildGridFromStops(stops, isFreeGames);

  if (forceType === "WILDS_3" || forceType === "WILDS_4" || forceType === "WILDS_5") {
    const targetWilds = forceType === "WILDS_3" ? 3 : forceType === "WILDS_4" ? 4 : 5;
    // Clear existing wilds first so count is exact
    for (let c = 0; c < 5; c++) {
      for (let r = 0; r < 3; r++) {
        if (grid[c][r].symbol === "WILD") {
          grid[c][r] = { symbol: "LEMON", hasGoldBall: false };
        }
      }
    }
    for (let c = 0; c < targetWilds; c++) {
      const r = c % 3;
      grid[c][r] = { symbol: "WILD", hasGoldBall: isFreeGames };
    }
  } else if (forceType === "BALLS_5" || forceType === "BALLS_6" || forceType === "BLACKOUT_15") {
    const targetBalls =
      forceType === "BALLS_5" ? 5 : forceType === "BALLS_6" ? 6 : 15;
    // Clear existing Golden Coins / Free-Game Wilds first so count is exact
    for (let c = 0; c < 5; c++) {
      for (let r = 0; r < 3; r++) {
        if (grid[c][r].symbol === "GOLD_COIN" || grid[c][r].symbol === "WILD") {
          grid[c][r] = { symbol: "RED7", hasGoldBall: false };
        } else {
          grid[c][r].hasGoldBall = false;
        }
      }
    }
    // Place targetBalls standalone GOLD_COIN icons across cells
    const coords: [number, number][] = [];
    for (let c = 0; c < 5; c++) {
      for (let r = 0; r < 3; r++) coords.push([c, r]);
    }
    if (targetBalls < 15) {
      // Shuffle coordinates
      for (let i = coords.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [coords[i], coords[j]] = [coords[j], coords[i]];
      }
    }
    for (let i = 0; i < targetBalls; i++) {
      const [c, r] = coords[i];
      grid[c][r] = { symbol: "GOLD_COIN", hasGoldBall: true };
    }
  }

  return evaluateSpinGrid(stops, grid, denomCents, betMult, isFreeGames);
}

/** Run one Hold & Spin respin step on unlocked coordinates, spinning each space's dynamic prize reel */
export function runHoldAndSpinStep(
  locked: boolean[][],
  topMatrix?: TopPrizeCell[][],
  prizeReels?: SpacePrizeReel[][],
): {
  newBalls: [number, number][];
  nextLocked: boolean[][];
  nextTopMatrix: TopPrizeCell[][] | undefined;
  totalLocked: number;
} {
  let currentlyLocked = 0;
  let majorAlreadyLocked = false;
  let minorAlreadyLocked = false;
  let miniAlreadyLocked = false;
  for (let c = 0; c < 5; c++) {
    for (let r = 0; r < 3; r++) {
      if (locked[c][r]) {
        currentlyLocked++;
        const kind = topMatrix?.[c]?.[r]?.kind;
        if (kind === "MAJOR") majorAlreadyLocked = true;
        else if (kind === "MINOR") minorAlreadyLocked = true;
        else if (kind === "MINI") miniAlreadyLocked = true;
      }
    }
  }

  const nextLocked = locked.map((col) => [...col]);
  const nextTopMatrix = topMatrix ? topMatrix.map((col) => [...col]) : undefined;
  const newBalls: [number, number][] = [];
  const unlockedCount = 15 - currentlyLocked;
  if (unlockedCount <= 0) {
    return { newBalls, nextLocked, nextTopMatrix, totalLocked: currentlyLocked };
  }

  // Per-unlocked-cell probability of landing a Gold Ball: 18% (dropping to 12% once 12+ spots locked)
  const perCellChance =
    currentlyLocked >= 12 ? HOLD_SPIN_BALL_CHANCE_HIGH : HOLD_SPIN_BALL_CHANCE;

  for (let c = 0; c < 5; c++) {
    for (let r = 0; r < 3; r++) {
      if (!nextLocked[c][r]) {
        if (Math.random() < perCellChance) {
          nextLocked[c][r] = true;
          currentlyLocked++;
          newBalls.push([c, r]);
          if (nextTopMatrix && prizeReels && prizeReels[c]?.[r]?.length) {
            const strip = prizeReels[c][r];
            const eligible = strip.filter((cell) => {
              if (cell.kind === "MAJOR" && majorAlreadyLocked) return false;
              if (cell.kind === "MINOR" && minorAlreadyLocked) return false;
              if (cell.kind === "MINI" && miniAlreadyLocked) return false;
              return true;
            });
            const pool = eligible.length > 0 ? eligible : strip;
            const landed = pool[Math.floor(Math.random() * pool.length)];
            nextTopMatrix[c][r] = landed;
            if (landed.kind === "MAJOR") majorAlreadyLocked = true;
            else if (landed.kind === "MINOR") minorAlreadyLocked = true;
            else if (landed.kind === "MINI") miniAlreadyLocked = true;
          }
        }
      }
    }
  }

  return { newBalls, nextLocked, nextTopMatrix, totalLocked: currentlyLocked };
}

export function calculateHoldAndSpinPayout(
  locked: boolean[][],
  topMatrix: TopPrizeCell[][],
  denomCents: DenomCents,
  progressives: ProgressiveState,
): {
  totalCents: number;
  wonGrand: boolean;
  wonMajor: boolean;
  lockedCount: number;
  nextProgressives: ProgressiveState;
} {
  let totalCents = 0;
  let wonMajor = false;
  let lockedCount = 0;

  for (let c = 0; c < 5; c++) {
    for (let r = 0; r < 3; r++) {
      if (locked[c][r]) {
        lockedCount++;
        const cell = topMatrix[c][r];
        if (cell.kind === "MAJOR") {
          totalCents += progressives.majorCents;
          wonMajor = true;
        } else if (cell.kind === "MINOR") {
          totalCents += getMinorCents(denomCents);
        } else if (cell.kind === "MINI") {
          totalCents += getMiniCents(denomCents);
        } else {
          totalCents += cell.credits * denomCents;
        }
      }
    }
  }

  const wonGrand = lockedCount === 15;
  if (wonGrand) {
    totalCents += progressives.grandCents;
  }

  const nextProgressives: ProgressiveState = {
    grandCents: wonGrand ? GRAND_SEED_CENTS : progressives.grandCents,
    majorCents: wonMajor ? MAJOR_SEED_CENTS : progressives.majorCents,
  };

  return {
    totalCents: Math.round(totalCents * 100) / 100,
    wonGrand,
    wonMajor,
    lockedCount,
    nextProgressives,
  };
}

/** Headless full Hold & Spin resolver (used by 1,000-spin simulator) */
function resolveHoldAndSpinHeadless(
  grid: ReelCell[][],
  topMatrix: TopPrizeCell[][],
  denomCents: DenomCents,
  betMult: BetMultiplier,
  progressives: ProgressiveState,
): { totalCents: number; nextProgressives: ProgressiveState } {
  let locked: boolean[][] = Array.from({ length: 5 }, (_, c) =>
    Array.from({ length: 3 }, (_, r) => grid[c][r].hasGoldBall),
  );
  let activeMatrix = topMatrix.map((col) => [...col]);
  const prizeReels = generateDynamicSpacePrizeReels(betMult, locked, activeMatrix);
  let lockedCount = 0;
  for (let c = 0; c < 5; c++) {
    for (let r = 0; r < 3; r++) {
      if (locked[c][r]) lockedCount++;
    }
  }

  let respins = 3;
  while (respins > 0 && lockedCount < 15) {
    const step = runHoldAndSpinStep(locked, activeMatrix, prizeReels);
    locked = step.nextLocked;
    if (step.nextTopMatrix) {
      activeMatrix = step.nextTopMatrix;
    }
    lockedCount = step.totalLocked;
    if (step.newBalls.length > 0) {
      respins = 3;
    } else {
      respins--;
    }
  }

  const res = calculateHoldAndSpinPayout(locked, activeMatrix, denomCents, progressives);
  return { totalCents: res.totalCents, nextProgressives: res.nextProgressives };
}

/**
 * Headlessly simulate N full rounds (including Base, Hold & Spin, and Free Games with retriggers)
 * to verify live RTP (~94%) and update stats/balance/progressives.
 */
export function simulateSpinsHeadless(
  count: number,
  denomCents: DenomCents,
  betMult: BetMultiplier,
  initialProgressives: ProgressiveState,
  initialStats: SpinStats,
): {
  stats: SpinStats;
  progressives: ProgressiveState;
  netCents: number;
  simWageredCents: number;
  simWonCents: number;
  simRtpPercent: number;
} {
  const stats: SpinStats = { ...initialStats };
  let progressives: ProgressiveState = { ...initialProgressives };
  const betCents = getTotalBetCents(denomCents, betMult);
  let simWageredCents = 0;
  let simWonCents = 0;

  for (let i = 0; i < count; i++) {
    stats.totalSpins += 1;
    stats.totalWageredCents += betCents;
    simWageredCents += betCents;

    // Progressive contributions
    progressives = {
      grandCents: progressives.grandCents + betCents * GRAND_CONTRIBUTION_RATE,
      majorCents: progressives.majorCents + betCents * MAJOR_CONTRIBUTION_RATE,
    };

    const topMatrix = generateTopMatrix(betMult);
    const outcome = performSpin(denomCents, betMult, false);
    let roundWinCents = outcome.totalLineWinCents;

    if (outcome.totalLineWinCents > 0) {
      stats.baseWinningSpins += 1;
      stats.baseWonCents += outcome.totalLineWinCents;
    }

    // Hold & Spin from base
    if (outcome.triggersHoldAndSpin) {
      stats.holdAndSpinTriggers += 1;
      const hs = resolveHoldAndSpinHeadless(
        outcome.grid,
        topMatrix,
        denomCents,
        betMult,
        progressives,
      );
      progressives = hs.nextProgressives;
      stats.holdAndSpinWonCents += hs.totalCents;
      roundWinCents += hs.totalCents;
    }

    // Free Games from base
    if (outcome.freeGamesAwarded > 0) {
      stats.freeGamesTriggers += 1;
      let remaining = outcome.freeGamesAwarded;
      let fgTotal = 0;
      let safety = 0;
      while (remaining > 0 && safety < 200) {
        remaining--;
        safety++;
        const fgMatrix = generateTopMatrix(betMult);
        const fgOutcome = performSpin(denomCents, betMult, true);
        fgTotal += fgOutcome.totalLineWinCents;

        if (fgOutcome.freeGamesAwarded > 0) {
          remaining += fgOutcome.freeGamesAwarded;
        }
        if (fgOutcome.triggersHoldAndSpin) {
          stats.holdAndSpinTriggers += 1;
          const hs = resolveHoldAndSpinHeadless(
            fgOutcome.grid,
            fgMatrix,
            denomCents,
            betMult,
            progressives,
          );
          progressives = hs.nextProgressives;
          stats.holdAndSpinWonCents += hs.totalCents;
          roundWinCents += hs.totalCents;
        }
      }
      stats.freeGamesWonCents += fgTotal;
      roundWinCents += fgTotal;
    }

    stats.totalWonCents += roundWinCents;
    simWonCents += roundWinCents;
    if (roundWinCents > stats.biggestWinCents) {
      stats.biggestWinCents = roundWinCents;
    }
  }

  return {
    stats,
    progressives,
    netCents: Math.round((simWonCents - simWageredCents) * 100) / 100,
    simWageredCents,
    simWonCents,
    simRtpPercent: simWageredCents > 0 ? (simWonCents / simWageredCents) * 100 : 0,
  };
}

export function formatMoney(cents: number): string {
  const dollars = cents / 100;
  return dollars.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

export function formatCredits(credits: number): string {
  const rounded = Math.round(credits * 10) / 10;
  return Number.isInteger(rounded)
    ? rounded.toLocaleString("en-US")
    : rounded.toLocaleString("en-US", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
}

export function formatAmount(
  cents: number,
  denomCents: DenomCents,
  displayMode: "DOLLARS" | "CREDITS",
): string {
  if (displayMode === "DOLLARS") {
    return formatMoney(cents);
  }
  return `${formatCredits(cents / denomCents)} CR`;
}
