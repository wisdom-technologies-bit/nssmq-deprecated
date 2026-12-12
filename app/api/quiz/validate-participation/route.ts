import { type NextRequest, NextResponse } from "next/server"
import { sql } from "@/lib/database"

export async function POST(request: NextRequest) {
  try {
    const { participationId, schoolName } = await request.json()

    if (!participationId || !schoolName) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    // Validate participation ID format
    if (participationId.length !== 32 || !/^[A-Za-z0-9]+$/.test(participationId)) {
      return NextResponse.json({ error: "Invalid Participation ID format" }, { status: 400 })
    }

    // Check if participation ID exists and is valid
    const participant = await sql`
      SELECT p.*, qp.is_active, qp.is_completed
      FROM participants p
      JOIN quiz_programs qp ON p.quiz_program_id = qp.id
      WHERE p.participation_id = ${participationId}
      AND qp.school_name = ${schoolName}
      LIMIT 1
    `

    if (participant.length === 0) {
      return NextResponse.json({ error: "Invalid Participation ID" }, { status: 404 })
    }

    const participantData = participant[0]

    // Check various conditions
    if (!participantData.paid) {
      return NextResponse.json({ error: "Payment required to access quiz" }, { status: 403 })
    }

    if (participantData.disqualified) {
      return NextResponse.json({ error: "This participant has been disqualified" }, { status: 403 })
    }

    if (participantData.submitted_at) {
      return NextResponse.json({ error: "Quiz already completed" }, { status: 403 })
    }

    if (!participantData.is_active || participantData.is_completed) {
      return NextResponse.json({ error: "Quiz is not currently active" }, { status: 403 })
    }

    if (participantData.in_use) {
      return NextResponse.json({ error: "This Participation ID is already in use" }, { status: 409 })
    }

    return NextResponse.json({ valid: true })
  } catch (error) {
    console.error("Validation error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
