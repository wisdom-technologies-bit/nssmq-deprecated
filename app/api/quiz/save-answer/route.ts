import { NextResponse } from "next/server"
import { sql } from "@/lib/database"

export async function POST(req: Request) {
  try {
    const { participationId, questionId, selectedOption } = await req.json()
    console.log("Save Answer Request Body:", { participationId, questionId, selectedOption })

    if (!participationId || !questionId || !selectedOption) {
      console.log("Missing fields in Save Answer request")
      return NextResponse.json({ error: "Missing fields" }, { status: 400 })
    }

    // Check if answer already exists
    const existing = await sql`
      SELECT * FROM quiz_answers
      WHERE participation_id = ${participationId} AND question_id = ${questionId}
    `
    console.log("Existing answer found:", existing.length > 0)

    if (existing.length > 0) {
      console.log(`Updating answer for participationId=${participationId}, questionId=${questionId}`)
      await sql`
        UPDATE quiz_answers
        SET selected_option = ${selectedOption}, answered_at = CURRENT_TIMESTAMP
        WHERE participation_id = ${participationId} AND question_id = ${questionId}
      `
    } else {
      console.log(`Inserting new answer for participationId=${participationId}, questionId=${questionId}`)
      await sql`
        INSERT INTO quiz_answers (participation_id, question_id, selected_option)
        VALUES (${participationId}, ${questionId}, ${selectedOption})
      `
    }

    console.log("Answer saved successfully")
    return NextResponse.json({ message: "Answer saved successfully" })
  } catch (error) {
    console.log("Error occurred while saving answer")
    console.error("Save answer error:", error)
    return NextResponse.json({ error: "Failed to save answer" }, { status: 500 })
  }
}
