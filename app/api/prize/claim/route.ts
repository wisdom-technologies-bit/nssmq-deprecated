import { type NextRequest, NextResponse } from "next/server"
import { neon } from "@neondatabase/serverless"

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { participant_id, account_name, account_number, bank_name, bank_code, additional_info } = body

    // Validate required fields
    if (!participant_id || !account_name || !account_number || !bank_name) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    // Validate account number format
    if (!/^\d{10}$/.test(account_number)) {
      return NextResponse.json({ error: "Account number must be exactly 10 digits" }, { status: 400 })
    }

    const sql = neon(process.env.DATABASE_URL!)

    // Check if participant exists and is eligible for prize
    const [participant] = await sql`
      SELECT 
        p.id,
        p.full_name,
        p.email,
        qa.final_score,
        qa.is_disqualified,
        (
          SELECT COUNT(*) + 1
          FROM participants p2
          JOIN quiz_attempts qa2 ON p2.id = qa2.participant_id
          WHERE p2.quiz_program_id = p.quiz_program_id
          AND qa2.is_submitted = true
          AND qa2.is_disqualified = false
          AND (qa2.final_score > qa.final_score OR 
               (qa2.final_score = qa.final_score AND qa2.completed_at < qa.completed_at))
        ) as rank
      FROM participants p
      JOIN quiz_attempts qa ON p.id = qa.participant_id
      WHERE p.id = ${participant_id}
      AND qa.is_submitted = true
      AND qa.is_disqualified = false
    `

    if (!participant) {
      return NextResponse.json({ error: "Participant not found or not eligible for prize" }, { status: 404 })
    }

    if (participant.rank > 4) {
      return NextResponse.json({ error: "Participant not in top 4 positions" }, { status: 400 })
    }

    // Check if bank details already exist
    const [existingDetails] = await sql`
      SELECT id FROM bank_details WHERE participant_id = ${participant_id}
    `

    if (existingDetails) {
      return NextResponse.json({ error: "Bank details already submitted for this participant" }, { status: 400 })
    }

    // Insert bank details
    await sql`
      INSERT INTO bank_details (
        participant_id,
        account_name,
        account_number,
        bank_name,
        bank_code,
        additional_info,
        submitted_at
      ) VALUES (
        ${participant_id},
        ${account_name},
        ${account_number},
        ${bank_name},
        ${bank_code || null},
        ${additional_info || null},
        NOW()
      )
    `

    // Log the prize claim event
    await sql`
      INSERT INTO email_logs (
        participant_id,
        email_type,
        recipient_email,
        subject,
        content,
        status,
        sent_at
      ) VALUES (
        ${participant_id},
        'prize_claim_submitted',
        ${participant.email},
        'Prize Claim Submitted - Wisdom Care Foundation',
        ${`Bank details submitted for prize claim. Rank: ${participant.rank}, Amount: ₦${participant.rank === 1 ? "250,000" : participant.rank === 2 ? "75,000" : participant.rank === 3 ? "50,000" : "25,000"}`},
        'pending',
        NOW()
      )
    `

    return NextResponse.json({
      success: true,
      message: "Bank details submitted successfully",
    })
  } catch (error) {
    console.error("Prize claim error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
