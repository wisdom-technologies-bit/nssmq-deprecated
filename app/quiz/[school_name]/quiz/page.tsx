import { QuizInterface } from "@/components/quiz-interface"
import { notFound, redirect } from "next/navigation"
import { sql } from "@/lib/database"

interface PageProps {
  params: {
    school_name: string
  }
  searchParams: {
    pid?: string
  }
}

export default async function QuizPage({ params, searchParams }: PageProps) {
  const { school_name } = params
  const { pid } = searchParams

  if (!pid) {
    redirect(`/quiz/${school_name}/start`)
  }

  // Validate participation ID and get participant info
  try {
    const participant = await sql`
      SELECT p.*, qp.program_name, qp.is_active, qp.is_completed
      FROM participants p
      JOIN quiz_programs qp ON p.quiz_program_id = qp.id
      WHERE p.participation_id = ${pid}
      AND qp.school_name = ${school_name}
      LIMIT 1
    `

    if (participant.length === 0) {
      redirect(`/quiz/${school_name}/start?error=invalid_id`)
    }

    const participantData = participant[0]

    // Check if participant has already submitted
    if (participantData.submitted_at) {
      redirect(`/quiz/${school_name}/results/${participantData.user_id}`)
    }

    // Check if participant is disqualified
    if (participantData.disqualified) {
      redirect(`/quiz/${school_name}/start?error=disqualified`)
    }

    // Check if quiz program is active
    if (!participantData.is_active || participantData.is_completed) {
      redirect(`/quiz/${school_name}/start?error=quiz_inactive`)
    }

    // Check if participant has paid
    if (!participantData.paid) {
      redirect(`/quiz/${school_name}/start?error=payment_required`)
    }

    return (
      <QuizInterface
        participationId={pid}
        schoolName={school_name}
        participantName={participantData.full_name}
        hasStarted={!!participantData.started_at}
      />
    )
  } catch (error) {
    console.error("Quiz page error:", error)
    redirect(`/quiz/${school_name}/start?error=system_error`)
  }
}
