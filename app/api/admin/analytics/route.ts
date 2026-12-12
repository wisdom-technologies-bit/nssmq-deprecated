import { type NextRequest, NextResponse } from "next/server"
import { neon } from "@neondatabase/serverless"
import { cookies } from "next/headers"
import jwt from "jsonwebtoken"

const sql = neon(process.env.DATABASE_URL!)

function verifyAdmin(request: NextRequest) {
  const cookieStore = cookies()
  const token = cookieStore.get("admin-token")?.value

  if (!token) {
    return false
  }

  try {
    jwt.verify(token, process.env.JWT_SECRET || "fallback-secret")
    return true
  } catch {
    return false
  }
}

export async function GET(request: NextRequest) {
  if (!verifyAdmin(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  try {
    const { searchParams } = new URL(request.url)
    const programId = searchParams.get("program_id")

    // Get overall statistics
    const overallStats = await sql`
      SELECT 
        COUNT(DISTINCT p.id) as total_participants,
        COUNT(DISTINCT CASE WHEN a.id IS NOT NULL THEN p.id END) as completed_quizzes,
        COUNT(DISTINCT CASE WHEN p.payment_status = 'completed' THEN p.id END) as successful_payments,
        COALESCE(AVG(CASE WHEN a.id IS NOT NULL THEN p.score END), 0) as average_score
      FROM participants p
      LEFT JOIN attempts a ON p.id = a.participation_id
      LEFT JOIN bank_details bd ON p.id = bd.participation_id
      ${programId ? sql`WHERE p.quiz_program_id = ${Number.parseInt(programId)}` : sql``}
    `

    // Get program-wise breakdown
    const programStats = await sql`
      SELECT 
        qp.id,
        qp.program_name,
        qp.school_name,
        COUNT(DISTINCT p.id) as participants,
        COUNT(DISTINCT CASE WHEN a.id IS NOT NULL THEN p.id END) as completed,
        COALESCE(AVG(CASE WHEN a.id IS NOT NULL THEN p.score END), 0) as avg_score
      FROM quiz_programs qp
      LEFT JOIN participants p ON qp.id = p.quiz_program_id
      LEFT JOIN attempts a ON p.id = a.participation_id
      ${programId ? sql`WHERE qp.id = ${Number.parseInt(programId)}` : sql``}
      GROUP BY qp.id, qp.program_name, qp.school_name
      ORDER BY participants DESC
    `

    // Get daily registration trends (last 30 days)
    const registrationTrends = await sql`
      SELECT 
        DATE(p.registered_at) as date,
        COUNT(*) as registrations
      FROM participants p
      ${programId ? sql`WHERE p.quiz_program_id = ${Number.parseInt(programId)}` : sql``}
      WHERE p.registered_at >= NOW() - INTERVAL '30 days'
      GROUP BY DATE(p.registered_at)
      ORDER BY date DESC
    `

    // Get score distribution
    const scoreDistribution = await sql`
      SELECT 
        CASE 
          WHEN p.score >= 90 THEN '90-100'
          WHEN p.score >= 80 THEN '80-89'
          WHEN p.score >= 70 THEN '70-79'
          WHEN p.score >= 60 THEN '60-69'
          WHEN p.score >= 50 THEN '50-59'
          ELSE '0-49'
        END as score_range,
        COUNT(*) as count
      FROM participants p
      WHERE p.score IS NOT NULL
      ${programId ? sql`AND p.quiz_program_id = ${Number.parseInt(programId)}` : sql``}
      GROUP BY score_range
      ORDER BY score_range DESC
    `

    return NextResponse.json({
      overall: overallStats[0],
      programs: programStats,
      trends: registrationTrends,
      scoreDistribution,
    })
  } catch (error) {
    console.error("Failed to fetch analytics:", error)
    return NextResponse.json({ error: "Failed to fetch analytics" }, { status: 500 })
  }
}
