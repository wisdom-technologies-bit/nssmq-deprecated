export const dynamic = "force-dynamic"
import { NextResponse } from "next/server"
import { sql } from "@/lib/database"
import { cookies } from "next/headers"
import jwt from "jsonwebtoken"

export async function GET() {
  try {
    // Verify admin authentication
    const cookieStore = cookies()
    const token = cookieStore.get("admin-token")

    if (!token) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    try {
      jwt.verify(token.value, process.env.JWT_SECRET || "fallback-secret")
    } catch {
      return NextResponse.json({ error: "Invalid token" }, { status: 401 })
    }

    // Fetch comprehensive dashboard statistics
    const [
      participantStats,
      questionStats,
      programStats,
      pendingResults,
      confirmedParticipants,
      pendingPayments,
      disqualifiedCount,
      revenueStats,
    ] = await Promise.all([
      sql`SELECT COUNT(*) as total FROM participants`,
      sql`SELECT COUNT(*) as total FROM questions`,
      sql`SELECT COUNT(*) as total FROM quiz_programs WHERE is_active = true`,
      sql`SELECT COUNT(*) as total FROM participants WHERE submitted_at IS NOT NULL AND disqualified = false`,
      sql`SELECT COUNT(*) as total FROM participants WHERE payment_status = 'completed'`,
      sql`SELECT COUNT(*) as total FROM participants WHERE payment_status = 'pending'`,
      sql`SELECT COUNT(*) as total FROM participants WHERE disqualified = true`,
      sql`
        SELECT COALESCE(SUM(qp.registration_fee), 0) as total_revenue
        FROM participants p
        JOIN quiz_programs qp ON p.quiz_program_id = qp.id
        WHERE p.payment_status = 'completed'
      `,
    ])

    return NextResponse.json({
      totalParticipants: Number.parseInt(participantStats[0].total),
      totalQuestions: Number.parseInt(questionStats[0].total),
      activePrograms: Number.parseInt(programStats[0].total),
      pendingResults: Number.parseInt(pendingResults[0].total),
      confirmedParticipants: Number.parseInt(confirmedParticipants[0].total),
      pendingPayments: Number.parseInt(pendingPayments[0].total),
      disqualifiedCount: Number.parseInt(disqualifiedCount[0].total),
      totalRevenue: Number.parseFloat(revenueStats[0].total_revenue),
    })
  } catch (error) {
    console.error("Stats fetch error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
