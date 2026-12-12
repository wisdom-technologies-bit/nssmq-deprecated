import { type NextRequest, NextResponse } from "next/server"
import { neon } from "@neondatabase/serverless"
import { verifyAdminToken } from "@/lib/auth"

export async function POST(request: NextRequest) {
  try {
    const adminUser = await verifyAdminToken(request)
    if (!adminUser) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { quiz_program_id } = await request.json()

    if (!quiz_program_id) {
      return NextResponse.json({ error: "Quiz program ID is required" }, { status: 400 })
    }

    const sql = neon(process.env.DATABASE_URL!)

    // Get all confirmed participants for the program
    const participants = await sql`
      SELECT 
        p.id,
        p.full_name,
        p.email,
        qp.display_name as program_name,
        qp.school_name,
        qp.quiz_start_date,
        qp.quiz_end_date
      FROM participants p
      JOIN quiz_programs qp ON p.quiz_program_id = qp.id
      WHERE p.quiz_program_id = ${quiz_program_id}
      AND p.payment_status = 'completed'
      AND NOT EXISTS (
        SELECT 1 FROM email_logs el 
        WHERE el.participant_id = p.id 
        AND el.email_type = 'quiz_start_notification'
      )
    `

    // Queue quiz start notifications
    for (const participant of participants) {
      await sql`
        INSERT INTO email_logs (
          participant_id,
          email_type,
          recipient_email,
          subject,
          content,
          status,
          created_at
        ) VALUES (
          ${participant.id},
          'quiz_start_notification',
          ${participant.email},
          'Quiz Now Available - ${participant.program_name}',
          'Quiz start notification for ${participant.program_name}',
          'pending',
          NOW()
        )
      `
    }

    return NextResponse.json({
      success: true,
      message: `Queued quiz start notifications for ${participants.length} participants`,
    })
  } catch (error) {
    console.error("Quiz notification error:", error)
    return NextResponse.json({ error: "Failed to queue notifications" }, { status: 500 })
  }
}
