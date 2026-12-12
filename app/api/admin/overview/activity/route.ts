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

    // Fetch recent activities from multiple sources
    const recentRegistrations = await sql`
      SELECT 
        p.id,
        'registration' as type,
        'New participant registered: ' || p.full_name || ' (' || qp.school_name || ')' as message,
        p.registered_at as timestamp,
        CASE 
          WHEN p.payment_status = 'completed' THEN 'success'
          WHEN p.payment_status = 'pending' THEN 'warning'
          ELSE 'info'
        END as status
      FROM participants p
      JOIN quiz_programs qp ON p.quiz_program_id = qp.id
      ORDER BY p.registered_at DESC
      LIMIT 10
    `

    const recentCompletions = await sql`
      SELECT 
        p.id,
        'completion' as type,
        'Quiz completed: ' || p.full_name || ' (Score: ' || COALESCE(p.score::text, 'pending') || ')' as message,
        p.submitted_at as timestamp,
        CASE 
          WHEN p.disqualified THEN 'warning'
          ELSE 'success'
        END as status
      FROM participants p
      WHERE p.submitted_at IS NOT NULL
      ORDER BY p.submitted_at DESC
      LIMIT 10
    `

    const recentQuestions = await sql`
      SELECT 
        q.id,
        'question_added' as type,
        'New question added: ' || SUBSTRING(q.question_text, 1, 50) || '...' as message,
        q.created_at as timestamp,
        'info' as status
      FROM questions q
      ORDER BY q.created_at DESC
      LIMIT 5
    `

    // Combine and sort all activities
    const allActivities = [...recentRegistrations, ...recentCompletions, ...recentQuestions].sort(
      (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime(),
    )

    return NextResponse.json({
      activities: allActivities.slice(0, 20),
    })
  } catch (error) {
    console.error("Activity fetch error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
