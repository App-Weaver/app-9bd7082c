import { getSql } from "@/lib/db";

let schemaInitialized = false;
let schemaPromise: Promise<void> | null = null;

export function sanitizeDisplayName(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  // Remove ASCII control characters and collapse whitespace
  const cleaned = raw
    .replace(/[\u0000-\u001F\u007F]/g, "")
    .replace(/\s+/g, " ")
    .trim();
  if (cleaned.length < 1 || cleaned.length > 24) return null;
  return cleaned;
}

export function isValidLocalDateKey(value: unknown): value is string {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }
  const parsed = Date.parse(`${value}T12:00:00Z`);
  if (!Number.isFinite(parsed)) return false;
  const now = Date.now();
  // Allow within +/- 36 hours of UTC to support all local timezones while preventing spoofing
  return Math.abs(parsed - now) <= 36 * 60 * 60 * 1000;
}

export async function ensureMoolahSchema(): Promise<boolean> {
  const sql = getSql();
  if (!sql) return false;
  if (schemaInitialized) return true;

  if (!schemaPromise) {
    schemaPromise = (async () => {
      await sql`
        CREATE TABLE IF NOT EXISTS moolah_player_profiles (
          user_id TEXT PRIMARY KEY,
          display_name TEXT NOT NULL,
          updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `;
      await sql`
        CREATE TABLE IF NOT EXISTS moolah_leaderboard_entries (
          id SERIAL PRIMARY KEY,
          player_key TEXT NOT NULL UNIQUE,
          user_id TEXT,
          display_name TEXT NOT NULL,
          best_balance_cents DOUBLE PRECISION NOT NULL DEFAULT 0,
          biggest_win_cents DOUBLE PRECISION NOT NULL DEFAULT 0,
          total_spins INTEGER NOT NULL DEFAULT 0,
          updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `;
      await sql`
        CREATE INDEX IF NOT EXISTS idx_moolah_lb_balance
        ON moolah_leaderboard_entries (best_balance_cents DESC)
      `;
      await sql`
        CREATE INDEX IF NOT EXISTS idx_moolah_lb_win
        ON moolah_leaderboard_entries (biggest_win_cents DESC)
      `;
      await sql`
        CREATE TABLE IF NOT EXISTS moolah_daily_progress (
          id SERIAL PRIMARY KEY,
          user_id TEXT NOT NULL,
          play_date TEXT NOT NULL,
          best_balance_cents DOUBLE PRECISION NOT NULL DEFAULT 0,
          biggest_win_cents DOUBLE PRECISION NOT NULL DEFAULT 0,
          spins_played INTEGER NOT NULL DEFAULT 0,
          updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
          UNIQUE (user_id, play_date)
        )
      `;
      schemaInitialized = true;
    })().catch((err) => {
      schemaPromise = null;
      throw err;
    });
  }

  await schemaPromise;
  return true;
}
