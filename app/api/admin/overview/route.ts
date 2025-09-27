import { type NextRequest, NextResponse } from "next/server"
import { getDb } from "@/lib/neon"

export async function GET(_req: NextRequest) {
  try {
    const sql = getDb()

    // total tourists
    const [{ count: tourists }] = await sql<{ count: string }[]>`
      SELECT COUNT(*)::text as count FROM tourists;
    `

    // unresolved alerts
    const [{ count: openAlerts }] = await sql<{ count: string }[]>`
      SELECT COUNT(*)::text as count FROM alerts WHERE resolved = FALSE;
    `

    // latest location per tourist (or null if none yet)
    const latestLocations = await sql<
      { tourist_id: string; full_name: string; lat: number | null; lng: number | null; created_at: string | null }[]
    >`
      SELECT t.id AS tourist_id,
             t.full_name,
             l.lat,
             l.lng,
             l.created_at
      FROM tourists t
      LEFT JOIN LATERAL (
        SELECT lat, lng, created_at
        FROM locations
        WHERE tourist_id = t.id
        ORDER BY created_at DESC
        LIMIT 1
      ) l ON TRUE
      ORDER BY t.created_at DESC
      LIMIT 50;
    `

    // most recent alerts
    const recentAlerts = await sql<
      { id: number; tourist_id: string | null; type: string; message: string | null; created_at: string }[]
    >`
      SELECT id, tourist_id, type, message, created_at
      FROM alerts
      ORDER BY created_at DESC
      LIMIT 50;
    `

    return NextResponse.json({
      counts: { tourists: Number(tourists), openAlerts: Number(openAlerts) },
      latestLocations,
      recentAlerts,
    })
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || "Server error" }, { status: 500 })
  }
}
