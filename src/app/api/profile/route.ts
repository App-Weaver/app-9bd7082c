import { NextRequest, NextResponse } from "next/server";
import { getServerSession, getSessionUserIds } from "@/lib/auth/server";
import { getSql } from "@/lib/db";
import { ensureMoolahSchema, sanitizeDisplayName } from "@/lib/schema";

export async function GET() {
  const session = await getServerSession();
  if (!session) {
    return NextResponse.json({
      signedIn: false,
      userId: null,
      displayName: null,
      email: null,
    });
  }

  const userIds = getSessionUserIds(session);
  let displayName = session.user.name?.trim() || "Player";

  try {
    const ready = await ensureMoolahSchema();
    const sql = getSql();
    if (ready && sql && userIds.length > 0) {
      const rows = await sql`
        SELECT display_name
        FROM moolah_player_profiles
        WHERE user_id = ANY(${userIds})
        ORDER BY updated_at DESC
        LIMIT 1
      `;
      if (rows[0] && typeof rows[0].display_name === "string" && rows[0].display_name.trim()) {
        displayName = rows[0].display_name.trim();
      }
    }
  } catch {
    // Fall back to session.user.name if DB is unavailable
  }

  return NextResponse.json({
    signedIn: true,
    userId: session.user.id,
    displayName,
    email: session.user.email ?? null,
  });
}

export async function PATCH(req: NextRequest) {
  const session = await getServerSession();
  if (!session) {
    return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  }

  let body: { displayName?: unknown };
  try {
    body = (await req.json()) as { displayName?: unknown };
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const displayName = sanitizeDisplayName(body.displayName);
  if (!displayName) {
    return NextResponse.json(
      { error: "Display name must be 1 to 24 characters." },
      { status: 400 },
    );
  }

  const sql = getSql();
  if (!sql) {
    return NextResponse.json(
      { error: "Database is not configured." },
      { status: 503 },
    );
  }

  await ensureMoolahSchema();
  const userIds = getSessionUserIds(session);

  await sql`
    INSERT INTO moolah_player_profiles (user_id, display_name, updated_at)
    VALUES (${session.user.id}, ${displayName}, NOW())
    ON CONFLICT (user_id)
    DO UPDATE SET display_name = EXCLUDED.display_name, updated_at = NOW()
  `;

  // Reflect updated display name on existing leaderboard entries
  if (userIds.length > 0) {
    await sql`
      UPDATE moolah_leaderboard_entries
      SET display_name = ${displayName}, updated_at = NOW()
      WHERE user_id = ANY(${userIds})
    `;
  }

  return NextResponse.json({ ok: true, displayName });
}
