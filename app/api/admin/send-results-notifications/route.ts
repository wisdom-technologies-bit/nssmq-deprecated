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

    // Get all participants who completed the quiz
    const participants = await sql`
      SELECT 
        p.id,
        p.full_name,
        p.email,
        p.user_id,
        qa.final_score,
        qp.display_name as program_name,
        qp.school_name
      FROM participants p
      JOIN quiz_attempts qa ON p.id = qa.participant_id
      JOIN quiz_programs qp ON p.quiz_program_id = qp.id
      WHERE p.quiz_program_id = ${quiz_program_id}
      AND qa.is_submitted = true
      AND NOT EXISTS (
        SELECT 1 FROM email_logs el 
        WHERE el.participant_id = p.id 
        AND el.email_type = 'results_notification'
      )
    `

    // Queue results notifications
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
          'results_notification',
          ${participant.email},
          'Quiz Results Available - ${participant.program_name}',
          'Results notification for ${participant.program_name}',
          'pending',
          NOW()
        )
      `
    }

    return NextResponse.json({
      success: true,
      message: `Queued results notifications for ${participants.length} participants`,
    })
  } catch (error) {
    console.error("Results notification error:", error)
    return NextResponse.json({ error: "Failed to queue notifications" }, { status: 500 })
  }
}
