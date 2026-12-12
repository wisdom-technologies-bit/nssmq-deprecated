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

export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  if (!verifyAdmin(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  try {
    const result = await sql`
      SELECT * FROM questions WHERE id = ${Number.parseInt(params.id)}
    `

    if (result.length === 0) {
      return NextResponse.json({ error: "Question not found" }, { status: 404 })
    }

    return NextResponse.json(result[0])
  } catch (error) {
    console.error("Failed to fetch question:", error)
    return NextResponse.json({ error: "Failed to fetch question" }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) {
  if (!verifyAdmin(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  try {
    await sql`DELETE FROM questions WHERE id = ${Number.parseInt(params.id)}`
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Failed to delete question:", error)
    return NextResponse.json({ error: "Failed to delete question" }, { status: 500 })
  }
}

export async function PUT(request: NextRequest, { params }: { params: { id: string } }) {
  if (!verifyAdmin(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  try {
    const body = await request.json()
    const {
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
      UPDATE questions
      SET 
        question_text = ${question_text},
        option_a = ${option_a},
        option_b = ${option_b},
        option_c = ${option_c},
        option_d = ${option_d},
        option_e = ${option_e || null},
        correct_option = ${correct_option},
        difficulty = ${difficulty},
        points = ${points},
        tags = ${tags || null},
        updated_at = NOW()
      WHERE id = ${Number.parseInt(params.id)}
      RETURNING *
    `

    return NextResponse.json(result[0])
  } catch (error) {
    console.error("Failed to update question:", error)
    return NextResponse.json({ error: "Failed to update question" }, { status: 500 })
  }
}
