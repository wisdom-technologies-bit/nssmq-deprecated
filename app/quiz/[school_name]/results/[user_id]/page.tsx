import { PersonalResultView } from "@/components/personal-result-view"
import { Button } from "@/components/ui/button"
import { ArrowLeft } from "lucide-react"
import Link from "next/link"
import { notFound } from "next/navigation"
import { sql } from "@/lib/database"

interface PageProps {
  params: {
    school_name: string
    user_id: string
  }
}

export default async function PersonalResultPage({ params }: PageProps) {
  const { school_name, user_id } = params

  // Validate user_id format (6 characters alphanumeric)
  if (user_id.length !== 6 || !/^[A-Za-z0-9]+$/.test(user_id)) {
    notFound()
  }

  // Check if participant exists and has submitted
  let participant = null
  try {
    const result = await sql`
      SELECT p.*, qp.program_name, qp.school_name
      FROM participants p
      JOIN quiz_programs qp ON p.quiz_program_id = qp.id
      WHERE p.user_id = ${user_id}
      AND qp.school_name = ${school_name}
      AND p.submitted_at IS NOT NULL
      LIMIT 1
    `

    if (result.length === 0) {
      notFound()
    }

    participant = result[0]
  } catch (error) {
    console.error("Failed to fetch participant:", error)
    notFound()
  }

  const schoolDisplayName = school_name
    .split("-")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ")

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card/50 backdrop-blur-sm">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="sm" asChild>
              <Link href={`/quiz/${school_name}/leaderboard`}>
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Leaderboard
              </Link>
            </Button>
            <div className="flex items-center gap-2">
              <span className="text-lg font-semibold">Quiz Results - {schoolDisplayName}</span>
            </div>
          </div>
        </div>
      </header>

      <PersonalResultView
        schoolName={school_name}
        userId={user_id}
        participantName={participant.full_name}
        programName={participant.program_name}
      />
    </div>
  )
}
