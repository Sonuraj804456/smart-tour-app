import { type NextRequest, NextResponse } from "next/server"
import { getDb } from "@/lib/neon"

function haversineMeters(lat1: number, lon1: number, lat2: number, lon2: number) {
  const toRad = (v: number) => (v * Math.PI) / 180
  const R = 6371000 // meters
  const dLat = toRad(lat2 - lat1)
  const dLon = toRad(lon2 - lon1)
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
  return R * c
}

export async function POST(req: NextRequest) {
  try {
    const { touristId, lat, lng } = await req.json()
    if (!touristId || typeof lat !== "number" || typeof lng !== "number") {
      return NextResponse.json({ error: "touristId, lat, lng required" }, { status: 400 })
    }

    const sql = getDb()
    await sql`INSERT INTO locations (tourist_id, lat, lng) VALUES (${touristId}, ${lat}, ${lng});`

    // Load geofences
    const geofences = await sql<
      { id: number; name: string; center_lat: number; center_lng: number; radius_m: number; risk_level: string }[]
    >`SELECT id, name, center_lat, center_lng, radius_m, risk_level FROM geofences;`

    const triggered: Array<{ id: number; name: string; distance: number }> = []
    for (const g of geofences) {
      const d = haversineMeters(lat, lng, g.center_lat, g.center_lng)
      if (d <= g.radius_m) {
        triggered.push({ id: g.id, name: g.name, distance: Math.round(d) })
      }
    }

    if (triggered.length > 0) {
      const msg = `Entered restricted/high-risk zone(s): ${triggered
        .map((t) => `${t.name} (~${t.distance}m)`)
        .join(", ")}`
      await sql`
        INSERT INTO alerts (tourist_id, type, message, lat, lng)
        VALUES (${touristId}, 'GEOFENCE', ${msg}, ${lat}, ${lng});
      `
      // Optionally reduce safety score slightly
      await sql`UPDATE tourists SET safety_score = GREATEST(safety_score - 5, 0) WHERE id = ${touristId};`
    }

    return NextResponse.json({ ok: true, geofenceAlerts: triggered.length })
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || "Server error" }, { status: 500 })
  }
}
