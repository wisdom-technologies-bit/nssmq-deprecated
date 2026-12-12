import { LeaderboardView } from "@/components/leaderboard-view"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { ArrowLeft, Trophy, Users, Clock } from "lucide-react"
import Link from "next/link"
import { notFound } from "next/navigation"
import { sql } from "@/lib/database"

interface PageProps {
  params: {
    school_name: string
  }
}

export default async function LeaderboardPage({ params }: PageProps) {
  const { school_name } = params

  const schoolDisplayName = school_name
    .split("-")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ")

  // Get quiz program info
  let programInfo = null
  try {
    const program = await sql`
  SELECT * FROM quiz_programs 
  WHERE LOWER(school_name) = LOWER(${school_name}) 
  AND is_active = true 
  LIMIT 1
`
    programInfo = program[0] || null
  } catch (error) {
    console.error("Failed to fetch program info:", error)
  }

  if (!programInfo) {
  return (
    <div className="text-center py-20">
      <h1 className="text-2xl font-bold">No quiz program found for {school_name}</h1>
      <p className="text-muted-foreground">Check back later for upcoming competitions.</p>
    </div>
  )
}

  return (
    <div className="min-h-screen bg-background blur-2xl pointer-events-none select-none">
      {/* Header */}
      <header className="border-b border-border bg-card/50 backdrop-blur-sm">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="sm" asChild>
              <Link href="/">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Home
              </Link>
            </Button>
            <div className="flex items-center gap-2">
              <span className="text-lg font-semibold">Leaderboard - {schoolDisplayName}</span>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        <div className="max-w-6xl mx-auto">
          {/* Header Section */}
          <div className="text-center mb-8">
            <div className="flex items-center justify-center gap-2 mb-4">
              <Trophy className="h-8 w-8 text-accent" />
              <h1 className="text-3xl md:text-4xl font-bold">Competition Leaderboard</h1>
            </div>
            <p className="text-muted-foreground text-lg mb-6">
              {programInfo?.program_name || "Mathematics Scholarship Competition"}
            </p>

            {/* Prize Pool Display */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-2xl mx-auto mb-8">
              <Card className="text-center">
                <CardContent className="pt-4">
                  <div className="text-lg font-bold text-accent">₦250,000</div>
                  <div className="text-sm text-muted-foreground">1st Place</div>
                </CardContent>
              </Card>
              <Card className="text-center">
                <CardContent className="pt-4">
                  <div className="text-lg font-bold">₦75,000</div>
                  <div className="text-sm text-muted-foreground">2nd Place</div>
                </CardContent>
              </Card>
              <Card className="text-center">
                <CardContent className="pt-4">
                  <div className="text-lg font-bold">₦50,000</div>
                  <div className="text-sm text-muted-foreground">3rd Place</div>
                </CardContent>
              </Card>
              <Card className="text-center">
                <CardContent className="pt-4">
                  <div className="text-lg font-bold">₦25,000</div>
                  <div className="text-sm text-muted-foreground">4th Place</div>
                </CardContent>
              </Card>
            </div>
          </div>

          {/* Competition Status */}
          {programInfo && (
            <Card className="mb-8">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Users className="h-5 w-5" />
                  Competition Status
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="flex items-center gap-2">
                    <Badge variant={programInfo.is_active ? "default" : "secondary"}>
                      {programInfo.is_active ? "Active" : "Inactive"}
                    </Badge>
                    <span className="text-sm text-muted-foreground">Registration Status</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant={programInfo.results_published ? "default" : "outline"}>
                      {programInfo.results_published ? "Published" : "Pending"}
                    </Badge>
                    <span className="text-sm text-muted-foreground">Results Status</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm">Registration Fee: ₦{programInfo.registration_fee.toLocaleString()}</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Leaderboard */}
          <LeaderboardView schoolName={school_name} />

          {/* Quick Actions */}
          <div className="mt-8 text-center space-y-4">
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button asChild variant="outline" className="bg-transparent">
                <Link href={`/quiz/${school_name}/register`}>Register for Competition</Link>
              </Button>
              <Button asChild variant="outline" className="bg-transparent">
                <Link href={`/quiz/${school_name}/rules`}>View Competition Rules</Link>
              </Button>
              <Button asChild variant="outline" className="bg-transparent">
                <Link href={`/quiz/${school_name}/start`}>Start Quiz</Link>
              </Button>
            </div>
            <p className="text-sm text-muted-foreground">
              Results are updated in real-time. Winners will be contacted after final results are approved.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
