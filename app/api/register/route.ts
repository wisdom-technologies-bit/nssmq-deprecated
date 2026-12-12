import { type NextRequest, NextResponse } from "next/server"
import { neon } from "@neondatabase/serverless"
import { generateSecureId, generateUniqueUserId, generateParticipationId } from "@/lib/database"
import { generateTransactionRef } from "@/lib/squad-payment"

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { fullName, matricNumber, level, email, phone, schoolName } = body

    // Validate required fields
    if (!fullName || !matricNumber || !level || !email || !schoolName) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(email)) {
      return NextResponse.json({ error: "Invalid email address" }, { status: 400 })
    }

    const sql = neon(process.env.DATABASE_URL!)

    // Check if quiz program exists and is active
    const [program] = await sql`
      SELECT id, school_name, registration_fee, is_active, registration_deadline
      FROM quiz_programs 
      WHERE LOWER(school_name) = LOWER(${schoolName})
      AND is_active = true
      AND (registration_deadline IS NULL OR registration_deadline > NOW())
    `

    if (!program) {
      return NextResponse.json({ error: "Quiz program not found or registration closed" }, { status: 404 })
    }

    // Check if participant already exists
    const [existingParticipant] = await sql`
      SELECT id FROM participants 
      WHERE email = ${email} 
      AND quiz_program_id = ${program.id}
    `

    if (existingParticipant) {
      return NextResponse.json({ error: "You have already registered for this quiz" }, { status: 409 })
    }

    // Check matric number uniqueness for this program
    const [existingMatric] = await sql`
      SELECT id FROM participants 
      WHERE matric_number = ${matricNumber} 
      AND quiz_program_id = ${program.id}
    `

    if (existingMatric) {
      return NextResponse.json({ error: "This matric number is already registered" }, { status: 409 })
    }

    // Generate participant ID and payment reference
const participantId = generateSecureId()
const participationId = generateParticipationId()
const paymentReference = generateTransactionRef()
const userId = await generateUniqueUserId()
    // Create participant record
    await sql`
      INSERT INTO participants (
        id,
        participation_id,
        quiz_program_id,
        user_id,
        full_name,
        matric_number,
        level,
        email,
        phone,
        payment_reference,
        payment_status,
        registration_date
      ) VALUES (
        ${participantId},
        ${participationId},
        ${program.id},
        ${userId},
        ${fullName},
        ${matricNumber},
        ${level},
        ${email},
        ${phone || null},
        ${paymentReference},
        'pending',
        NOW()
      )
    `

    // Return payment configuration for Squad widget
    return NextResponse.json({
      success: true,
      participantId,
      paymentReference,
      amount: program.registration_fee * 100, // Convert to kobo
      email,
      customerName: fullName,
      message: "Registration initiated. Please complete payment to confirm your registration.",
    })
  } catch (error) {
    console.error("Registration error:", error)
    return NextResponse.json({ error: "Registration failed. Please try again." }, { status: 500 })
  }
}
