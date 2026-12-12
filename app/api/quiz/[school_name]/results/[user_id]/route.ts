import { type NextRequest, NextResponse } from "next/server"
import { sql } from "@/lib/database"

export async function GET(request: NextRequest, { params }: { params: { school_name: string; user_id: string } }) {
  try {
    const { school_name, user_id } = params

    // Get participant result with ranking
    const participantResult = await sql`
      WITH ranked_participants AS (
        SELECT 
          p.*,
          RANK() OVER (ORDER BY p.score DESC, p.submitted_at ASC) as rank,
          COUNT(*) OVER () as total_participants,
          COUNT(*) OVER (PARTITION BY p.score) as tie_count
        FROM participants p
        JOIN quiz_programs qp ON p.quiz_program_id = qp.id
        WHERE qp.school_name = ${school_name}
        AND p.submitted_at IS NOT NULL
        AND p.score IS NOT NULL
        AND p.disqualified = false
      )
      SELECT 
        rp.*,
        qp.program_name,
        EXTRACT(EPOCH FROM (rp.submitted_at - rp.started_at))::INTEGER as time_taken,
        CASE WHEN tie_count > 1 THEN true ELSE false END as is_tied,
        CASE WHEN tie_count > 1 THEN rank ELSE null END as tie_group
      FROM ranked_participants rp
      JOIN quiz_programs qp ON rp.quiz_program_id = qp.id
      WHERE rp.user_id = ${user_id}
      LIMIT 1
    `

    if (participantResult.length === 0) {
      return NextResponse.json({ error: "Result not found" }, { status: 404 })
    }

    const participant = participantResult[0]

    // Get question breakdown
    const questionBreakdown = await sql`
      SELECT 
        COUNT(CASE WHEN q.difficulty = 'standard' AND a.is_correct = true THEN 1 END) as correct_standard,
        COUNT(CASE WHEN q.difficulty = 'hard' AND a.is_correct = true THEN 1 END) as correct_hard,
        COUNT(CASE WHEN q.difficulty = 'standard' THEN 1 END) as total_standard,
        COUNT(CASE WHEN q.difficulty = 'hard' THEN 1 END) as total_hard
      FROM attempts a
      JOIN questions q ON a.question_id = q.id
      WHERE a.participation_id = ${participant.participation_id}
    `

    const breakdown = questionBreakdown[0]
    const standardPoints = Number.parseInt(breakdown.correct_standard) * 3.99
    const hardPoints = Number.parseInt(breakdown.correct_hard) * 4.5

    // Determine prize eligibility
    let prizeInfo = null
    if (participant.rank <= 4) {
      const prizeAmounts = { 1: 250000, 2: 75000, 3: 50000, 4: 25000 }
      prizeInfo = {
        position: participant.rank,
        amount: prizeAmounts[participant.rank as keyof typeof prizeAmounts],
        eligible: true,
      }
    }

    return NextResponse.json({
      participant: {
        user_id: participant.user_id,
        full_name: participant.full_name,
        matric_number: participant.matric_number,
        level: participant.level,
        email: participant.email,
      },
      quiz: {
        score: Number.parseFloat(participant.score),
        raw_points: Number.parseFloat(participant.raw_points),
        rank: participant.rank,
        total_participants: participant.total_participants,
        submitted_at: participant.submitted_at,
        time_taken: participant.time_taken,
        is_tied: participant.is_tied,
        tie_group: participant.tie_group,
      },
      breakdown: {
        correct_standard: Number.parseInt(breakdown.correct_standard),
        correct_hard: Number.parseInt(breakdown.correct_hard),
        total_standard: Number.parseInt(breakdown.total_standard),
        total_hard: Number.parseInt(breakdown.total_hard),
        standard_points: standardPoints,
        hard_points: hardPoints,
        max_points: 107.73,
      },
      prize_info: prizeInfo,
    })
  } catch (error) {
    console.error("Personal result fetch error:", error)
    return NextResponse.json({ error: "Failed to fetch result" }, { status: 500 })
  }
}
