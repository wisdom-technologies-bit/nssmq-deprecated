import { NextResponse } from "next/server"
import { sql } from "@/lib/database"

export async function POST(req: Request) {
  try {
    const { participationId } = await req.json()
    console.log("Submit Quiz Request Body:", { participationId })

    if (!participationId) {
      console.log("Missing participation ID in Submit Quiz request")
      return NextResponse.json({ error: "Missing participation ID" }, { status: 400 })
    }

    // Fetch all answered questions
    const answers = await sql`
      SELECT qa.question_id, qa.selected_option, q.correct_option, q.points
      FROM quiz_answers qa
      JOIN questions q ON qa.question_id = q.id
      WHERE qa.participation_id = ${participationId}
    `
    console.log("Fetched answers:", answers)

    if (answers.length === 0) {
      console.log("No answers found for this participation ID")
      return NextResponse.json({ error: "No answers found" }, { status: 404 })
    }

    // Calculate total score
    let totalScore = 0
    answers.forEach((a: any) => {
      if (a.selected_option === a.correct_option) {
        totalScore += Number(a.points)
      }
    })
    console.log(`Total score calculated: ${totalScore}`)

    // Update participant record
    await sql`
      UPDATE participants
      SET score = ${totalScore}, submitted_at = CURRENT_TIMESTAMP
      WHERE participation_id = ${participationId}
    `
    console.log(`Participant record updated for participationId=${participationId}`)

    return NextResponse.json({ message: "Quiz submitted successfully", score: totalScore })
  } catch (error) {
    console.log("Error occurred while submitting quiz")
    console.error("Submit quiz error:", error)
    return NextResponse.json({ error: "Failed to submit quiz" }, { status: 500 })
  }
}
