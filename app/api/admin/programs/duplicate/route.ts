export const dynamic = "force-dynamic"
import { type NextRequest, NextResponse } from "next/server"
import { sql } from "@/lib/database"
import { cookies } from "next/headers"
import jwt from "jsonwebtoken"

export async function POST(request: NextRequest) {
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

    const { program_id } = await request.json()

    if (!program_id) {
      return NextResponse.json({ error: "Program ID is required" }, { status: 400 })
    }

    // Fetch original program
    const originalProgram = await sql`
      SELECT * FROM quiz_programs WHERE id = ${program_id}
    `

    if (originalProgram.length === 0) {
      return NextResponse.json({ error: "Program not found" }, { status: 404 })
    }

    const program = originalProgram[0]

    // Create duplicate program
    const duplicatedProgram = await sql`
      INSERT INTO quiz_programs (
        school_name,
        program_name,
        display_name,
        description,
        registration_fee,
        quiz_duration_minutes,
        is_active,
        is_completed,
        results_published,
        created_at,
        updated_at
      ) VALUES (
        ${program.school_name},
        ${program.program_name + " (Copy)"},
        ${(program.display_name || program.program_name) + " (Copy)"},
        ${program.description},
        ${program.registration_fee},
        ${program.quiz_duration_minutes},
        false,
        false,
        false,
        NOW(),
        NOW()
      )
      RETURNING *
    `

    // Duplicate questions
    await sql`
      INSERT INTO questions (
        quiz_program_id,
        question_text,
        option_a,
        option_b,
        option_c,
        option_d,
        option_e,
        correct_option,
        points,
        difficulty,
        tags,
        created_at,
        updated_at
      )
      SELECT 
        ${duplicatedProgram[0].id},
        question_text,
        option_a,
        option_b,
        option_c,
        option_d,
        option_e,
        correct_option,
        points,
        difficulty,
        tags,
        NOW(),
        NOW()
      FROM questions
      WHERE quiz_program_id = ${program_id}
    `

    return NextResponse.json({ program: duplicatedProgram[0] }, { status: 201 })
  } catch (error) {
    console.error("Program duplication error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
