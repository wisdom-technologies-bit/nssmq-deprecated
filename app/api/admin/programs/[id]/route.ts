export const dynamic = "force-dynamic"
import { type NextRequest, NextResponse } from "next/server"
import { sql } from "@/lib/database"
import { cookies } from "next/headers"
import jwt from "jsonwebtoken"

// PATCH update program
export async function PATCH(request: NextRequest, { params }: { params: { id: string } }) {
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

    const programId = Number.parseInt(params.id)
    const body = await request.json()

    // Build dynamic update query
    const updates: string[] = []
    const values: any[] = []
    let paramIndex = 1

    Object.entries(body).forEach(([key, value]) => {
      updates.push(`${key} = $${paramIndex}`)
      values.push(value)
      paramIndex++
    })

    if (updates.length === 0) {
      return NextResponse.json({ error: "No fields to update" }, { status: 400 })
    }

    updates.push(`updated_at = NOW()`)

    const query = `
      UPDATE quiz_programs 
      SET ${updates.join(", ")}
      WHERE id = $${paramIndex}
      RETURNING *
    `

    values.push(programId)

    const result = await sql(query, values)

    if (result.length === 0) {
      return NextResponse.json({ error: "Program not found" }, { status: 404 })
    }

    return NextResponse.json({ program: result[0] })
  } catch (error) {
    console.error("Program update error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

// DELETE program
export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) {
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

    const programId = Number.parseInt(params.id)

    // Delete program (cascade will handle related records)
    await sql`DELETE FROM quiz_programs WHERE id = ${programId}`

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Program deletion error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
