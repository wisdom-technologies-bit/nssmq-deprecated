import { type NextRequest, NextResponse } from "next/server"
import { sql } from "@/lib/database"

export async function POST(request: NextRequest) {
  try {
    const { participationId, schoolName } = await request.json()

    // Get participant and quiz program info
    const participant = await sql`
      SELECT p.*, qp.id as quiz_program_id
      FROM participants p
      JOIN quiz_programs qp ON p.quiz_program_id = qp.id
      WHERE p.participation_id = ${participationId}
      AND qp.school_name = ${schoolName}
      LIMIT 1
    `

    if (participant.length === 0) {
      return NextResponse.json({ error: "Invalid participation" }, { status: 404 })
    }

    const participantData = participant[0]

    // Check if questions are already assigned
    let assignedQuestions = await sql`
      SELECT qa.question_id, qa.question_order, q.*
      FROM question_assignments qa
      JOIN questions q ON qa.question_id = q.id
      WHERE qa.participation_id = ${participationId}
      ORDER BY qa.question_order
    `

    // If no questions assigned, select and assign them
    if (assignedQuestions.length === 0) {
      // Get hard questions (3 random from available hard questions)
      const hardQuestions = await sql`
        SELECT * FROM questions
        WHERE quiz_program_id = ${participantData.quiz_program_id}
        AND difficulty = 'hard'
        ORDER BY RANDOM()
        LIMIT 3
      `

      // Get standard questions (27 random from available standard questions)
      const standardQuestions = await sql`
        SELECT * FROM questions
        WHERE quiz_program_id = ${participantData.quiz_program_id}
        AND difficulty = 'standard'
        ORDER BY RANDOM()
        LIMIT 27
      `

      // Combine and shuffle questions
      const allQuestions = [...hardQuestions, ...standardQuestions]
      const shuffledQuestions = allQuestions.sort(() => Math.random() - 0.5)

      // Assign questions to participant
      for (let i = 0; i < shuffledQuestions.length; i++) {
        await sql`
          INSERT INTO question_assignments (participation_id, question_id, question_order)
          VALUES (${participationId}, ${shuffledQuestions[i].id}, ${i + 1})
        `
      }

      // Re-fetch assigned questions
      assignedQuestions = await sql`
        SELECT qa.question_id, qa.question_order, q.*
        FROM question_assignments qa
        JOIN questions q ON qa.question_id = q.id
        WHERE qa.participation_id = ${participationId}
        ORDER BY qa.question_order
      `
    }

    // Get existing answers
    const existingAnswers = await sql`
      SELECT question_id, selected_answer
      FROM attempts
      WHERE participation_id = ${participationId}
    `

    const answersMap = existingAnswers.reduce((acc: Record<number, string>, answer: any) => {
      acc[answer.question_id] = answer.selected_answer
      return acc
    }, {})

    // Calculate time remaining if quiz has started
    let timeRemaining = 35 * 60 // 35 minutes in seconds
    if (participantData.started_at) {
      const startTime = new Date(participantData.started_at).getTime()
      const currentTime = new Date().getTime()
      const elapsedSeconds = Math.floor((currentTime - startTime) / 1000)
      timeRemaining = Math.max(0, 35 * 60 - elapsedSeconds)
    }

    return NextResponse.json({
      questions: assignedQuestions.map((q: any) => ({
        id: q.id,
        question_text: q.question_text,
        option_a: q.option_a,
        option_b: q.option_b,
        option_c: q.option_c,
        option_d: q.option_d,
        option_e: q.option_e,
        points: q.points,
      })),
      existingAnswers: answersMap,
      hasStarted: !!participantData.started_at,
      timeRemaining,
      violationCount: participantData.violation_count,
    })
  } catch (error) {
    console.error("Quiz initialization error:", error)
    return NextResponse.json({ error: "Failed to initialize quiz" }, { status: 500 })
  }
}
