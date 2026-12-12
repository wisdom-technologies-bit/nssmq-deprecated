import { type NextRequest, NextResponse } from "next/server"
import { sql } from "@/lib/database"

export async function POST(request: NextRequest) {
  try {
    const { participationId } = await request.json()

    // Check participant exists
    const participant = await sql`
      SELECT * FROM participants WHERE participation_id = ${participationId} LIMIT 1
    `

    if (participant.length === 0) {
      return NextResponse.json({ error: "Invalid participation ID" }, { status: 404 })
    }

    const participantData = participant[0]

    // If already started, just return success (no duplicate update)
    if (participantData.started_at) {
      return NextResponse.json({ message: "Quiz already started" })
    }

    // Set start time and mark as started
    await sql`
      UPDATE participants
      SET started_at = NOW()
      WHERE participation_id = ${participationId}
    `

    return NextResponse.json({ message: "Quiz started successfully" })
  } catch (error) {
    console.error("Quiz start error:", error)
    return NextResponse.json({ error: "Failed to start quiz" }, { status: 500 })
  }
}
