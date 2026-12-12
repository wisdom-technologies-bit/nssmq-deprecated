export const dynamic = "force-dynamic";
import { type NextRequest, NextResponse } from "next/server"
import { sql } from "@/lib/database"
import { cookies } from "next/headers"
import jwt from "jsonwebtoken"

export async function GET(request: NextRequest) {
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

    // Fetch dashboard statistics
    const [participantStats, questionStats, programStats, resultStats] = await Promise.all([
      sql`SELECT COUNT(*) as total FROM participants`,
      sql`SELECT COUNT(*) as total FROM questions`,
      sql`SELECT COUNT(*) as total FROM quiz_programs WHERE is_active = true`,
      sql`SELECT COUNT(*) as total FROM participants WHERE submitted_at IS NOT NULL AND score IS NULL`,
    ])

    return NextResponse.json({
      totalParticipants: Number.parseInt(participantStats[0].total),
      totalQuestions: Number.parseInt(questionStats[0].total),
      activePrograms: Number.parseInt(programStats[0].total),
      pendingResults: Number.parseInt(resultStats[0].total),
    })
  } catch (error) {
    console.error("Stats fetch error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
