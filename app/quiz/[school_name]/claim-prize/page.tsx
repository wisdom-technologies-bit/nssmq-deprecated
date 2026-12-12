import { notFound, redirect } from "next/navigation"
import { neon } from "@neondatabase/serverless"
import { PrizeClaimForm } from "@/components/prize-claim-form"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Trophy, AlertCircle } from "lucide-react"

interface PageProps {
  params: { school_name: string }
  searchParams: { user_id?: string }
}

async function getPrizeEligibility(schoolName: string, userId: string) {
  const sql = neon(process.env.DATABASE_URL!)

  // Get program info
  const [program] = await sql`
    SELECT id, display_name, school_name 
    FROM quiz_programs 
    WHERE school_name = ${schoolName} AND is_active = true
  `

  if (!program) return null

  // Get participant and their ranking
  const [participant] = await sql`
    SELECT 
      p.id,
      p.full_name,
      p.email,
      p.phone_number,
      p.student_id,
      p.level,
      qa.final_score,
      qa.is_disqualified,
      qa.completed_at,
      bd.id as has_bank_details
    FROM participants p
    LEFT JOIN quiz_attempts qa ON p.id = qa.participant_id
    LEFT JOIN bank_details bd ON p.id = bd.participant_id
    WHERE p.quiz_program_id = ${program.id} 
    AND p.user_id = ${userId}
    AND qa.is_submitted = true
  `

  if (!participant || participant.is_disqualified) return null

  // Get ranking
  const ranking = await sql`
    SELECT 
      p.id,
      p.full_name,
      qa.final_score,
      ROW_NUMBER() OVER (ORDER BY qa.final_score DESC, qa.completed_at ASC) as rank
    FROM participants p
    JOIN quiz_attempts qa ON p.id = qa.participant_id
    WHERE p.quiz_program_id = ${program.id}
    AND qa.is_submitted = true
    AND qa.is_disqualified = false
    ORDER BY qa.final_score DESC, qa.completed_at ASC
  `

  const userRank = ranking.find((r) => r.id === participant.id)?.rank

  // Prize amounts
  const prizeAmounts = {
    1: 250000,
    2: 75000,
    3: 50000,
    4: 25000,
  }

  const prizeAmount = userRank && userRank <= 4 ? prizeAmounts[userRank as keyof typeof prizeAmounts] : 0

  return {
    program,
    participant,
    rank: userRank,
    prizeAmount,
    hasBankDetails: !!participant.has_bank_details,
  }
}

export default async function PrizeClaimPage({ params, searchParams }: PageProps) {
  const { school_name } = params
  const { user_id } = searchParams

  if (!user_id) {
    redirect(`/quiz/${school_name}/leaderboard`)
  }

  const eligibility = await getPrizeEligibility(school_name, user_id)

  if (!eligibility) {
    notFound()
  }

  const { program, participant, rank, prizeAmount, hasBankDetails } = eligibility

  if (!rank || rank > 4) {
    return (
      <div className="min-h-screen bg-background py-12 px-4">
        <div className="container mx-auto max-w-2xl">
          <Card>
            <CardHeader className="text-center">
              <AlertCircle className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <CardTitle>Prize Not Available</CardTitle>
              <CardDescription>You are not eligible for a prize in this competition.</CardDescription>
            </CardHeader>
          </Card>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background py-12 px-4">
      <div className="container mx-auto max-w-2xl">
        <div className="text-center mb-8">
          <Trophy className="h-16 w-16 text-accent mx-auto mb-4" />
          <h1 className="text-3xl font-bold mb-2">Congratulations!</h1>
          <p className="text-muted-foreground">
            You finished in {rank === 1 ? "1st" : rank === 2 ? "2nd" : rank === 3 ? "3rd" : "4th"} place
          </p>
        </div>

        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              Prize Details
              <Badge variant="secondary" className="text-lg px-3 py-1">
                ₦{prizeAmount.toLocaleString()}
              </Badge>
            </CardTitle>
            <CardDescription>{program.display_name} - Mathematics Scholarship Competition</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Your Rank:</span>
                <span className="font-medium">
                  {rank === 1 ? "1st Place" : rank === 2 ? "2nd Place" : rank === 3 ? "3rd Place" : "4th Place"}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Final Score:</span>
                <span className="font-medium">{participant.final_score.toFixed(3)} points</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Prize Amount:</span>
                <span className="font-bold text-accent">₦{prizeAmount.toLocaleString()}</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {hasBankDetails ? (
          <Card>
            <CardHeader>
              <CardTitle className="text-green-600">Bank Details Submitted</CardTitle>
              <CardDescription>
                Your bank details have been submitted successfully. Prize processing is in progress.
              </CardDescription>
            </CardHeader>
          </Card>
        ) : (
          <PrizeClaimForm participantId={participant.id} prizeAmount={prizeAmount} rank={rank} />
        )}
      </div>
    </div>
  )
}
