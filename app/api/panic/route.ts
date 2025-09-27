import { type NextRequest, NextResponse } from "next/server"
import { getDb } from "@/lib/neon"

export async function POST(req: NextRequest) {
  try {
    const { touristId, lat, lng } = await req.json()

    if (!touristId) {
      return NextResponse.json({ error: "touristId required" }, { status: 400 })
    }

    const sql = getDb()

    // Validate tourist exists
    const [exists] = await sql<{ id: string }[]>`
      SELECT id FROM tourists WHERE id = ${touristId} LIMIT 1;
    `
    if (!exists) {
      return NextResponse.json({ error: "Tourist not found" }, { status: 404 })
    }

    // Insert location if valid
    if (typeof lat === "number" && typeof lng === "number") {
      await sql`
        INSERT INTO locations (tourist_id, lat, lng)
        VALUES (${touristId}, ${lat}, ${lng});
      `
    }

    // Always insert panic alert
    await sql`
      INSERT INTO alerts (tourist_id, type, message, lat, lng)
      VALUES (${touristId}, 'PANIC', 'Panic button pressed', 
              ${typeof lat === "number" ? lat : null}, 
              ${typeof lng === "number" ? lng : null});
    `

    return NextResponse.json({ ok: true })
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || "Server error" }, { status: 500 })
  }
}
