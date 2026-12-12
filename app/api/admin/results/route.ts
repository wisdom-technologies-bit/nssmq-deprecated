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

    if (!programId) {
      return NextResponse.json({ error: "Program ID is required" }, { status: 400 })
    }

    // Updated query — changed quizzes → quiz_programs
    const results = await sql`
      SELECT 
        p.id,
        p.full_name,
        p.email,
        p.score,
        p.score,
        p.disqualified,
        p.submitted_at,
        p.violation_count,
        CASE WHEN bd.id IS NOT NULL THEN true ELSE false END AS has_bank_details
      FROM participants p
      INNER JOIN quiz_programs qp ON p.quiz_program_id = qp.id
      LEFT JOIN bank_details bd ON p.id = bd.participation_id
      WHERE p.quiz_program_id = ${programId}
        AND p.submitted_at IS NOT NULL
      ORDER BY p.score ASC, p.score DESC
    `

    const resultsArray = Array.isArray(results) ? results : []

    return NextResponse.json(resultsArray, {
      headers: {
        "Cache-Control": "no-store, max-age=0",
      },
    })
  } catch (error) {
    console.error("Failed to fetch results:", error)
    return NextResponse.json({ error: "Failed to fetch results" }, { status: 500 })
  }
}
