import { type NextRequest, NextResponse } from "next/server"
import { sql } from "@/lib/database"

export async function GET(request: NextRequest, { params }: { params: { school_name: string } }) {
  try {
    const { school_name } = params

    // Get leaderboard data with tie detection
    const leaderboard = await sql`
      WITH ranked_participants AS (
        SELECT 
          p.user_id,
          p.full_name,
          p.score,
          p.raw_points,
          p.submitted_at,
          EXTRACT(EPOCH FROM (p.submitted_at - p.started_at))::INTEGER as time_taken,
          RANK() OVER (ORDER BY p.score DESC, p.submitted_at ASC) as rank,
          COUNT(*) OVER (PARTITION BY p.score) as tie_count
        FROM participants p
        JOIN quiz_programs qp ON p.quiz_program_id = qp.id
        WHERE qp.school_name = ${school_name}
        AND p.submitted_at IS NOT NULL
        AND p.score IS NOT NULL
        AND p.disqualified = false
        ORDER BY p.score DESC, p.submitted_at ASC
      )
      SELECT 
        *,
        CASE WHEN tie_count > 1 THEN true ELSE false END as is_tied,
        CASE WHEN tie_count > 1 THEN rank ELSE null END as tie_group
      FROM ranked_participants
    `

    // Get statistics
    const stats = await sql`
      SELECT 
        COUNT(*) as total_participants,
        COUNT(CASE WHEN submitted_at IS NOT NULL THEN 1 END) as completed_quizzes,
        COALESCE(AVG(CASE WHEN score IS NOT NULL THEN score END), 0) as average_score,
        COALESCE(MAX(score), 0) as highest_score
      FROM participants p
      JOIN quiz_programs qp ON p.quiz_program_id = qp.id
      WHERE qp.school_name = ${school_name}
      AND p.disqualified = false
    `

    return NextResponse.json({
      leaderboard: leaderboard.map((entry: any) => ({
        rank: entry.rank,
        user_id: entry.user_id,
        full_name: entry.full_name,
        score: Number.parseFloat(entry.score),
        raw_points: Number.parseFloat(entry.raw_points),
        submitted_at: entry.submitted_at,
        time_taken: entry.time_taken,
        is_tied: entry.is_tied,
        tie_group: entry.tie_group,
      })),
      stats: {
        totalParticipants: Number.parseInt(stats[0].total_participants),
        completedQuizzes: Number.parseInt(stats[0].completed_quizzes),
        averageScore: Number.parseFloat(stats[0].average_score),
        highestScore: Number.parseFloat(stats[0].highest_score),
      },
    })
  } catch (error) {
    console.error("Leaderboard fetch error:", error)
    return NextResponse.json({ error: "Failed to fetch leaderboard" }, { status: 500 })
  }
}
