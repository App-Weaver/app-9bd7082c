import { NextRequest, NextResponse } from "next/server";
import { getServerSession, getSessionUserIds } from "@/lib/auth/server";
import { getSql } from "@/lib/db";
import type { GameProgressReport } from "@/lib/hub-bridge";
import { ensureMoolahSchema } from "@/lib/schema";

export async function GET(req: NextRequest) {
  const session = await getServerSession();
  if (!session) {
    return NextResponse.json(
      { synced: false, reason: "unauthorized", reports: [] as GameProgressReport[] },
      { status: 401 },
    );
  }

  const rawDays = Number(req.nextUrl.searchParams.get("days") ?? 14);
  const days = Number.isFinite(rawDays) ? Math.min(60, Math.max(1, Math.floor(rawDays))) : 14;

  const sql = getSql();
  if (!sql) {
    return NextResponse.json({
      synced: true,
      days,
      reports: [] as GameProgressReport[],
    });
  }

  try {
    await ensureMoolahSchema();
    const userIds = getSessionUserIds(session);
    const cutoff = new Date(Date.now() - days * 24 * 60 * 60 * 1000)
      .toISOString()
      .slice(0, 10);

    const rows = await sql`
      SELECT
        play_date,
        MAX(best_balance_cents) AS best_balance_cents,
        MAX(biggest_win_cents) AS biggest_win_cents,
        MAX(spins_played) AS spins_played,
        MAX(updated_at) AS updated_at
      FROM moolah_daily_progress
      WHERE user_id = ANY(${userIds})
        AND play_date >= ${cutoff}
      GROUP BY play_date
      ORDER BY play_date DESC
    `;

    const reports: GameProgressReport[] = rows.map((r) => {
      const bestBalance = Number(r.best_balance_cents ?? 0);
      const biggestWin = Number(r.biggest_win_cents ?? 0);
      const spins = Number(r.spins_played ?? 0);
      const updatedAt =
        r.updated_at instanceof Date
          ? r.updated_at.toISOString()
          : String(r.updated_at ?? new Date().toISOString());
      return {
        date: String(r.play_date),
        status: spins > 0 ? "solved" : "in-progress",
        summaryNote: `Best $${(bestBalance / 100).toFixed(2)} • Top Win $${(biggestWin / 100).toFixed(2)}`,
        metrics: {
          score: Math.round(bestBalance),
          moves: spins,
        },
        updatedAt,
      };
    });

    return NextResponse.json({
      synced: true,
      days,
      reports,
    });
  } catch {
    return NextResponse.json({
      synced: true,
      days,
      reports: [] as GameProgressReport[],
    });
  }
}
