import { type NextRequest, NextResponse } from "next/server"
import { neon } from "@neondatabase/serverless"
import crypto from "crypto"
import { sendBrevoEmail, generateRegistrationConfirmationEmail } from "@/lib/brevo-email"

export async function POST(request: NextRequest) {
  try {
    const body = await request.text()
const signature = request.headers.get("x-squad-signature")

if (signature && process.env.SQUAD_SECRET_KEY) {
  const expectedSignature = crypto
    .createHmac("sha512", process.env.SQUAD_SECRET_KEY)
    .update(body)
    .digest("hex")

  if (signature !== expectedSignature) {
    console.error("Invalid webhook signature")
    return NextResponse.json({ error: "Invalid signature" }, { status: 401 })
  }
}

// Parse webhook JSON safely
const webhookData = JSON.parse(body)

// Squad docs use uppercase keys, but be safe with fallback
const Event = webhookData.Event || webhookData.event
const TransactionRef = webhookData.TransactionRef || webhookData.transactionRef
const Body = webhookData.Body || webhookData.body

    if (Event === "charge_successful" || Event === "transaction_successful") {
      const sql = neon(process.env.DATABASE_URL!)

      const {
        amount,
        transaction_ref,
        gateway_ref,
        transaction_status,
        email,
        merchant_amount,
        currency,
        transaction_type,
        created_at,
        meta,
      } = Body

      // Find the participant by transaction reference
      const [participant] = await sql`
  SELECT p.id, p.participation_id, p.full_name, p.email, p.quiz_program_id, q.school_name, q.display_name
  FROM participants p
  JOIN quiz_programs q ON p.quiz_program_id = q.id
  WHERE p.payment_reference = ${transaction_ref}
  AND p.payment_status = 'pending'
`

      if (participant) {
        // Update payment status
        await sql`
  UPDATE participants 
  SET 
    payment_status = 'completed',
    paid = TRUE,
    payment_completed_at = NOW(),
    gateway_transaction_ref = ${gateway_ref}
  WHERE id = ${participant.id}
`

        // Prepare registration confirmation email
        const { htmlContent, textContent } = generateRegistrationConfirmationEmail(
  participant.full_name,
  participant.school_name,
  amount / 100,
  transaction_ref,
  participant.participation_id,
  participant.display_name
)

        try {
          // Send email through Brevo
          await sendBrevoEmail({
            to: [{ email: participant.email, name: participant.full_name }],
            subject: "Payment Successful - Registration Confirmed",
            htmlContent,
            textContent,
          })

          // Log successful email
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
              ${participant.id},
              'payment_successful',
              ${participant.email},
              'Payment Successful - Registration Confirmed',
              ${htmlContent},
              'sent',
              NOW()
            )
          `
        } catch (err) {
          console.error("Brevo email failed:", err)

          // Log failed email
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
              ${participant.id},
              'payment_successful',
              ${participant.email},
              'Payment Successful - Registration Confirmed',
              ${htmlContent},
              'failed',
              NOW()
            )
          `
        }

        console.log(`Payment successful for participant ${participant.id}: ${transaction_ref}`)
      } else {
        console.log(`No pending participant found for transaction: ${transaction_ref}`)
      }
    }

    return NextResponse.json({ status: "success" })
  } catch (error) {
    console.error("Squad webhook error:", error)
    return NextResponse.json({ error: "Webhook processing failed" }, { status: 500 })
  }
}
