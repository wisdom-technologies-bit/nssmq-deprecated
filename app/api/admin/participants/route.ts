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

    const participants = await sql`
  SELECT 
    p.id,
    p.full_name,
    p.email,
    p.phone,
    p.matric_number,
    p.level,
    p.paid,
    p.payment_status,
    p.payment_reference,
    p.gateway_transaction_ref,
    p.registered_at AS registered_at
  FROM participants p
  WHERE p.quiz_program_id = ${programId}
  ORDER BY p.registered_at DESC
`

    const participantsArray = Array.isArray(participants) ? participants : []

    return NextResponse.json(participantsArray, {
      headers: {
        "Cache-Control": "no-store, max-age=0",
      },
    })
  } catch (error) {
    console.error("Failed to fetch participants:", error)
    return NextResponse.json({ error: "Failed to fetch participants" }, { status: 500 })
  }
}
