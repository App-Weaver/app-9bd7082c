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

export type DenomCents = 1 | 5 | 10;
export type BetMultiplier = 1 | 2 | 3 | 5 | 10;

export const DENOMINATIONS: readonly DenomCents[] = [1, 5, 10];
export const BET_MULTIPLIERS: readonly BetMultiplier[] = [1, 2, 3, 5, 10];
export const BASE_CREDITS_PER_BET = 50; // 30 paylines, 50-credit base bet at 1x
export const STARTING_BALANCE_CENTS = 100_000; // $1,000.00
export const GRAND_SEED_CENTS = 500_000; // $5,000.00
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
  LEMON: "Lemon",
};

/**
 * 48-stop circular virtual reel strips per reel:
 * - Active symbols: WILD, GOLD_COIN (Bonus Sphere), RED7, BLUE7BAR, BAR3, BAR2, BAR1,
 *   WATERMELON, PLUM, ORANGE, LEMON
 * - Standalone GOLD_COIN icons (never overlaid onto 7s, Bars, or Fruits)
 */
export const REEL_STRIPS: readonly (readonly SymbolId[])[] = [
  // Reel 1 (48 stops: 1 WILD, 6 GOLD_COIN, 19 high/bar stacks, 22 fruit)
  [
    "WILD",
    "LEMON", "GOLD_COIN", "PLUM",
    "RED7", "RED7", "RED7",
    "ORANGE", "WATERMELON", "GOLD_COIN", "LEMON",
    "BAR3", "BAR3", "BAR3",
    "PLUM", "ORANGE", "GOLD_COIN",
    "BAR1", "BAR1", "BAR1",
    "LEMON", "ORANGE", "WATERMELON", "PLUM", "LEMON",
    "BLUE7BAR", "BLUE7BAR", "BLUE7BAR",
    "GOLD_COIN", "GOLD_COIN", "ORANGE",
    "BAR2", "BAR2", "BAR2",
    "PLUM", "WATERMELON", "LEMON", "ORANGE",
    "BAR1", "BAR1",
    "LEMON", "GOLD_COIN", "PLUM", "ORANGE",
    "RED7", "RED7",
    "WATERMELON", "PLUM",
  ],

  // Reel 2 (48 stops: 2 spaced WILDs, 6 GOLD_COIN, 18 high/bar stacks, 22 fruit)
  [
    "WILD",
    "ORANGE", "GOLD_COIN", "LEMON",
    "BAR2", "BAR2", "BAR2",
    "PLUM", "WATERMELON", "LEMON", "GOLD_COIN",
    "RED7", "RED7", "RED7",
    "LEMON", "ORANGE", "PLUM",
    "BAR1", "BAR1", "BAR1",
    "GOLD_COIN", "GOLD_COIN", "LEMON", "ORANGE",
    "WILD",
    "PLUM", "WATERMELON", "ORANGE",
    "BLUE7BAR", "BLUE7BAR", "BLUE7BAR",
    "LEMON", "GOLD_COIN", "ORANGE",
    "BAR3", "BAR3", "BAR3",
    "PLUM", "LEMON", "ORANGE", "WATERMELON",
    "ORANGE", "GOLD_COIN", "PLUM",
    "RED7", "RED7", "RED7",
    "LEMON",
  ],

  // Reel 3 (48 stops: 2 spaced WILDs, 6 GOLD_COIN, 18 high/bar stacks, 22 fruit)
  [
    "WILD",
    "ORANGE", "GOLD_COIN", "LEMON",
    "BAR3", "BAR3", "BAR3",
    "WATERMELON", "PLUM", "GOLD_COIN", "LEMON",
    "BAR1", "BAR1", "BAR1",
    "PLUM", "ORANGE", "LEMON",
    "RED7", "RED7", "RED7",
    "GOLD_COIN", "GOLD_COIN", "ORANGE", "WATERMELON",
    "WILD",
    "PLUM", "ORANGE", "LEMON",
    "BAR2", "BAR2", "BAR2",
    "WATERMELON", "GOLD_COIN", "PLUM",
    "BLUE7BAR", "BLUE7BAR", "BLUE7BAR",
    "ORANGE", "LEMON", "PLUM", "WATERMELON",
    "PLUM", "GOLD_COIN", "ORANGE",
    "RED7", "RED7", "RED7",
    "LEMON",
  ],

  // Reel 4 (48 stops: 2 spaced WILDs, 6 GOLD_COIN, 18 high/bar stacks, 22 fruit)
  [
    "WILD",
    "PLUM", "GOLD_COIN", "LEMON",
    "BLUE7BAR", "BLUE7BAR", "BLUE7BAR",
    "ORANGE", "WATERMELON", "GOLD_COIN", "PLUM",
    "BAR2", "BAR2", "BAR2",
    "LEMON", "PLUM", "ORANGE",
    "BAR3", "BAR3", "BAR3",
    "GOLD_COIN", "GOLD_COIN", "LEMON", "WATERMELON",
    "WILD",
    "ORANGE", "PLUM", "LEMON",
    "RED7", "RED7", "RED7",
    "LEMON", "GOLD_COIN", "WATERMELON",
    "BAR1", "BAR1", "BAR1",
    "ORANGE", "PLUM", "LEMON", "WATERMELON",
    "WATERMELON", "GOLD_COIN", "ORANGE",
    "RED7", "RED7", "RED7",
    "ORANGE",
  ],

  // Reel 5 (48 stops: 1 WILD, 6 GOLD_COIN, 19 high/bar stacks, 22 fruit)
  [
    "WILD",
    "PLUM", "GOLD_COIN", "LEMON",
    "RED7", "RED7", "RED7",
    "PLUM", "ORANGE", "GOLD_COIN", "LEMON",
    "BAR1", "BAR1", "BAR1",
    "LEMON", "WATERMELON", "GOLD_COIN",
    "BAR3", "BAR3", "BAR3",
    "ORANGE", "LEMON", "WATERMELON", "PLUM", "ORANGE",
    "BLUE7BAR", "BLUE7BAR", "BLUE7BAR",
    "GOLD_COIN", "GOLD_COIN", "LEMON",
    "BAR2", "BAR2", "BAR2",
    "WATERMELON", "PLUM", "ORANGE", "LEMON",
    "BAR1", "BAR1",
    "LEMON", "GOLD_COIN", "WATERMELON", "PLUM",
    "RED7", "RED7",
    "ORANGE", "WATERMELON",
  ],
];

export type PrizeKind = "SMALL" | "MEDIUM" | "HIGH" | "MINI" | "MINOR" | "MAJOR";

export interface TopPrizeCell {
  kind: PrizeKind;
  /** Locked credits value for credit spheres/MINI/MINOR; 0 for MAJOR (uses live progressive) */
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

// Fixed jackpot credit values (independent of bet multiplier; scaled only by denom for $)
export const MINI_CREDITS = 1_000; // $10 at 1c, $50 at 5c, $100 at 10c
export const MINOR_CREDITS = 5_000; // $50 at 1c, $250 at 5c, $500 at 10c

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

// Weighted low/mid credit pools (1x base, multiplied by betMult)
// 1c & 10c: 50, 100, 150, 200, 250, 500, 750 (+ rare 1-per-15 highs: 1000, 2500, 5000)
const POOL_STANDARD_WEIGHTED: readonly { base: number; weight: number; kind: "SMALL" | "MEDIUM" }[] = [
  { base: 50, weight: 28, kind: "SMALL" },
  { base: 100, weight: 25, kind: "SMALL" },
  { base: 150, weight: 18, kind: "SMALL" },
  { base: 200, weight: 12, kind: "MEDIUM" },
  { base: 250, weight: 9, kind: "MEDIUM" },
  { base: 500, weight: 5, kind: "MEDIUM" },
  { base: 750, weight: 3, kind: "MEDIUM" },
];

// 5c: 25-credit steps: 25, 50, 75, 100, 125, 150, 175, 200, 225, 250, 500 (+ rare 1-per-15 highs: 1000, 2500, 5000)
const POOL_FIVE_CENT_WEIGHTED: readonly { base: number; weight: number; kind: "SMALL" | "MEDIUM" }[] = [
  { base: 25, weight: 16, kind: "SMALL" },
  { base: 50, weight: 16, kind: "SMALL" },
  { base: 75, weight: 14, kind: "SMALL" },
  { base: 100, weight: 13, kind: "SMALL" },
  { base: 125, weight: 10, kind: "SMALL" },
  { base: 150, weight: 9, kind: "SMALL" },
  { base: 175, weight: 7, kind: "MEDIUM" },
  { base: 200, weight: 5, kind: "MEDIUM" },
  { base: 225, weight: 4, kind: "MEDIUM" },
  { base: 250, weight: 3.5, kind: "MEDIUM" },
  { base: 500, weight: 2.5, kind: "MEDIUM" },
];

const HIGH_CREDIT_BASES = [1000, 2500, 5000] as const;

function rollCommonCreditCell(
  betMult: BetMultiplier,
  denomCents: DenomCents,
): TopPrizeCell {
  const pool = denomCents === 5 ? POOL_FIVE_CENT_WEIGHTED : POOL_STANDARD_WEIGHTED;
  let totalWeight = 0;
  for (const entry of pool) totalWeight += entry.weight;
  let r = Math.random() * totalWeight;
  for (const entry of pool) {
    r -= entry.weight;
    if (r <= 0) {
      const credits = entry.base * betMult;
      return { kind: entry.kind, credits, label: `${credits}` };
    }
  }
  const fallback = pool[0];
  const credits = fallback.base * betMult;
  return { kind: fallback.kind, credits, label: `${credits}` };
}

/**
 * Multiplier scaling factor for jackpot & high-credit appearance odds.
 * Higher bet multipliers do NOT increase jackpot amounts; they increase jackpot landing odds.
 */
function getJackpotOddsScale(betMult: BetMultiplier): number {
  switch (betMult) {
    case 1:
      return 1.0;
    case 2:
      return 1.3;
    case 3:
      return 1.6;
    case 5:
      return 2.0;
    case 10:
      return 2.5;
  }
}

/**
 * Populate all 15 squares of the Top Prize Matrix (grid[col][row])
 * Enforces at most ONE of each jackpot (MINI, MINOR, MAJOR) and
 * at most ONE of each high-value credit sphere (1000, 2500, 5000 × betMult)
 * across all 15 spaces.
 */
export function generateTopMatrix(
  betMult: BetMultiplier,
  denomCents: DenomCents = 1,
): TopPrizeCell[][] {
  const flatIndices = Array.from({ length: 15 }, (_, i) => i);
  for (let i = flatIndices.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [flatIndices[i], flatIndices[j]] = [flatIndices[j], flatIndices[i]];
  }

  const oddsScale = getJackpotOddsScale(betMult);
  let cursor = 0;
  const specialByIdx = new Map<number, TopPrizeCell>();

  const tryPlace = (chance: number, cell: TopPrizeCell) => {
    if (cursor < 15 && Math.random() < Math.min(0.85, chance)) {
      specialByIdx.set(flatIndices[cursor++], cell);
    }
  };

  // At most 1 of each jackpot (scaled by betMult)
  tryPlace(0.03 * oddsScale, { kind: "MAJOR", credits: 0, label: "MAJOR" });
  tryPlace(0.14 * oddsScale, { kind: "MINOR", credits: getMinorCredits(), label: "MINOR" });
  tryPlace(0.28 * oddsScale, { kind: "MINI", credits: getMiniCredits(), label: "MINI" });

  // At most 1 of each high-value credit sphere (1000, 2500, 5000 × betMult)
  tryPlace(0.04 * oddsScale, { kind: "HIGH", credits: 5000 * betMult, label: `${5000 * betMult}` });
  tryPlace(0.08 * oddsScale, { kind: "HIGH", credits: 2500 * betMult, label: `${2500 * betMult}` });
  tryPlace(0.16 * oddsScale, { kind: "HIGH", credits: 1000 * betMult, label: `${1000 * betMult}` });

  const matrix: TopPrizeCell[][] = [];
  for (let col = 0; col < 5; col++) {
    const column: TopPrizeCell[] = [];
    for (let row = 0; row < 3; row++) {
      const idx = col * 3 + row;
      const special = specialByIdx.get(idx);
      column.push(special ?? rollCommonCreditCell(betMult, denomCents));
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
 * Strictly enforces across all 15 reels combined (including locked triggering spaces):
 *  - At most ONE of each jackpot: MINI, MINOR, MAJOR
 *  - At most ONE of each high-value credit sphere: 1000, 2500, 5000 (scaled by betMult)
 * Higher bet multipliers increase jackpot/high-value appearance odds without changing jackpot amounts.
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
  const boardHighCredits = new Set<number>();

  const unlockedCoords: [number, number][] = [];
  for (let c = 0; c < 5; c++) {
    for (let r = 0; r < 3; r++) {
      if (locked[c][r]) {
        const cell = currentTopMatrix[c][r];
        if (cell?.kind === "MAJOR") boardHasMajor = true;
        else if (cell?.kind === "MINOR") boardHasMinor = true;
        else if (cell?.kind === "MINI") boardHasMini = true;
        else if (cell && HIGH_CREDIT_BASES.some((b) => cell.credits === b * betMult)) {
          boardHighCredits.add(cell.credits);
        }
      } else {
        unlockedCoords.push([c, r]);
      }
    }
  }

  const oddsScale = getJackpotOddsScale(betMult);
  const specialsByCoord = new Map<string, TopPrizeCell[]>();
  const assignToRandomUnlocked = (chance: number, cell: TopPrizeCell) => {
    if (unlockedCoords.length === 0) return;
    if (Math.random() >= Math.min(0.92, chance)) return;
    const [c, r] = unlockedCoords[Math.floor(Math.random() * unlockedCoords.length)];
    const key = `${c}-${r}`;
    const list = specialsByCoord.get(key) ?? [];
    list.push(cell);
    specialsByCoord.set(key, list);
  };

  // Boosted MAJOR weight so MAJOR hits meaningfully more often than ultra-rare GRAND
  if (!boardHasMajor) {
    assignToRandomUnlocked(0.32 * oddsScale, { kind: "MAJOR", credits: 0, label: "MAJOR" });
  }
  if (!boardHasMinor) {
    assignToRandomUnlocked(0.42 * oddsScale, {
      kind: "MINOR",
      credits: getMinorCredits(),
      label: "MINOR",
    });
  }
  if (!boardHasMini) {
    assignToRandomUnlocked(0.62 * oddsScale, {
      kind: "MINI",
      credits: getMiniCredits(),
      label: "MINI",
    });
  }

  // At most 1 of each high-value credit sphere (1000, 2500, 5000 × betMult) across all 15 reels
  if (!boardHighCredits.has(5000 * betMult)) {
    assignToRandomUnlocked(0.18 * oddsScale, {
      kind: "HIGH",
      credits: 5000 * betMult,
      label: `${5000 * betMult}`,
    });
  }
  if (!boardHighCredits.has(2500 * betMult)) {
    assignToRandomUnlocked(0.3 * oddsScale, {
      kind: "HIGH",
      credits: 2500 * betMult,
      label: `${2500 * betMult}`,
    });
  }
  if (!boardHighCredits.has(1000 * betMult)) {
    assignToRandomUnlocked(0.48 * oddsScale, {
      kind: "HIGH",
      credits: 1000 * betMult,
      label: `${1000 * betMult}`,
    });
  }

  const reels: SpacePrizeReel[][] = [];
  for (let col = 0; col < 5; col++) {
    const colReels: SpacePrizeReel[] = [];
    for (let row = 0; row < 3; row++) {
      const strip: TopPrizeCell[] = [];
      if (locked[col][row]) {
        strip.push(currentTopMatrix[col][row]);
      } else {
        const assigned = specialsByCoord.get(`${col}-${row}`);
        if (assigned) {
          for (const item of assigned) {
            strip.push(item);
          }
        }
      }

      while (strip.length < PRIZE_REEL_STOPS) {
        strip.push(rollCommonCreditCell(betMult, denomCents));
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

  // Reel anticipation slow-down on R4/R5 when R1-R3 already have 2+ Wilds or 4+ Bonus Spheres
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
 * Per-unlocked-cell respin landing probability.
 * Heavily tightened on spots 11-15 so GRAND (15/15 blackout) is ultra-rare
 * and hits far less often than MAJOR ($500+ progressive), while early respins
 * reliably land exciting new spheres.
 */
function getPerCellRespinChance(currentlyLocked: number): number {
  if (currentlyLocked <= 7) return 0.145;
  if (currentlyLocked === 8) return 0.115;
  if (currentlyLocked === 9) return 0.085;
  if (currentlyLocked === 10) return 0.055;
  if (currentlyLocked === 11) return 0.03;
  if (currentlyLocked === 12) return 0.015;
  if (currentlyLocked === 13) return 0.007;
  return 0.0025; // 14 -> 15 (GRAND blackout)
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
  const highCreditsLocked = new Set<number>();

  for (let c = 0; c < 5; c++) {
    for (let r = 0; r < 3; r++) {
      if (locked[c][r]) {
        currentlyLocked++;
        const cell = topMatrix?.[c]?.[r];
        if (cell?.kind === "MAJOR") majorAlreadyLocked = true;
        else if (cell?.kind === "MINOR") minorAlreadyLocked = true;
        else if (cell?.kind === "MINI") miniAlreadyLocked = true;
        else if (cell?.kind === "HIGH") highCreditsLocked.add(cell.credits);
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

  for (let c = 0; c < 5; c++) {
    for (let r = 0; r < 3; r++) {
      if (!nextLocked[c][r]) {
        // Recompute dynamically as currentlyLocked increases within the same respin
        const perCellChance = getPerCellRespinChance(currentlyLocked);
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
              if (cell.kind === "HIGH" && highCreditsLocked.has(cell.credits)) return false;
              return true;
            });
            const pool = eligible.length > 0 ? eligible : strip;
            const landed = pool[Math.floor(Math.random() * pool.length)];
            nextTopMatrix[c][r] = landed;
            if (landed.kind === "MAJOR") majorAlreadyLocked = true;
            else if (landed.kind === "MINOR") minorAlreadyLocked = true;
            else if (landed.kind === "MINI") miniAlreadyLocked = true;
            else if (landed.kind === "HIGH") highCreditsLocked.add(landed.credits);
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
  const prizeReels = generateDynamicSpacePrizeReels(betMult, locked, activeMatrix, denomCents);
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
 * to verify live RTP and update stats/balance/progressives.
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

    const topMatrix = generateTopMatrix(betMult, denomCents);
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
        const fgMatrix = generateTopMatrix(betMult, denomCents);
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
