export type SymbolId =
  | "WILD"
  | "GOLD_COIN"
  | "RED7"
  | "BLUE7BAR"
  | "BAR3"
  | "BAR2"
  | "BAR1"
  | "WATERMELON"
  | "PLUM"
  | "ORANGE"
  | "LEMON";

export type DenomCents = 1 | 2 | 5 | 10;
export type BetMultiplier = 1 | 2 | 3 | 5 | 10;

export const DENOMINATIONS: readonly DenomCents[] = [1, 2, 5, 10];
export const BET_MULTIPLIERS: readonly BetMultiplier[] = [1, 2, 3, 5, 10];
export const BASE_CREDITS_PER_BET = 50; // 30 paylines, 50-credit base bet at 1x
export const STARTING_BALANCE_CENTS = 100_000; // $1,000.00
export const GRAND_SEED_CENTS = 1_000_000; // $10,000.00
export const MAJOR_SEED_CENTS = 50_000; // $500.00
export const GRAND_CONTRIBUTION_RATE = 0.015; // 1.5%
export const MAJOR_CONTRIBUTION_RATE = 0.01; // 1.0%

export const SEVEN_SYMBOLS: ReadonlySet<SymbolId> = new Set(["RED7", "BLUE7BAR"]);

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

// 1x Multiplier Credits Paytable (Left-to-Right; scales linearly with betMult)
// Only WILD / Free Games pays for 2-of-a-kind; all other symbols require 3+.
export const PAYTABLE: Record<SymbolId, Partial<Record<2 | 3 | 4 | 5, number>>> = {
  WILD: { 2: 15, 3: 250, 4: 625, 5: 2250 },
  GOLD_COIN: {},
  RED7: { 3: 100, 4: 250, 5: 900 },
  BLUE7BAR: { 3: 50, 4: 125, 5: 450 },
  BAR3: { 3: 30, 4: 75, 5: 270 },
  BAR2: { 3: 20, 4: 50, 5: 180 },
  BAR1: { 3: 15, 4: 40, 5: 135 },
  WATERMELON: { 3: 15, 4: 40, 5: 135 },
  PLUM: { 3: 10, 4: 25, 5: 90 },
  ORANGE: { 3: 5, 4: 15, 5: 50 },
  LEMON: { 3: 5, 4: 15, 5: 50 },
};

export const MIXED_7_PAYS: Record<3 | 4 | 5, number> = {
  3: 25,
  4: 65,
  5: 225,
};

export const MIXED_BAR_PAYS: Record<3 | 4 | 5, number> = {
  3: 5,
  4: 15,
  5: 45,
};

export const SYMBOL_LABELS: Record<SymbolId | "MIXED_7" | "MIXED_BAR", string> = {
  WILD: "Wild / Free Games",
  GOLD_COIN: "Bonus Sphere",
  RED7: "Red 7",
  BLUE7BAR: "7 w/ Bar",
  MIXED_7: "Mixed 7s",
  BAR3: "3-Bar",
  BAR2: "2-Bar",
  BAR1: "1-Bar",
  MIXED_BAR: "Mixed Bars",
  WATERMELON: "Watermelon",
  PLUM: "Plum",
  ORANGE: "Orange",
  LEMON: "Blue Grapes",
};

/**
 * Two casino RTP virtual reel-strip tables:
 * - LOW_DENOM (1c & 2c): tighter base reels & bonus triggers -> ~89.5% RTP
 * - HIGH_DENOM (5c & 10c): looser base reels & bonus triggers -> ~93.5% RTP
 */
const REEL_STRIPS_LOW_DENOM: readonly (readonly SymbolId[])[] = [
  // Reel 1 (52 stops: 1 WILD, 1 stack of 3 consecutive GOLD_COIN -> ~89.25% RTP)
  [
    "WILD",
    "LEMON", "GOLD_COIN", "GOLD_COIN", "GOLD_COIN",
    "RED7", "RED7", "RED7", "ORANGE", "LEMON",
    "BAR3", "BAR3", "BAR3", "ORANGE", "PLUM",
    "LEMON", "ORANGE", "BAR1", "BAR1", "PLUM",
    "RED7", "RED7", "LEMON", "WATERMELON", "ORANGE",
    "BLUE7BAR", "BLUE7BAR", "PLUM", "LEMON", "ORANGE",
    "PLUM", "LEMON", "ORANGE", "BAR2", "BAR2",
    "WATERMELON", "ORANGE", "LEMON", "BAR3", "LEMON",
    "BAR1", "BAR1", "ORANGE", "WATERMELON", "PLUM",
    "PLUM", "RED7", "RED7", "LEMON", "PLUM",
    "ORANGE", "LEMON",
  ],
  // Reel 2 (52 stops: 2 WILDs, 1 stack of 3 consecutive GOLD_COIN)
  [
    "WILD",
    "ORANGE", "GOLD_COIN", "GOLD_COIN", "GOLD_COIN",
    "BAR2", "BAR2", "PLUM", "ORANGE", "LEMON",
    "RED7", "RED7", "RED7", "PLUM", "PLUM",
    "LEMON", "ORANGE", "BAR1", "BAR1", "WATERMELON",
    "RED7", "RED7", "ORANGE", "LEMON", "PLUM",
    "WILD", "PLUM", "ORANGE", "LEMON", "WATERMELON",
    "BLUE7BAR", "BLUE7BAR", "LEMON", "ORANGE", "PLUM",
    "LEMON", "ORANGE", "PLUM", "BAR3", "BAR3",
    "LEMON", "ORANGE", "PLUM", "WATERMELON", "LEMON",
    "PLUM", "RED7", "ORANGE", "PLUM", "LEMON",
    "ORANGE", "WATERMELON",
  ],
  // Reel 3 (52 stops: 2 WILDs, 1 stack of 3 consecutive GOLD_COIN)
  [
    "WILD",
    "PLUM", "GOLD_COIN", "GOLD_COIN", "GOLD_COIN",
    "BAR3", "BAR3", "LEMON", "PLUM", "ORANGE",
    "BAR1", "BAR1", "WATERMELON", "LEMON", "LEMON",
    "ORANGE", "PLUM", "RED7", "RED7", "RED7",
    "BAR2", "BAR2", "PLUM", "ORANGE", "WATERMELON",
    "WILD", "LEMON", "PLUM", "ORANGE", "WATERMELON",
    "BAR2", "BAR2", "ORANGE", "LEMON", "PLUM",
    "ORANGE", "PLUM", "LEMON", "BLUE7BAR", "BLUE7BAR",
    "ORANGE", "PLUM", "LEMON", "WATERMELON", "ORANGE",
    "LEMON", "RED7", "LEMON", "PLUM", "ORANGE",
    "PLUM", "WATERMELON",
  ],
  // Reel 4 (52 stops: 2 WILDs, 1 stack of 3 consecutive GOLD_COIN)
  [
    "WILD",
    "LEMON", "GOLD_COIN", "GOLD_COIN", "GOLD_COIN",
    "BLUE7BAR", "BLUE7BAR", "ORANGE", "LEMON", "PLUM",
    "BAR2", "BAR2", "PLUM", "ORANGE", "ORANGE",
    "LEMON", "WATERMELON", "BAR3", "BAR3", "PLUM",
    "RED7", "RED7", "LEMON", "ORANGE", "PLUM",
    "WILD", "ORANGE", "LEMON", "WATERMELON", "PLUM",
    "RED7", "RED7", "RED7", "ORANGE", "LEMON",
    "PLUM", "LEMON", "ORANGE", "BAR1", "BAR1",
    "PLUM", "LEMON", "ORANGE", "WATERMELON", "PLUM",
    "ORANGE", "RED7", "ORANGE", "LEMON", "PLUM",
    "PLUM", "ORANGE",
  ],
  // Reel 5 (52 stops: 1 WILD, 1 stack of 3 consecutive GOLD_COIN)
  [
    "WILD",
    "ORANGE", "GOLD_COIN", "GOLD_COIN", "GOLD_COIN",
    "RED7", "RED7", "RED7", "LEMON", "WATERMELON",
    "BAR1", "BAR1", "PLUM", "LEMON", "LEMON",
    "ORANGE", "PLUM", "BAR3", "BAR3", "WATERMELON",
    "BAR2", "BAR2", "ORANGE", "LEMON", "PLUM",
    "BLUE7BAR", "BLUE7BAR", "ORANGE", "PLUM", "LEMON",
    "LEMON", "PLUM", "ORANGE", "BAR2", "BAR2",
    "WATERMELON", "ORANGE", "LEMON", "BAR1", "ORANGE",
    "BAR1", "BAR1", "LEMON", "WATERMELON", "PLUM",
    "ORANGE", "RED7", "LEMON", "PLUM", "ORANGE",
    "LEMON", "PLUM",
  ],
];

const REEL_STRIPS_HIGH_DENOM: readonly (readonly SymbolId[])[] = [
  // Reel 1 (62 stops: 1 WILD, 1 stack of 3 consecutive GOLD_COIN -> ~93.25% RTP)
  [
    "WILD",
    "LEMON", "GOLD_COIN", "GOLD_COIN", "GOLD_COIN",
    "RED7", "RED7", "RED7", "ORANGE", "LEMON",
    "BAR3", "BAR3", "BAR3", "ORANGE", "PLUM",
    "LEMON", "ORANGE", "BAR1", "BAR1", "PLUM",
    "RED7", "RED7", "LEMON", "WATERMELON", "ORANGE",
    "BLUE7BAR", "BLUE7BAR", "BLUE7BAR", "LEMON", "PLUM",
    "PLUM", "BAR2", "BAR2", "WATERMELON", "ORANGE",
    "LEMON", "PLUM", "BAR3", "BAR3", "LEMON",
    "BAR1", "BAR1", "ORANGE", "WATERMELON", "PLUM",
    "ORANGE", "RED7", "RED7", "LEMON", "PLUM",
    "ORANGE", "WATERMELON", "LEMON", "PLUM", "ORANGE", "LEMON",
    "PLUM", "ORANGE", "LEMON", "WATERMELON", "PLUM", "ORANGE",
  ],
  // Reel 2 (63 stops: 2 WILDs, 1 stack of 3 consecutive GOLD_COIN)
  [
    "WILD",
    "ORANGE", "GOLD_COIN", "GOLD_COIN", "GOLD_COIN",
    "BAR2", "BAR2", "BAR2", "ORANGE", "LEMON",
    "RED7", "RED7", "RED7", "PLUM", "PLUM",
    "LEMON", "ORANGE", "BAR1", "BAR1", "WATERMELON",
    "RED7", "RED7", "ORANGE", "LEMON", "PLUM",
    "WILD", "PLUM", "ORANGE", "LEMON", "LEMON",
    "BLUE7BAR", "BLUE7BAR", "BLUE7BAR", "LEMON", "ORANGE",
    "BAR3", "BAR3", "WATERMELON", "BAR2", "PLUM",
    "LEMON", "ORANGE", "PLUM", "WATERMELON", "LEMON",
    "ORANGE", "RED7", "RED7", "PLUM", "LEMON",
    "WATERMELON", "ORANGE", "PLUM", "LEMON", "ORANGE", "PLUM", "LEMON",
    "ORANGE", "PLUM", "LEMON", "WATERMELON", "ORANGE", "PLUM",
  ],
  // Reel 3 (62 stops: 2 WILDs, 1 stack of 3 consecutive GOLD_COIN)
  [
    "WILD",
    "PLUM", "GOLD_COIN", "GOLD_COIN", "GOLD_COIN",
    "BAR3", "BAR3", "BAR3", "PLUM", "ORANGE",
    "BAR1", "BAR1", "WATERMELON", "LEMON", "LEMON",
    "ORANGE", "PLUM", "RED7", "RED7", "RED7",
    "BAR2", "BAR2", "PLUM", "ORANGE", "WATERMELON",
    "WILD", "LEMON", "PLUM", "ORANGE", "PLUM",
    "BAR2", "BAR2", "ORANGE", "LEMON", "PLUM",
    "BLUE7BAR", "BLUE7BAR", "BLUE7BAR", "BAR1", "LEMON",
    "ORANGE", "PLUM", "LEMON", "WATERMELON", "ORANGE",
    "PLUM", "RED7", "RED7", "PLUM", "ORANGE",
    "WATERMELON", "LEMON", "PLUM", "ORANGE", "LEMON", "PLUM",
    "LEMON", "PLUM", "ORANGE", "WATERMELON", "LEMON", "PLUM",
  ],
  // Reel 4 (63 stops: 2 WILDs, 1 stack of 3 consecutive GOLD_COIN)
  [
    "WILD",
    "LEMON", "GOLD_COIN", "GOLD_COIN", "GOLD_COIN",
    "BLUE7BAR", "BLUE7BAR", "BLUE7BAR", "ORANGE", "LEMON",
    "BAR2", "BAR2", "PLUM", "ORANGE", "ORANGE",
    "LEMON", "WATERMELON", "BAR3", "BAR3", "PLUM",
    "RED7", "RED7", "LEMON", "ORANGE", "PLUM",
    "WILD", "ORANGE", "LEMON", "WATERMELON", "LEMON",
    "RED7", "RED7", "RED7", "ORANGE", "LEMON",
    "BAR1", "BAR1", "WATERMELON", "BAR2", "ORANGE",
    "PLUM", "LEMON", "ORANGE", "WATERMELON", "PLUM",
    "LEMON", "RED7", "RED7", "LEMON", "PLUM",
    "ORANGE", "WATERMELON", "LEMON", "PLUM", "ORANGE", "LEMON", "PLUM",
    "LEMON", "ORANGE", "PLUM", "WATERMELON", "LEMON", "ORANGE",
  ],
  // Reel 5 (62 stops: 1 WILD, 1 stack of 3 consecutive GOLD_COIN)
  [
    "WILD",
    "ORANGE", "GOLD_COIN", "GOLD_COIN", "GOLD_COIN",
    "RED7", "RED7", "RED7", "LEMON", "WATERMELON",
    "BAR1", "BAR1", "PLUM", "LEMON", "LEMON",
    "ORANGE", "PLUM", "BAR3", "BAR3", "WATERMELON",
    "BAR2", "BAR2", "ORANGE", "LEMON", "PLUM",
    "BLUE7BAR", "BLUE7BAR", "BLUE7BAR", "ORANGE", "PLUM",
    "PLUM", "BAR2", "BAR2", "WATERMELON", "ORANGE",
    "LEMON", "PLUM", "BAR3", "BAR1", "ORANGE",
    "BAR1", "BAR1", "LEMON", "WATERMELON", "PLUM",
    "ORANGE", "RED7", "RED7", "PLUM", "ORANGE",
    "WATERMELON", "LEMON", "PLUM", "ORANGE", "LEMON", "PLUM",
    "ORANGE", "LEMON", "PLUM", "WATERMELON", "ORANGE", "LEMON",
  ],
];

export const REEL_STRIPS = REEL_STRIPS_HIGH_DENOM;

function getReelStripsForDenom(denomCents: DenomCents): readonly (readonly SymbolId[])[] {
  return denomCents >= 5 ? REEL_STRIPS_HIGH_DENOM : REEL_STRIPS_LOW_DENOM;
}

export type PrizeKind = "SMALL" | "MEDIUM" | "HIGH" | "MINI" | "MINOR" | "MAJOR";

export interface TopPrizeCell {
  kind: PrizeKind;
  /** Locked credits value for credit spheres/MINI/MINOR; 0 for MAJOR (uses live progressive) */
  credits: number;
  label: string;
  /** Optional bet multiple (0.5..100) for credit spheres */
  betMultiple?: number;
}

/** Dynamically generated mini prize reel for a single Top Prize Matrix space (Bonus Spheres + blank black stops) */
export type SpacePrizeReel = (TopPrizeCell | null)[];

export const PRIZE_REEL_STOPS = 12;

export interface ReelCell {
  symbol: SymbolId;
  hasGoldBall: boolean;
}

export interface LineWin {
  lineIndex: number; // 0-based (0..29)
  symbol: SymbolId | "MIXED_7" | "MIXED_BAR";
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

// Fixed jackpot credit values (independent of bet multiplier; all 4 denominations)
export const MINI_CREDITS = 1_000;
export const MINOR_CREDITS = 5_000;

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
    if (wildCount >= 5) return 38;
    if (wildCount === 4) return 18;
    if (wildCount === 3) return 8;
    if (wildCount === 2) return 5;
    return 0;
  }
  if (wildCount >= 5) return 38;
  if (wildCount === 4) return 18;
  if (wildCount === 3) return 8;
  return 0;
}

/**
 * Top Matrix Bet-Multiple Credit Pools (50-Credit Base Bet * Multiplier M = 1x, 2x, 3x, 5x, 10x):
 *  - 0.5x (5c & 10c ONLY): 25, 50, 75, 125, 250
 *  - 1x..20x (All Denoms): 1x, 1.5x, 2x, 2.5x, 3x, 4x, 5x, 10x, 20x
 *  - 50x & 100x (All Denoms, Max 1 each across all 15 reels): 50x = 2500*M, 100x = 5000*M
 * Strict 1x floor on 1c & 2c (no 0.5x). 5c & 10c roll 0.5x through 100x.
 */
interface BetMultiplePoolEntry {
  betMultiple: number;
  weight: number;
  kind: "SMALL" | "MEDIUM";
}

const POOL_LOW_DENOM_MULTIPLES: readonly BetMultiplePoolEntry[] = [
  { betMultiple: 1, weight: 38, kind: "SMALL" },
  { betMultiple: 1.5, weight: 26, kind: "SMALL" },
  { betMultiple: 2, weight: 18, kind: "SMALL" },
  { betMultiple: 2.5, weight: 11, kind: "SMALL" },
  { betMultiple: 3, weight: 8, kind: "MEDIUM" },
  { betMultiple: 4, weight: 5, kind: "MEDIUM" },
  { betMultiple: 5, weight: 3.2, kind: "MEDIUM" },
  { betMultiple: 10, weight: 1.1, kind: "MEDIUM" },
  { betMultiple: 20, weight: 0.35, kind: "MEDIUM" },
];

const POOL_HIGH_DENOM_MULTIPLES: readonly BetMultiplePoolEntry[] = [
  { betMultiple: 0.5, weight: 46, kind: "SMALL" },
  { betMultiple: 1, weight: 28, kind: "SMALL" },
  { betMultiple: 1.5, weight: 14, kind: "SMALL" },
  { betMultiple: 2, weight: 8, kind: "SMALL" },
  { betMultiple: 2.5, weight: 4.5, kind: "SMALL" },
  { betMultiple: 3, weight: 3, kind: "MEDIUM" },
  { betMultiple: 4, weight: 2, kind: "MEDIUM" },
  { betMultiple: 5, weight: 1.2, kind: "MEDIUM" },
  { betMultiple: 10, weight: 0.4, kind: "MEDIUM" },
  { betMultiple: 20, weight: 0.12, kind: "MEDIUM" },
];

const CAPPED_HIGH_MULTIPLES: readonly { betMultiple: 50 | 100; weight: number }[] = [
  { betMultiple: 50, weight: 16 },
  { betMultiple: 100, weight: 6 },
];

function buildCreditPrizeCell(
  betMultiple: number,
  betMult: BetMultiplier,
  kind: "SMALL" | "MEDIUM" | "HIGH",
): TopPrizeCell {
  const credits = Math.round(BASE_CREDITS_PER_BET * betMult * betMultiple);
  return { kind, credits, label: `${credits}`, betMultiple };
}

function is50xCell(cell: TopPrizeCell | null | undefined, betMult: BetMultiplier): boolean {
  if (!cell) return false;
  return cell.betMultiple === 50 || (cell.kind === "HIGH" && cell.credits === 2500 * betMult);
}

function is100xCell(cell: TopPrizeCell | null | undefined, betMult: BetMultiplier): boolean {
  if (!cell) return false;
  return cell.betMultiple === 100 || (cell.kind === "HIGH" && cell.credits === 5000 * betMult);
}

function rollLowMidCreditCell(denomCents: DenomCents, betMult: BetMultiplier): TopPrizeCell {
  const pool = denomCents >= 5 ? POOL_HIGH_DENOM_MULTIPLES : POOL_LOW_DENOM_MULTIPLES;
  let totalWeight = 0;
  for (const entry of pool) totalWeight += entry.weight;
  let r = Math.random() * totalWeight;
  for (const entry of pool) {
    r -= entry.weight;
    if (r <= 0) {
      return buildCreditPrizeCell(entry.betMultiple, betMult, entry.kind);
    }
  }
  const fallback = pool[0];
  return buildCreditPrizeCell(fallback.betMultiple, betMult, fallback.kind);
}

function rollCappedHighCreditCell(
  betMult: BetMultiplier,
  has50x: boolean,
  has100x: boolean,
): TopPrizeCell | null {
  const available = CAPPED_HIGH_MULTIPLES.filter(
    (e) => (e.betMultiple === 50 && !has50x) || (e.betMultiple === 100 && !has100x),
  );
  if (available.length === 0) return null;
  let totalWeight = 0;
  for (const e of available) totalWeight += e.weight;
  let r = Math.random() * totalWeight;
  for (const e of available) {
    r -= e.weight;
    if (r <= 0) {
      return buildCreditPrizeCell(e.betMultiple, betMult, "HIGH");
    }
  }
  const fb = available[0];
  return buildCreditPrizeCell(fb.betMultiple, betMult, "HIGH");
}

/**
 * Per-1,000 open-spot linear multiplier-scaled weights:
 *   MINI = 12 * M, MINOR = 5 * M, MAJOR = 1 * M, Low/Mid Credits = 200, High (50x/100x) = 3, remainder = Blank
 */
export const OPEN_SPOT_TOTAL_WEIGHT = 1000;
export const OPEN_SPOT_LOW_MID_WEIGHT = 200;
export const OPEN_SPOT_HIGH_WEIGHT = 3;
export const OPEN_SPOT_MINI_BASE = 12;
export const OPEN_SPOT_MINOR_BASE = 5;
export const OPEN_SPOT_MAJOR_BASE = 1;

/**
 * Populate all 15 squares of the Top Prize Matrix (grid[col][row]) for a new spin.
 * Uses 50-credit base bet * M credit pools (1x floor on 1c/2c; 0.5x..100x on 5c/10c).
 * Enforces at most ONE 50x, ONE 100x, ONE MINI, ONE MINOR, and ONE MAJOR across all 15 spots.
 * Never places GRAND in the Top Matrix.
 */
export function generateTopMatrix(
  betMult: BetMultiplier,
  denomCents: DenomCents = 1,
): TopPrizeCell[][] {
  const M = betMult;
  let hasMajor = false;
  let hasMinor = false;
  let hasMini = false;
  let has50x = false;
  let has100x = false;

  // Visit cells in randomized order so special spheres are evenly distributed across all 15 spots
  const flatIndices = Array.from({ length: 15 }, (_, i) => i);
  for (let i = flatIndices.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [flatIndices[i], flatIndices[j]] = [flatIndices[j], flatIndices[i]];
  }

  const cellsByIdx: TopPrizeCell[] = new Array(15);
  for (const idx of flatIndices) {
    const wMajor = hasMajor ? 0 : OPEN_SPOT_MAJOR_BASE * M * 0.165;
    const wMinor = hasMinor ? 0 : OPEN_SPOT_MINOR_BASE * M * 0.165;
    const wMini = hasMini ? 0 : OPEN_SPOT_MINI_BASE * M * 0.165;
    const wHigh = !has50x || !has100x ? OPEN_SPOT_HIGH_WEIGHT : 0;
    const wLowMid = OPEN_SPOT_LOW_MID_WEIGHT;
    const totalW = wMajor + wMinor + wMini + wHigh + wLowMid;

    let r = Math.random() * totalW;
    if (wMajor > 0 && r < wMajor) {
      hasMajor = true;
      cellsByIdx[idx] = { kind: "MAJOR", credits: 0, label: "MAJOR" };
      continue;
    }
    r -= wMajor;
    if (wMinor > 0 && r < wMinor) {
      hasMinor = true;
      cellsByIdx[idx] = { kind: "MINOR", credits: getMinorCredits(), label: "MINOR" };
      continue;
    }
    r -= wMinor;
    if (wMini > 0 && r < wMini) {
      hasMini = true;
      cellsByIdx[idx] = { kind: "MINI", credits: getMiniCredits(), label: "MINI" };
      continue;
    }
    r -= wMini;
    if (wHigh > 0 && r < wHigh) {
      const high = rollCappedHighCreditCell(betMult, has50x, has100x);
      if (high) {
        if (high.betMultiple === 50) has50x = true;
        if (high.betMultiple === 100) has100x = true;
        cellsByIdx[idx] = high;
        continue;
      }
    }
    cellsByIdx[idx] = rollLowMidCreditCell(denomCents, betMult);
  }

  const matrix: TopPrizeCell[][] = [];
  for (let col = 0; col < 5; col++) {
    const column: TopPrizeCell[] = [];
    for (let row = 0; row < 3; row++) {
      column.push(cellsByIdx[col * 3 + row]);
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

export const RTP_MIN_BOUND = 50.0;
export const RTP_MAX_BOUND = 500.0;

export interface RtpRange {
  min: number;
  max: number;
}

export interface RtpSettings {
  lowDenom: RtpRange; // 1c & 2c
  highDenom: RtpRange; // 5c & 10c
}

export const DEFAULT_RTP_SETTINGS: RtpSettings = {
  lowDenom: { min: 88.0, max: 90.5 },
  highDenom: { min: 92.0, max: 94.5 },
};

export function clampRtpRange(range: RtpRange): RtpRange {
  const safeMin = Number.isFinite(range.min) ? range.min : RTP_MIN_BOUND;
  const safeMax = Number.isFinite(range.max) ? range.max : RTP_MAX_BOUND;
  const min = Math.round(Math.min(RTP_MAX_BOUND, Math.max(RTP_MIN_BOUND, safeMin)) * 10) / 10;
  const max = Math.round(Math.min(RTP_MAX_BOUND, Math.max(min, safeMax)) * 10) / 10;
  return { min, max };
}

export function getActiveRtpRange(
  denomCents: DenomCents,
  settings: RtpSettings = DEFAULT_RTP_SETTINGS,
): RtpRange {
  return denomCents >= 5 ? settings.highDenom : settings.lowDenom;
}

export function getTargetRtpPercent(
  denomCents: DenomCents,
  settings: RtpSettings = DEFAULT_RTP_SETTINGS,
): number {
  const range = getActiveRtpRange(denomCents, settings);
  return Math.round(((range.min + range.max) / 2) * 10) / 10;
}

export function getRtpScale(
  denomCents: DenomCents,
  settings: RtpSettings = DEFAULT_RTP_SETTINGS,
): number {
  const baseline = denomCents >= 5 ? 93.25 : 89.25;
  const target = getTargetRtpPercent(denomCents, settings);
  return target / baseline;
}

function getStopRichness(strip: readonly SymbolId[], stop: number): number {
  const len = strip.length;
  let richness = 0;
  for (let row = 0; row < 3; row++) {
    const sym = strip[(stop + row) % len];
    if (sym === "WILD") richness += 1.4;
    else if (sym === "RED7") richness += 0.65;
    else if (sym === "GOLD_COIN") richness += 0.55;
    else if (sym === "BLUE7BAR") richness += 0.45;
    else if (sym === "BAR3") richness += 0.3;
    else if (sym === "BAR2" || sym === "BAR1") richness += 0.15;
  }
  return richness;
}

function pickWeightedStop(strip: readonly SymbolId[], rtpScale: number): number {
  const len = strip.length;
  if (Math.abs(rtpScale - 1) < 0.005) {
    return Math.floor(Math.random() * len);
  }
  let totalWeight = 0;
  const weights: number[] = new Array(len);
  const boostFactor = rtpScale > 1 ? Math.pow(rtpScale - 1, 0.85) * 1.65 : 0;
  const tightenFactor = rtpScale < 1 ? (1 - rtpScale) * 0.55 : 0;

  for (let s = 0; s < len; s++) {
    const richness = getStopRichness(strip, s);
    const w =
      rtpScale > 1
        ? 1 + richness * boostFactor
        : Math.max(0.08, 1 - richness * tightenFactor);
    weights[s] = w;
    totalWeight += w;
  }

  let roll = Math.random() * totalWeight;
  for (let s = 0; s < len; s++) {
    roll -= weights[s];
    if (roll <= 0) return s;
  }
  return len - 1;
}

export function spinReelStops(
  denomCents: DenomCents = 5,
  rtpSettings: RtpSettings = DEFAULT_RTP_SETTINGS,
): [number, number, number, number, number] {
  const strips = getReelStripsForDenom(denomCents);
  const rtpScale = getRtpScale(denomCents, rtpSettings);
  return [
    pickWeightedStop(strips[0], rtpScale),
    pickWeightedStop(strips[1], rtpScale),
    pickWeightedStop(strips[2], rtpScale),
    pickWeightedStop(strips[3], rtpScale),
    pickWeightedStop(strips[4], rtpScale),
  ];
}

/**
 * Dynamically generate 15 independent virtual reel strips (1 per square cell)
 * containing Bonus Spheres AND blank black stops (`null`) whenever a Top Matrix bonus starts.
 * Enforces across all 15 reels combined (including locked triggering spaces):
 *  - At most ONE 50x sphere
 *  - At most ONE 100x sphere
 *  - At most ONE MINI (1000 cr), ONE MINOR (5000 cr), ONE MAJOR ($500.00+ progressive)
 *  - Never places GRAND in the Top Matrix
 */
export function generateDynamicSpacePrizeReels(
  betMult: BetMultiplier,
  locked: boolean[][],
  currentTopMatrix: TopPrizeCell[][],
  denomCents: DenomCents = 1,
): SpacePrizeReel[][] {
  let boardHasMajor = false;
  let boardHasMinor = false;
  let boardHasMini = false;
  let boardHas50x = false;
  let boardHas100x = false;

  const unlockedCoords: [number, number][] = [];
  for (let c = 0; c < 5; c++) {
    for (let r = 0; r < 3; r++) {
      if (locked[c][r]) {
        const cell = currentTopMatrix[c][r];
        if (cell?.kind === "MAJOR") boardHasMajor = true;
        else if (cell?.kind === "MINOR") boardHasMinor = true;
        else if (cell?.kind === "MINI") boardHasMini = true;
        else if (is50xCell(cell, betMult)) boardHas50x = true;
        else if (is100xCell(cell, betMult)) boardHas100x = true;
      } else {
        unlockedCoords.push([c, r]);
      }
    }
  }

  const M = betMult;
  const specialsByCoord = new Map<string, TopPrizeCell[]>();
  const assignToRandomUnlocked = (chance: number, cell: TopPrizeCell) => {
    if (unlockedCoords.length === 0) return;
    if (Math.random() >= Math.min(0.95, chance)) return;
    const [c, r] = unlockedCoords[Math.floor(Math.random() * unlockedCoords.length)];
    const key = `${c}-${r}`;
    const list = specialsByCoord.get(key) ?? [];
    list.push(cell);
    specialsByCoord.set(key, list);
  };

  if (!boardHasMajor) {
    assignToRandomUnlocked(0.08 * M, { kind: "MAJOR", credits: 0, label: "MAJOR" });
  }
  if (!boardHasMinor) {
    assignToRandomUnlocked(0.16 * M, {
      kind: "MINOR",
      credits: getMinorCredits(),
      label: "MINOR",
    });
  }
  if (!boardHasMini) {
    assignToRandomUnlocked(0.28 * M, {
      kind: "MINI",
      credits: getMiniCredits(),
      label: "MINI",
    });
  }
  if (!boardHas50x) {
    assignToRandomUnlocked(0.22, buildCreditPrizeCell(50, betMult, "HIGH"));
  }
  if (!boardHas100x) {
    assignToRandomUnlocked(0.12, buildCreditPrizeCell(100, betMult, "HIGH"));
  }

  const reels: SpacePrizeReel[][] = [];
  for (let col = 0; col < 5; col++) {
    const colReels: SpacePrizeReel[] = [];
    for (let row = 0; row < 3; row++) {
      const strip: (TopPrizeCell | null)[] = [];
      if (locked[col][row]) {
        strip.push(currentTopMatrix[col][row]);
      } else {
        const assigned = specialsByCoord.get(`${col}-${row}`);
        if (assigned) {
          for (const item of assigned) {
            strip.push(item);
          }
        }
        // Populate remaining stops with ~5 Bonus Spheres and ~7 blank black stops (null)
        const targetSpheres = 5;
        while (strip.length < targetSpheres) {
          strip.push(rollLowMidCreditCell(denomCents, betMult));
        }
        while (strip.length < PRIZE_REEL_STOPS) {
          strip.push(null);
        }
        // Fisher-Yates shuffle each independent reel strip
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
  denomCents: DenomCents = 5,
): ReelCell[][] {
  const strips = getReelStripsForDenom(denomCents);
  const grid: ReelCell[][] = [];
  for (let col = 0; col < 5; col++) {
    const strip = strips[col];
    const len = strip.length;
    const stop = stops[col];
    const column: ReelCell[] = [];
    for (let row = 0; row < 3; row++) {
      const symbol = strip[(stop + row) % len];
      // Bonus Spheres are their own standalone icon on the reel.
      // During Free Games, Wilds also trigger a winning sphere in the Top Matrix (no badge on Wild icon).
      const hasGoldBall = symbol === "GOLD_COIN" || (symbol === "WILD" && isFreeGames);
      column.push({ symbol, hasGoldBall });
    }
    grid.push(column);
  }
  return grid;
}

/**
 * Evaluate a single payline left-to-right.
 * Awards only the highest credit win per line across:
 *   1. Pure WILD (pays 2x, 3x, 4x, 5x — only symbol with 2-of-a-kind)
 *   2. Pure symbol match with WILD substitution (3x, 4x, 5x)
 *   3. Mixed 7s (Red 7, 7 w/ Bar, Wilds — 3x, 4x, 5x)
 *   4. Mixed Bars (1-Bar, 2-Bar, 3-Bar, 7 w/ Bar, Wilds — 3x, 4x, 5x)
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

  let bestSymbol: SymbolId | "MIXED_7" | "MIXED_BAR" | null = null;
  let bestCount = 0;
  let bestBaseCredits = 0;

  // 1. Pure WILD match (pays 2x, 3x, 4x, 5x)
  let wildLead = 0;
  for (let c = 0; c < 5; c++) {
    if (syms[c] === "WILD") wildLead++;
    else break;
  }
  if (wildLead >= 2) {
    const baseCr = PAYTABLE.WILD[wildLead as 2 | 3 | 4 | 5] ?? 0;
    if (baseCr > bestBaseCredits) {
      bestBaseCredits = baseCr;
      bestSymbol = "WILD";
      bestCount = wildLead;
    }
  }

  // 2. Pure non-Wild symbol match (3+ required; GOLD_COIN does not pay on lines)
  const firstNonWild = syms.find((s) => s !== "WILD");
  if (firstNonWild && firstNonWild !== "GOLD_COIN") {
    let pureCount = 0;
    for (let c = 0; c < 5; c++) {
      if (syms[c] === firstNonWild || syms[c] === "WILD") pureCount++;
      else break;
    }
    if (pureCount >= 3) {
      const baseCr = PAYTABLE[firstNonWild][pureCount as 3 | 4 | 5] ?? 0;
      if (baseCr > bestBaseCredits) {
        bestBaseCredits = baseCr;
        bestSymbol = firstNonWild;
        bestCount = pureCount;
      }
    }
  }

  // 3. Mixed 7s (Red 7, 7 w/ Bar, Wilds — 3+ required)
  let sevenCount = 0;
  for (let c = 0; c < 5; c++) {
    if (syms[c] === "WILD" || SEVEN_SYMBOLS.has(syms[c])) sevenCount++;
    else break;
  }
  if (sevenCount >= 3) {
    const baseCr = MIXED_7_PAYS[sevenCount as 3 | 4 | 5];
    if (baseCr > bestBaseCredits) {
      bestBaseCredits = baseCr;
      bestSymbol = "MIXED_7";
      bestCount = sevenCount;
    }
  }

  // 4. Mixed Bars (1-Bar, 2-Bar, 3-Bar, 7 w/ Bar, Wilds — 3+ required)
  let barCount = 0;
  for (let c = 0; c < 5; c++) {
    if (syms[c] === "WILD" || BAR_SYMBOLS.has(syms[c])) barCount++;
    else break;
  }
  if (barCount >= 3) {
    const baseCr = MIXED_BAR_PAYS[barCount as 3 | 4 | 5];
    if (baseCr > bestBaseCredits) {
      bestBaseCredits = baseCr;
      bestSymbol = "MIXED_BAR";
      bestCount = barCount;
    }
  }

  if (!bestSymbol || bestBaseCredits <= 0) return null;

  const winCredits = bestBaseCredits * betMult;
  const winCents = Math.round(winCredits * denomCents * 100) / 100;
  const multiplier = bestBaseCredits / BASE_CREDITS_PER_BET;
  const positions: [number, number][] = [];
  for (let c = 0; c < bestCount; c++) {
    positions.push([c, pattern[c]]);
  }

  return {
    lineIndex,
    symbol: bestSymbol,
    count: bestCount,
    multiplier,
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
  const wildsPerReel = [0, 0, 0, 0, 0];

  for (let col = 0; col < 5; col++) {
    for (let row = 0; row < 3; row++) {
      const cell = grid[col][row];
      if (cell.symbol === "WILD") {
        wildCount++;
        wildsPerReel[col]++;
      }
      if (cell.hasGoldBall) {
        goldBallCount++;
      }
    }
  }

  const threshold = getHoldSpinThreshold(denomCents);
  const freeGamesAwarded = getFreeGamesAward(wildCount, isFreeGames);
  const triggersHoldAndSpin = goldBallCount >= threshold;

  // Wild-only anticipation teaser: activate ONLY when 2+ Wild/Free Games symbols
  // have already landed on earlier reels (Bonus Spheres never trigger slowdown).
  const anticipationReels: [boolean, boolean, boolean, boolean, boolean] = [
    false,
    false,
    false,
    false,
    false,
  ];
  let cumulativeWilds = 0;
  for (let col = 0; col < 5; col++) {
    if (cumulativeWilds >= 2) {
      anticipationReels[col] = true;
    }
    cumulativeWilds += wildsPerReel[col];
  }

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
    anticipationReels,
  };
}

export function performSpin(
  denomCents: DenomCents,
  betMult: BetMultiplier,
  isFreeGames: boolean,
  rtpSettings: RtpSettings = DEFAULT_RTP_SETTINGS,
): SpinOutcome {
  const stops = spinReelStops(denomCents, rtpSettings);
  const grid = buildGridFromStops(stops, isFreeGames, denomCents);
  return evaluateSpinGrid(stops, grid, denomCents, betMult, isFreeGames);
}

/** Force specific outcomes for the Debug/Dev Tools panel */
export function buildForcedSpin(
  forceType: "WILDS_3" | "WILDS_4" | "WILDS_5" | "BALLS_5" | "BALLS_6" | "BLACKOUT_15",
  denomCents: DenomCents,
  betMult: BetMultiplier,
  isFreeGames: boolean,
): SpinOutcome {
  const stops = spinReelStops(denomCents);
  const grid = buildGridFromStops(stops, isFreeGames, denomCents);

  if (forceType === "WILDS_3" || forceType === "WILDS_4" || forceType === "WILDS_5") {
    const targetWilds = forceType === "WILDS_3" ? 3 : forceType === "WILDS_4" ? 4 : 5;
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
    for (let c = 0; c < 5; c++) {
      for (let r = 0; r < 3; r++) {
        if (grid[c][r].symbol === "GOLD_COIN" || grid[c][r].symbol === "WILD") {
          grid[c][r] = { symbol: "RED7", hasGoldBall: false };
        } else {
          grid[c][r].hasGoldBall = false;
        }
      }
    }
    const coords: [number, number][] = [];
    for (let c = 0; c < 5; c++) {
      for (let r = 0; r < 3; r++) coords.push([c, r]);
    }
    if (targetBalls < 15) {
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

/**
 * Respin landing taper factor applied to the 1,000-weight open-spot table.
 * Spots 11-15 are tapered so GRAND hits ~0.04% * M per bonus (~1 in 2,500 at 1x; ~1 in 250 at 10x),
 * while MAJOR hits ~0.71% * M per bonus (~1 in 140 at 1x; ~1 in 14 at 10x) -> ~17-18 Majors per Grand.
 */
function getRespinLandingTaper(
  currentlyLocked: number,
  betMult: BetMultiplier,
  rtpScale = 1,
  denomCents: DenomCents = 1,
): number {
  const respinScale =
    rtpScale >= 1
      ? 1 + (rtpScale - 1) * 0.28
      : Math.max(0.55, 0.55 + 0.45 * rtpScale);
  const denomAdj =
    denomCents === 1 ? 0.78 : denomCents === 2 ? 1.0 : denomCents === 5 ? 0.77 : 0.91;

  if (currentlyLocked >= 14) {
    // 14 -> 15 (GRAND blackout): scales with M and respinScale, preserving Major-vs-Grand ratio
    return Math.min(0.95, 0.036 * betMult * respinScale);
  }

  let base = 0.145;
  if (currentlyLocked <= 6) base = 0.54;
  else if (currentlyLocked === 7) base = 0.46;
  else if (currentlyLocked === 8) base = 0.38;
  else if (currentlyLocked === 9) base = 0.31;
  else if (currentlyLocked === 10) base = 0.25;
  else if (currentlyLocked === 11) base = 0.21;
  else if (currentlyLocked === 12) base = 0.175;
  return Math.min(0.92, base * respinScale * denomAdj);
}

/**
 * Run one Hold & Spin respin step on unlocked coordinates using the linear M-scaled
 * 1,000 open-spot weight table:
 *   MINI = 12 * M, MINOR = 5 * M, MAJOR = 1 * M, Low/Mid Credits = 200, High Credits = 22, remainder = Blank.
 * Strictly enforces max-1-per-15 uniqueness for MINI, MINOR, MAJOR, and each high-credit value.
 */
export function runHoldAndSpinStep(
  locked: boolean[][],
  topMatrix?: TopPrizeCell[][],
  _prizeReels?: SpacePrizeReel[][],
  betMult: BetMultiplier = 1,
  denomCents: DenomCents = 1,
  rtpSettings: RtpSettings = DEFAULT_RTP_SETTINGS,
): {
  newBalls: [number, number][];
  nextLocked: boolean[][];
  nextTopMatrix: TopPrizeCell[][] | undefined;
  totalLocked: number;
} {
  const rtpScale = getRtpScale(denomCents, rtpSettings);
  let currentlyLocked = 0;
  let majorAlreadyLocked = false;
  let minorAlreadyLocked = false;
  let miniAlreadyLocked = false;
  let has50xAlreadyLocked = false;
  let has100xAlreadyLocked = false;

  for (let c = 0; c < 5; c++) {
    for (let r = 0; r < 3; r++) {
      if (locked[c][r]) {
        currentlyLocked++;
        const cell = topMatrix?.[c]?.[r];
        if (cell?.kind === "MAJOR") majorAlreadyLocked = true;
        else if (cell?.kind === "MINOR") minorAlreadyLocked = true;
        else if (cell?.kind === "MINI") miniAlreadyLocked = true;
        else if (is50xCell(cell, betMult)) has50xAlreadyLocked = true;
        else if (is100xCell(cell, betMult)) has100xAlreadyLocked = true;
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

  const M = betMult;
  // Scale jackpot probability within the 1,000 open-spot table so total MAJOR rate per bonus = ~0.71% * M
  const jackpotScale = 0.175;

  for (let c = 0; c < 5; c++) {
    for (let r = 0; r < 3; r++) {
      if (!nextLocked[c][r]) {
        const taper = getRespinLandingTaper(currentlyLocked, betMult, rtpScale, denomCents);

        const wMajor = majorAlreadyLocked ? 0 : OPEN_SPOT_MAJOR_BASE * M * jackpotScale * taper;
        const wMinor = minorAlreadyLocked ? 0 : OPEN_SPOT_MINOR_BASE * M * jackpotScale * taper;
        const wMini = miniAlreadyLocked ? 0 : OPEN_SPOT_MINI_BASE * M * jackpotScale * taper;
        const wHigh =
          !has50xAlreadyLocked || !has100xAlreadyLocked ? OPEN_SPOT_HIGH_WEIGHT * taper : 0;
        const wLowMid = OPEN_SPOT_LOW_MID_WEIGHT * taper;

        let roll = Math.random() * OPEN_SPOT_TOTAL_WEIGHT;
        let landed: TopPrizeCell | null = null;

        if (wMajor > 0 && roll < wMajor) {
          landed = { kind: "MAJOR", credits: 0, label: "MAJOR" };
          majorAlreadyLocked = true;
        } else {
          roll -= wMajor;
          if (wMinor > 0 && roll < wMinor) {
            landed = { kind: "MINOR", credits: getMinorCredits(), label: "MINOR" };
            minorAlreadyLocked = true;
          } else {
            roll -= wMinor;
            if (wMini > 0 && roll < wMini) {
              landed = { kind: "MINI", credits: getMiniCredits(), label: "MINI" };
              miniAlreadyLocked = true;
            } else {
              roll -= wMini;
              if (wHigh > 0 && roll < wHigh) {
                const high = rollCappedHighCreditCell(
                  betMult,
                  has50xAlreadyLocked,
                  has100xAlreadyLocked,
                );
                if (high) {
                  landed = high;
                  if (high.betMultiple === 50) has50xAlreadyLocked = true;
                  if (high.betMultiple === 100) has100xAlreadyLocked = true;
                }
              } else {
                roll -= wHigh;
                if (roll < wLowMid) {
                  landed = rollLowMidCreditCell(denomCents, betMult);
                }
              }
            }
          }
        }

        if (landed) {
          nextLocked[c][r] = true;
          currentlyLocked++;
          newBalls.push([c, r]);
          if (nextTopMatrix) {
            nextTopMatrix[c][r] = landed;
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
  rtpSettings: RtpSettings = DEFAULT_RTP_SETTINGS,
): { totalCents: number; nextProgressives: ProgressiveState } {
  let locked: boolean[][] = Array.from({ length: 5 }, (_, c) =>
    Array.from({ length: 3 }, (_, r) => grid[c][r].hasGoldBall),
  );
  let activeMatrix = topMatrix.map((col) => [...col]);
  const prizeReels = generateDynamicSpacePrizeReels(betMult, locked, activeMatrix, denomCents);
  let lockedCount = 0;
  for (let c = 0; c < 5; c++) {
    for (let r = 0; r < 3; r++) {
      if (locked[c][r]) lockedCount++;
    }
  }

  let respins = 3;
  while (respins > 0 && lockedCount < 15) {
    const step = runHoldAndSpinStep(
      locked,
      activeMatrix,
      prizeReels,
      betMult,
      denomCents,
      rtpSettings,
    );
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
 * to verify live RTP and update stats/balance/progressives.
 */
export function simulateSpinsHeadless(
  count: number,
  denomCents: DenomCents,
  betMult: BetMultiplier,
  initialProgressives: ProgressiveState,
  initialStats: SpinStats,
  rtpSettings: RtpSettings = DEFAULT_RTP_SETTINGS,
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

    const topMatrix = generateTopMatrix(betMult, denomCents);
    const outcome = performSpin(denomCents, betMult, false, rtpSettings);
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
        rtpSettings,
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
        const fgMatrix = generateTopMatrix(betMult, denomCents);
        const fgOutcome = performSpin(denomCents, betMult, true, rtpSettings);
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
            rtpSettings,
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
  return Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(1);
}

export function formatAmount(
  cents: number,
  denomCents: DenomCents,
  displayMode: "DOLLARS" | "CREDITS",
): string {
  if (displayMode === "DOLLARS") {
    return formatMoney(cents);
  }
  return formatCredits(cents / denomCents);
}
