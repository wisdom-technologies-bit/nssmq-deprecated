import { type NextRequest, NextResponse } from "next/server"
import { neon } from "@neondatabase/serverless"
import { cookies } from "next/headers"
import jwt from "jsonwebtoken"

const sql = neon(process.env.DATABASE_URL!)

// Verify admin authentication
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

    let questions
    if (programId) {
      questions = await sql`
        SELECT q.*, qp.program_name 
        FROM questions q
        LEFT JOIN quiz_programs qp ON q.quiz_program_id = qp.id
        WHERE q.quiz_program_id = ${programId}
        ORDER BY q.created_at DESC
      `
    } else {
      questions = await sql`
        SELECT q.*, qp.program_name 
        FROM questions q
        LEFT JOIN quiz_programs qp ON q.quiz_program_id = qp.id
        ORDER BY q.created_at DESC
      `
    }

    const questionsArray = Array.isArray(questions) ? questions : []

    return NextResponse.json(questionsArray, {
      headers: {
        "Cache-Control": "no-store, max-age=0",
      },
    })
  } catch (error) {
    console.error("Failed to fetch questions:", error)
    return NextResponse.json({ error: "Failed to fetch questions" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  if (!verifyAdmin(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  try {
    const body = await request.json()
    const {
      quiz_program_id,
      question_text,
      option_a,
      option_b,
      option_c,
      option_d,
      option_e,
      correct_option,
      difficulty,
      points,
      tags,
    } = body

    const result = await sql`
      INSERT INTO questions (
        quiz_program_id, question_text, option_a, option_b, option_c, option_d, option_e,
        correct_option, difficulty, points, tags
      )
      VALUES (
        ${quiz_program_id}, ${question_text}, ${option_a}, ${option_b}, ${option_c}, ${option_d}, 
        ${option_e || null}, ${correct_option}, ${difficulty}, ${points || 1}, ${tags || null}
      )
      RETURNING *
    `

    return NextResponse.json(result[0])
  } catch (error) {
    console.error("Failed to create question:", error)
    return NextResponse.json({ error: "Failed to create question" }, { status: 500 })
  }
}
