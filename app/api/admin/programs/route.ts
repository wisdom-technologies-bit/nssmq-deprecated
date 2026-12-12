export const dynamic = "force-dynamic"
import { type NextRequest, NextResponse } from "next/server"
import { sql } from "@/lib/database"
import { cookies } from "next/headers"
import jwt from "jsonwebtoken"

// GET all programs with stats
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

    const programs = await sql`
      SELECT 
        qp.*,
        COUNT(DISTINCT p.id) as participant_count,
        COUNT(DISTINCT q.id) as question_count
      FROM quiz_programs qp
      LEFT JOIN participants p ON qp.id = p.quiz_program_id
      LEFT JOIN questions q ON qp.id = q.quiz_program_id
      GROUP BY qp.id
      ORDER BY qp.created_at DESC
    `

    return NextResponse.json({ programs })
  } catch (error) {
    console.error("Programs fetch error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

// POST create new program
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

    const body = await request.json()
    const {
      school_name,
      program_name,
      display_name,
      description,
      registration_fee,
      start_date,
      end_date,
      registration_deadline,
      quiz_duration_minutes,
      is_active,
    } = body

    if (!school_name || !program_name) {
      return NextResponse.json({ error: "School name and program name are required" }, { status: 400 })
    }

    // Insert new program
    const result = await sql`
      INSERT INTO quiz_programs (
        school_name,
        program_name,
        display_name,
        description,
        registration_fee,
        start_date,
        end_date,
        registration_deadline,
        quiz_duration_minutes,
        is_active,
        is_completed,
        results_published,
        created_at,
        updated_at
      ) VALUES (
        ${school_name},
        ${program_name},
        ${display_name || program_name},
        ${description || null},
        ${registration_fee || 1000},
        ${start_date || null},
        ${end_date || null},
        ${registration_deadline || null},
        ${quiz_duration_minutes || 60},
        ${is_active !== false},
        false,
        false,
        NOW(),
        NOW()
      )
      RETURNING *
    `

    return NextResponse.json({ program: result[0] }, { status: 201 })
  } catch (error) {
    console.error("Program creation error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
