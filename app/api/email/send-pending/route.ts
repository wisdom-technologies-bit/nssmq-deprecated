import { type NextRequest, NextResponse } from "next/server"
import { neon } from "@neondatabase/serverless"
import {
  sendBrevoEmail,
  generateRegistrationConfirmationEmail,
  generateQuizStartNotificationEmail,
  generateResultsNotificationEmail,
} from "@/lib/brevo-email"

export async function POST(request: NextRequest) {
  try {
    const sql = neon(process.env.DATABASE_URL!)

    // Get pending emails
    const pendingEmails = await sql`
      SELECT 
        el.id,
        el.participant_id,
        el.email_type,
        el.recipient_email,
        el.subject,
        el.content,
        p.full_name,
        p.user_id,
        qp.display_name as program_name,
        qp.school_name,
        qp.registration_fee,
        qp.quiz_start_date,
        qp.quiz_end_date,
        qa.final_score,
        p.payment_reference
      FROM email_logs el
      JOIN participants p ON el.participant_id = p.id
      JOIN quiz_programs qp ON p.quiz_program_id = qp.id
      LEFT JOIN quiz_attempts qa ON p.id = qa.participant_id
      WHERE el.status = 'pending'
      ORDER BY el.created_at ASC
      LIMIT 10
    `

    let sentCount = 0
    let errorCount = 0

    for (const email of pendingEmails) {
      try {
        let emailContent

        switch (email.email_type) {
          case "registration_confirmation":
            emailContent = generateRegistrationConfirmationEmail(
              email.full_name,
              email.program_name,
              email.registration_fee,
              email.payment_reference,
            )
            break

          case "quiz_start_notification":
            emailContent = generateQuizStartNotificationEmail(
              email.full_name,
              email.program_name,
              new Date(email.quiz_start_date),
              new Date(email.quiz_end_date),
              email.school_name,
            )
            break

          case "results_notification":
            // Get participant ranking
            const [rankData] = await sql`
              SELECT 
                COUNT(*) as total_participants,
                (
                  SELECT COUNT(*) + 1
                  FROM participants p2
                  JOIN quiz_attempts qa2 ON p2.id = qa2.participant_id
                  WHERE p2.quiz_program_id = ${email.participant_id}
                  AND qa2.is_submitted = true
                  AND qa2.is_disqualified = false
                  AND (qa2.final_score > ${email.final_score} OR 
                       (qa2.final_score = ${email.final_score} AND qa2.completed_at < qa.completed_at))
                ) as rank
              FROM participants p
              JOIN quiz_attempts qa ON p.id = qa.participant_id
              WHERE p.quiz_program_id = (
                SELECT quiz_program_id FROM participants WHERE id = ${email.participant_id}
              )
              AND qa.is_submitted = true
              AND qa.is_disqualified = false
            `

            emailContent = generateResultsNotificationEmail(
              email.full_name,
              email.program_name,
              email.final_score,
              rankData.rank,
              rankData.total_participants,
              email.school_name,
              email.user_id,
            )
            break

          default:
            // For custom emails, use the stored content
            emailContent = {
              htmlContent: email.content,
              textContent: email.content.replace(/<[^>]*>/g, ""), // Strip HTML for text version
            }
        }

        await sendBrevoEmail({
          to: [{ email: email.recipient_email, name: email.full_name }],
          subject: email.subject,
          htmlContent: emailContent.htmlContent,
          textContent: emailContent.textContent,
          tags: ["scholarship-platform", email.email_type],
        })

        // Mark as sent
        await sql`
          UPDATE email_logs 
          SET status = 'sent', sent_at = NOW() 
          WHERE id = ${email.id}
        `

        sentCount++
      } catch (emailError) {
        console.error(`Failed to send email ${email.id}:`, emailError)

        // Mark as failed
        await sql`
          UPDATE email_logs 
          SET status = 'failed', error_message = ${emailError instanceof Error ? emailError.message : "Unknown error"}
          WHERE id = ${email.id}
        `

        errorCount++
      }
    }

    return NextResponse.json({
      success: true,
      sent: sentCount,
      errors: errorCount,
      message: `Processed ${sentCount + errorCount} emails. ${sentCount} sent, ${errorCount} failed.`,
    })
  } catch (error) {
    console.error("Email processing error:", error)
    return NextResponse.json({ error: "Failed to process emails" }, { status: 500 })
  }
}
