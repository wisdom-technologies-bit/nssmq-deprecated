import { NextResponse } from "next/server"
import { sql } from "@/lib/database"

export async function POST(req: Request) {
  try {
    const { participationId, violationType, ipAddress } = await req.json()

    // Basic validation
    if (!participationId || !violationType) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    // Insert violation record into violation_logs table
    await sql`
      INSERT INTO violation_logs (participation_id, violation_type, ip_address, occurred_at)
      VALUES (${participationId}, ${violationType}, ${ipAddress || null}, CURRENT_TIMESTAMP)
    `

    return NextResponse.json({ message: "Violation logged successfully" })
  } catch (error) {
    console.error("Violation log error:", error)
    return NextResponse.json({ error: "Failed to log violation" }, { status: 500 })
  }
}
