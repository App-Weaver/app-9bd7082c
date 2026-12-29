import { NextRequest, NextResponse } from "next/server";
import { getServerSession, getSessionUserIds } from "@/lib/auth/server";
import { getSql } from "@/lib/db";
import {
  ensureMoolahSchema,
  isValidLocalDateKey,
  sanitizeDisplayName,
} from "@/lib/schema";

export interface LeaderboardRow {
  playerKey: string;
  displayName: string;
  bestBalanceCents: number;
  biggestWinCents: number;
  totalSpins: number;
  isSignedInUser: boolean;
  updatedAt: string;
}

function mapRow(row: Record<string, unknown>): LeaderboardRow {
  return {
    playerKey: String(row.player_key ?? ""),
    displayName: String(row.display_name ?? "Player"),
    bestBalanceCents: Number(row.best_balance_cents ?? 0),
    biggestWinCents: Number(row.biggest_win_cents ?? 0),
    totalSpins: Number(row.total_spins ?? 0),
    isSignedInUser: Boolean(row.user_id),
    updatedAt:
      row.updated_at instanceof Date
        ? row.updated_at.toISOString()
        : String(row.updated_at ?? new Date().toISOString()),
  };
}

export async function GET() {
  const sql = getSql();
  if (!sql) {
    return NextResponse.json({
      dbConfigured: false,
      topBalances: [] as LeaderboardRow[],
      topWins: [] as LeaderboardRow[],
    });
  }

  try {
    await ensureMoolahSchema();
    const [balances, wins] = await Promise.all([
      sql`
        SELECT player_key, user_id, display_name, best_balance_cents, biggest_win_cents, total_spins, updated_at
        FROM moolah_leaderboard_entries
        ORDER BY best_balance_cents DESC, updated_at DESC
        LIMIT 25
      `,
      sql`
        SELECT player_key, user_id, display_name, best_balance_cents, biggest_win_cents, total_spins, updated_at
        FROM moolah_leaderboard_entries
        WHERE biggest_win_cents > 0
        ORDER BY biggest_win_cents DESC, updated_at DESC
        LIMIT 25
      `,
    ]);

    return NextResponse.json({
      dbConfigured: true,
      topBalances: balances.map((r) => mapRow(r as Record<string, unknown>)),
      topWins: wins.map((r) => mapRow(r as Record<string, unknown>)),
    });
  } catch {
    return NextResponse.json(
      {
        dbConfigured: false,
        topBalances: [] as LeaderboardRow[],
        topWins: [] as LeaderboardRow[],
      },
      { status: 500 },
    );
  }
}

export async function POST(req: NextRequest) {
  let body: {
    guestId?: unknown;
    displayName?: unknown;
    balanceCents?: unknown;
    biggestWinCents?: unknown;
    totalSpins?: unknown;
    isDebugSession?: unknown;
    playDate?: unknown;
  };

  try {
    body = (await req.json()) as typeof body;
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  if (body.isDebugSession === true) {
    return NextResponse.json(
      { error: "Debug sessions are excluded from the leaderboard." },
      { status: 403 },
    );
  }

  const balanceCents = Number(body.balanceCents);
  const biggestWinCents = Number(body.biggestWinCents ?? 0);
  const totalSpins = Math.max(0, Math.floor(Number(body.totalSpins ?? 0)));

  if (
    !Number.isFinite(balanceCents) ||
    balanceCents < 0 ||
    balanceCents > 500_000_000 ||
    !Number.isFinite(biggestWinCents) ||
    biggestWinCents < 0 ||
    biggestWinCents > 500_000_000
  ) {
    return NextResponse.json({ error: "Invalid score values." }, { status: 400 });
  }

  const sql = getSql();
  if (!sql) {
    return NextResponse.json({ ok: true, dbConfigured: false });
  }

  await ensureMoolahSchema();
  const session = await getServerSession();

  let playerKey: string;
  let userId: string | null = null;
  let displayName = sanitizeDisplayName(body.displayName);

  if (session) {
    userId = session.user.id;
    playerKey = `user:${session.user.id}`;
    const userIds = getSessionUserIds(session);

    if (!displayName) {
      const prof = await sql`
        SELECT display_name
        FROM moolah_player_profiles
        WHERE user_id = ANY(${userIds})
        ORDER BY updated_at DESC
        LIMIT 1
      `;
      displayName =
        (prof[0] && typeof prof[0].display_name === "string"
          ? sanitizeDisplayName(prof[0].display_name)
          : null) ??
        sanitizeDisplayName(session.user.name) ??
        "Player";
    } else {
      await sql`
        INSERT INTO moolah_player_profiles (user_id, display_name, updated_at)
        VALUES (${session.user.id}, ${displayName}, NOW())
        ON CONFLICT (user_id)
        DO UPDATE SET display_name = EXCLUDED.display_name, updated_at = NOW()
      `;
    }
  } else {
    const rawGuestId = typeof body.guestId === "string" ? body.guestId.trim() : "";
    if (!/^[A-Za-z0-9_-]{6,64}$/.test(rawGuestId)) {
      return NextResponse.json({ error: "Invalid guest player ID." }, { status: 400 });
    }
    if (!displayName) {
      return NextResponse.json(
        { error: "Display name must be 1 to 24 characters." },
        { status: 400 },
      );
    }
    playerKey = `guest:${rawGuestId}`;
  }

  await sql`
    INSERT INTO moolah_leaderboard_entries (
      player_key,
      user_id,
      display_name,
      best_balance_cents,
      biggest_win_cents,
      total_spins,
      updated_at
    )
    VALUES (
      ${playerKey},
      ${userId},
      ${displayName},
      ${balanceCents},
      ${biggestWinCents},
      ${totalSpins},
      NOW()
    )
    ON CONFLICT (player_key)
    DO UPDATE SET
      display_name = EXCLUDED.display_name,
      best_balance_cents = GREATEST(moolah_leaderboard_entries.best_balance_cents, EXCLUDED.best_balance_cents),
      biggest_win_cents = GREATEST(moolah_leaderboard_entries.biggest_win_cents, EXCLUDED.biggest_win_cents),
      total_spins = GREATEST(moolah_leaderboard_entries.total_spins, EXCLUDED.total_spins),
      updated_at = NOW()
  `;

  // Also record daily progress for signed-in users for Hub Summary sync
  if (userId && isValidLocalDateKey(body.playDate)) {
    await sql`
      INSERT INTO moolah_daily_progress (
        user_id,
        play_date,
        best_balance_cents,
        biggest_win_cents,
        spins_played,
        updated_at
      )
      VALUES (
        ${userId},
        ${body.playDate},
        ${balanceCents},
        ${biggestWinCents},
        ${totalSpins},
        NOW()
      )
      ON CONFLICT (user_id, play_date)
      DO UPDATE SET
        best_balance_cents = GREATEST(moolah_daily_progress.best_balance_cents, EXCLUDED.best_balance_cents),
        biggest_win_cents = GREATEST(moolah_daily_progress.biggest_win_cents, EXCLUDED.biggest_win_cents),
        spins_played = GREATEST(moolah_daily_progress.spins_played, EXCLUDED.spins_played),
        updated_at = NOW()
    `;
  }

  return NextResponse.json({ ok: true, dbConfigured: true, displayName });
}
