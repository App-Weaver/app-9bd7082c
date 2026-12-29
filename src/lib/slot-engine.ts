export type SymbolId =
  | "WILD"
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
 * - Spaced Wilds calibrated for ~1 in 115 base Free Games trigger rate
 * - 2-3 high vertical stacks of Red 7s and Bars
 * - ~58-60% Fruit stops (28 stops per 48-stop strip)
 */
export const REEL_STRIPS: readonly (readonly SymbolId[])[] = [
  // Reel 1 (48 stops: 1 WILD, 19 high/bar stacks, 28 fruit = 58.3%)
  [
    "WILD",
    "LEMON", "CHERRIES", "PLUM",
    "RED7", "RED7", "RED7",
    "ORANGE", "GRAPES", "WATERMELON", "LEMON",
    "BAR3", "BAR3", "BAR3",
    "CHERRIES", "PLUM", "ORANGE",
    "BAR1", "BAR1", "BAR1",
    "LEMON", "CHERRIES", "WATERMELON", "GRAPES", "PLUM",
    "BLUE7BAR", "BLUE7BAR", "BLUE7BAR",
    "ORANGE", "LEMON", "CHERRIES",
    "BAR2", "BAR2", "BAR2",
    "GRAPES", "PLUM", "WATERMELON", "ORANGE",
    "BAR1", "BAR1",
    "LEMON", "CHERRIES", "PLUM", "ORANGE",
    "RED7", "RED7",
    "WATERMELON", "GRAPES",
  ],

  // Reel 2 (48 stops: 2 spaced WILDs, 18 high/bar stacks, 28 fruit = 58.3%)
  [
    "WILD",
    "CHERRIES", "LEMON", "ORANGE",
    "BAR2", "BAR2", "BAR2",
    "PLUM", "GRAPES", "WATERMELON", "CHERRIES",
    "RED7", "RED7", "RED7",
    "LEMON", "ORANGE", "PLUM",
    "BAR1", "BAR1", "BAR1",
    "WATERMELON", "CHERRIES", "LEMON", "ORANGE",
    "WILD",
    "GRAPES", "PLUM", "CHERRIES",
    "BLUE7BAR", "BLUE7BAR", "BLUE7BAR",
    "LEMON", "WATERMELON", "ORANGE",
    "BAR3", "BAR3", "BAR3",
    "PLUM", "CHERRIES", "LEMON", "GRAPES",
    "ORANGE", "WATERMELON", "PLUM",
    "RED7", "RED7", "RED7",
    "CHERRIES",
  ],

  // Reel 3 (48 stops: 2 spaced WILDs, 18 high/bar stacks, 28 fruit = 58.3%)
  [
    "WILD",
    "ORANGE", "CHERRIES", "LEMON",
    "BAR3", "BAR3", "BAR3",
    "WATERMELON", "PLUM", "GRAPES", "LEMON",
    "BAR1", "BAR1", "BAR1",
    "CHERRIES", "ORANGE", "PLUM",
    "RED7", "RED7", "RED7",
    "LEMON", "WATERMELON", "CHERRIES", "GRAPES",
    "WILD",
    "PLUM", "ORANGE", "LEMON",
    "BAR2", "BAR2", "BAR2",
    "CHERRIES", "WATERMELON", "PLUM",
    "BLUE7BAR", "BLUE7BAR", "BLUE7BAR",
    "ORANGE", "LEMON", "CHERRIES", "PLUM",
    "GRAPES", "WATERMELON", "ORANGE",
    "RED7", "RED7", "RED7",
    "LEMON",
  ],

  // Reel 4 (48 stops: 2 spaced WILDs, 18 high/bar stacks, 28 fruit = 58.3%)
  [
    "WILD",
    "PLUM", "LEMON", "CHERRIES",
    "BLUE7BAR", "BLUE7BAR", "BLUE7BAR",
    "ORANGE", "WATERMELON", "GRAPES", "CHERRIES",
    "BAR2", "BAR2", "BAR2",
    "LEMON", "PLUM", "ORANGE",
    "BAR3", "BAR3", "BAR3",
    "CHERRIES", "GRAPES", "LEMON", "WATERMELON",
    "WILD",
    "ORANGE", "PLUM", "CHERRIES",
    "RED7", "RED7", "RED7",
    "LEMON", "GRAPES", "WATERMELON",
    "BAR1", "BAR1", "BAR1",
    "CHERRIES", "ORANGE", "PLUM", "LEMON",
    "WATERMELON", "GRAPES", "CHERRIES",
    "RED7", "RED7", "RED7",
    "ORANGE",
  ],

  // Reel 5 (48 stops: 1 WILD, 19 high/bar stacks, 28 fruit = 58.3%)
  [
    "WILD",
    "GRAPES", "LEMON", "CHERRIES",
    "RED7", "RED7", "RED7",
    "PLUM", "ORANGE", "WATERMELON", "CHERRIES",
    "BAR1", "BAR1", "BAR1",
    "LEMON", "GRAPES", "PLUM",
    "BAR3", "BAR3", "BAR3",
    "ORANGE", "CHERRIES", "LEMON", "WATERMELON", "PLUM",
    "BLUE7BAR", "BLUE7BAR", "BLUE7BAR",
    "CHERRIES", "ORANGE", "LEMON",
    "BAR2", "BAR2", "BAR2",
    "GRAPES", "WATERMELON", "PLUM", "CHERRIES",
    "BAR1", "BAR1",
    "LEMON", "ORANGE", "GRAPES", "PLUM",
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

/**
 * Populate all 15 squares of the Top Prize Matrix (grid[col][row])
 * Weighted odds:
 *  - 70% Small Cash (50, 75, 100, 150 cr × betMult)
 *  - 20% Medium Cash (200, 250, 500 cr × betMult)
 *  - 6%  MINI (500 cr × betMult)
 *  - 3%  MINOR (1250 cr × betMult)
 *  - 1%  (max 1/board) MAJOR Progressive
 */
export function generateTopMatrix(betMult: BetMultiplier): TopPrizeCell[][] {
  // 1% chance (max 1/board) to place a MAJOR Progressive on the 5x3 matrix
  const hasMajorBoard = Math.random() < 0.01;
  const majorFlatIdx = hasMajorBoard ? Math.floor(Math.random() * 15) : -1;
  const matrix: TopPrizeCell[][] = [];

  for (let col = 0; col < 5; col++) {
    const column: TopPrizeCell[] = [];
    for (let row = 0; row < 3; row++) {
      if (col * 3 + row === majorFlatIdx) {
        column.push({ kind: "MAJOR", credits: 0, label: "MAJOR" });
        continue;
      }

      const r = Math.random() * 0.99;

      if (r < 0.7) {
        const base = SMALL_CASH_OPTIONS[Math.floor(Math.random() * SMALL_CASH_OPTIONS.length)];
        const credits = base * betMult;
        column.push({ kind: "SMALL", credits, label: `${credits}` });
      } else if (r < 0.9) {
        const base = MEDIUM_CASH_OPTIONS[Math.floor(Math.random() * MEDIUM_CASH_OPTIONS.length)];
        const credits = base * betMult;
        column.push({ kind: "MEDIUM", credits, label: `${credits}` });
      } else if (r < 0.96) {
        const credits = getMiniCredits();
        column.push({ kind: "MINI", credits, label: "MINI" });
      } else {
        const credits = getMinorCredits();
        column.push({ kind: "MINOR", credits, label: "MINOR" });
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

export function buildGridFromStops(
  stops: [number, number, number, number, number],
  isFreeGames: boolean,
  denomCents: DenomCents = 1,
): ReelCell[][] {
  // 13.5% on 1c/2c (~1 in 105 at 6+ balls); 10.5% on 5c/10c (~1 in 45 at 5+ balls)
  const ballChance = denomCents >= 5 ? 0.105 : BASE_GOLD_BALL_CHANCE;
  const grid: ReelCell[][] = [];
  for (let col = 0; col < 5; col++) {
    const strip = REEL_STRIPS[col];
    const len = strip.length;
    const stop = stops[col];
    const column: ReelCell[] = [];
    for (let row = 0; row < 3; row++) {
      const symbol = strip[(stop + row) % len];
      let hasGoldBall = false;
      if (symbol === "WILD") {
        // Exclusively during Free Games, every Wild also counts as a Gold Ball
        hasGoldBall = isFreeGames;
      } else {
        hasGoldBall = Math.random() < ballChance;
      }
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

  // 2. Pure non-Wild symbol match (with WILD substitution)
  const firstNonWild = syms.find((s) => s !== "WILD");
  if (firstNonWild) {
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
  const stops = spinReelStops();
  const grid = buildGridFromStops(stops, isFreeGames, denomCents);

  if (forceType === "WILDS_3" || forceType === "WILDS_4" || forceType === "WILDS_5") {
    const targetWilds = forceType === "WILDS_3" ? 3 : forceType === "WILDS_4" ? 4 : 5;
    // Clear existing wilds first so count is exact
    for (let c = 0; c < 5; c++) {
      for (let r = 0; r < 3; r++) {
        if (grid[c][r].symbol === "WILD") {
          grid[c][r].symbol = "LEMON";
          grid[c][r].hasGoldBall = false;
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
    // Clear gold balls first
    for (let c = 0; c < 5; c++) {
      for (let r = 0; r < 3; r++) {
        grid[c][r].hasGoldBall = false;
        if (grid[c][r].symbol === "WILD" && !isFreeGames) {
          grid[c][r].symbol = "RED7";
        }
      }
    }
    // Place targetBalls gold balls across cells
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
      grid[c][r].hasGoldBall = true;
    }
  }

  return evaluateSpinGrid(stops, grid, denomCents, betMult, isFreeGames);
}

/** Run one Hold & Spin respin step on unlocked coordinates */
export function runHoldAndSpinStep(locked: boolean[][]): {
  newBalls: [number, number][];
  nextLocked: boolean[][];
  totalLocked: number;
} {
  let currentlyLocked = 0;
  for (let c = 0; c < 5; c++) {
    for (let r = 0; r < 3; r++) {
      if (locked[c][r]) currentlyLocked++;
    }
  }

  const nextLocked = locked.map((col) => [...col]);
  const newBalls: [number, number][] = [];
  const unlockedCount = 15 - currentlyLocked;
  if (unlockedCount <= 0) {
    return { newBalls, nextLocked, totalLocked: currentlyLocked };
  }

  // Per-respin probability of landing a ball: 18% (dropping to 12% once 12+ spots locked),
  // distributed evenly across unlocked coordinates.
  const targetRespinChance =
    currentlyLocked >= 12 ? HOLD_SPIN_BALL_CHANCE_HIGH : HOLD_SPIN_BALL_CHANCE;
  const perCellChance = 1 - Math.pow(1 - targetRespinChance, 1 / unlockedCount);

  for (let c = 0; c < 5; c++) {
    for (let r = 0; r < 3; r++) {
      if (!nextLocked[c][r]) {
        if (Math.random() < perCellChance) {
          nextLocked[c][r] = true;
          currentlyLocked++;
          newBalls.push([c, r]);
        }
      }
    }
  }

  return { newBalls, nextLocked, totalLocked: currentlyLocked };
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
  progressives: ProgressiveState,
): { totalCents: number; nextProgressives: ProgressiveState } {
  let locked: boolean[][] = Array.from({ length: 5 }, (_, c) =>
    Array.from({ length: 3 }, (_, r) => grid[c][r].hasGoldBall),
  );
  let lockedCount = 0;
  for (let c = 0; c < 5; c++) {
    for (let r = 0; r < 3; r++) {
      if (locked[c][r]) lockedCount++;
    }
  }

  let respins = 3;
  while (respins > 0 && lockedCount < 15) {
    const step = runHoldAndSpinStep(locked);
    locked = step.nextLocked;
    lockedCount = step.totalLocked;
    if (step.newBalls.length > 0) {
      respins = 3;
    } else {
      respins--;
    }
  }

  const res = calculateHoldAndSpinPayout(locked, topMatrix, denomCents, progressives);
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
      const hs = resolveHoldAndSpinHeadless(outcome.grid, topMatrix, denomCents, progressives);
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
          const hs = resolveHoldAndSpinHeadless(fgOutcome.grid, fgMatrix, denomCents, progressives);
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
