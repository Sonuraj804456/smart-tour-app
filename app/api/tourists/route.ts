import { type NextRequest, NextResponse } from "next/server"
import { getDb } from "@/lib/neon"

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const {
      fullName,
      documentId,
      phone,
      email,
      emergencyContactName,
      emergencyContactPhone,
      tripStart,
      tripEnd,
    } = body || {}

    if (!fullName) {
      return NextResponse.json({ error: "fullName is required" }, { status: 400 })
    }

    const sql = getDb()

    // Insert tourist
    const rows = await sql<{ id: string }[]>`
      INSERT INTO tourists (
        full_name,
        document_id,
        phone,
        email,
        emergency_contact_name,
        emergency_contact_phone,
        trip_start,
        trip_end,
        blockchain_id_hash,
        created_at
      )
      VALUES (
        ${fullName},
        ${documentId || null},
        ${phone || null},
        ${email || null},
        ${emergencyContactName || null},
        ${emergencyContactPhone || null},
        ${tripStart || null},  -- pass ISO string directly, let Postgres parse
        ${tripEnd || null},
        ${null},                -- placeholder for blockchain hash
        NOW()
      )
      RETURNING id;
    `

    return NextResponse.json({ id: rows[0].id })
  } catch (err: any) {
    console.error("Error creating tourist:", err)
    return NextResponse.json({ error: err?.message || "Server error" }, { status: 500 })
  }
}
