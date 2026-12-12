import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { ArrowRight, Trophy, Users, Clock, Shield, Calculator, GraduationCap, ArrowLeft } from "lucide-react"
import Link from "next/link"
import { neon } from "@neondatabase/serverless"
import type { Metadata } from "next"
import { ShareButton } from "@/components/share-button"

async function getActivePrograms() {
  const sql = neon(process.env.DATABASE_URL!)

  const programs = await sql`
    SELECT 
      id,
      school_name,
      display_name,
      registration_fee,
      quiz_duration_minutes,
      total_questions,
      is_active,
      registration_start_date,
      registration_end_date,
      quiz_start_date,
      quiz_end_date,
      description
    FROM quiz_programs 
    WHERE is_active = true 
    ORDER BY display_name ASC
  `

  return programs
}

export const metadata: Metadata = {
  title: "Available Programs | WCF Mathematics Scholarship Competition 2025",
  description:
    "Browse available mathematics scholarship programs for Nigerian university students. Register now to compete for ₦400,000 in prizes.",
  openGraph: {
    title: "Available Programs | WCF Mathematics Scholarship Competition 2025",
    description:
      "Browse available mathematics scholarship programs for Nigerian university students. Register now to compete for ₦400,000 in prizes.",
    url: "/programs",
  },
}

export default async function ProgramsPage() {
  const programs = await getActivePrograms()

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex flex-wrap items-center justify-between">
  <div className="flex items-center gap-4 flex-1 min-w-0">
    <Button variant="ghost" size="sm" asChild>
      <Link href="/">
        <ArrowLeft className="h-4 w-4 mr-2" />
        Back to Home
      </Link>
    </Button>
    <div className="flex items-center gap-2 truncate">
      <GraduationCap className="h-8 w-8 text-accent" />
      <span className="text-xl font-bold text-foreground truncate">Available Programs</span>
    </div>
  </div>

  <div className="mt-2 sm:mt-0 flex-shrink-0">
    <ShareButton
      url={`${process.env.NEXT_PUBLIC_BASE_URL}/programs`}
      title="WCF Mathematics Scholarship Programs"
      text="Check out these amazing scholarship opportunities!"
    />
  </div>
</div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="py-16 px-4">
        <div className="container mx-auto text-center max-w-4xl">
          <Badge variant="secondary" className="mb-6">
            <Trophy className="h-4 w-4 mr-2" />
            ₦400,000 Total Prize Pool
          </Badge>

          <h1 className="text-4xl md:text-5xl font-bold text-balance mb-6">
            Mathematics Scholarship
            <span className="text-accent block">Programs 2025</span>
          </h1>

          <p className="text-xl text-muted-foreground text-balance mb-8 max-w-2xl mx-auto">
            Select your university to register for the mathematics scholarship competition and compete for life-changing
            prizes.
          </p>
        </div>
      </section>

      {/* Available Programs */}
      <section className="py-8 px-4">
        <div className="container mx-auto">
          {programs.length === 0 ? (
            <div className="text-center py-12">
              <GraduationCap className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-xl font-semibold mb-2">No Programs Available</h3>
              <p className="text-muted-foreground">Check back soon for upcoming scholarship competitions</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto">
              {programs.map((program) => {
                const now = new Date()
                const registrationStart = new Date(program.registration_start_date * 1000)
                const registrationEnd = new Date(program.registration_end_date * 1000)
                const quizStart = new Date(program.quiz_start_date * 1000)
                const quizEnd = new Date(program.quiz_end_date * 1000)

                const isRegistrationOpen = now >= registrationStart && now <= registrationEnd
                const isQuizActive = now >= quizStart && now <= quizEnd
                const isCompleted = now > quizEnd

                let status = "Coming Soon"
                let statusColor = "text-muted-foreground"

                if (isCompleted) {
                  status = "Completed"
                  statusColor = "text-muted-foreground"
                } else if (isQuizActive) {
                  status = "Quiz Active"
                  statusColor = "text-accent"
                } else if (isRegistrationOpen) {
                  status = "Registration Open"
                  statusColor = "text-green-600"
                } else if (now < registrationStart) {
                  status = `Opens ${registrationStart.toLocaleDateString()}`
                  statusColor = "text-muted-foreground"
                }

                const programUrl = `${process.env.NEXT_PUBLIC_BASE_URL}/programs/${program.school_name}`

                return (
                  <Card key={program.id} className="hover:shadow-lg transition-shadow">
                    <CardHeader>
                      <div className="flex items-center justify-between">
                        <CardTitle className="flex items-center gap-2">
                          <GraduationCap className="h-5 w-5 text-accent" />
                          {program.display_name}
                        </CardTitle>
                        <ShareButton
                          url={programUrl}
                          title={`${program.display_name} - WCF Mathematics Scholarship`}
                          text={`Join the mathematics scholarship competition at ${program.display_name}!`}
                          size="sm"
                        />
                      </div>
                      <CardDescription>
                        <span className={statusColor}>{status}</span>
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-3 mb-6">
                        <div className="flex items-center gap-2 text-sm">
                          <Users className="h-4 w-4 text-muted-foreground" />
                          <span>Levels 100-300 eligible</span>
                        </div>
                        <div className="flex items-center gap-2 text-sm">
                          <Clock className="h-4 w-4 text-muted-foreground" />
                          <span>{program.quiz_duration_minutes} minutes duration</span>
                        </div>
                        <div className="flex items-center gap-2 text-sm">
                          <Calculator className="h-4 w-4 text-muted-foreground" />
                          <span>{program.total_questions} questions total</span>
                        </div>
                        <div className="flex items-center gap-2 text-sm">
                          <Shield className="h-4 w-4 text-muted-foreground" />
                          <span>Anti-cheat protection</span>
                        </div>
                      </div>
                      <div className="flex items-center justify-between mb-4">
                        <span className="text-sm text-muted-foreground">Registration Fee</span>
                        <span className="text-lg font-bold">₦{program.registration_fee.toLocaleString()}</span>
                      </div>

                      {isRegistrationOpen ? (
                        <Button asChild className="w-full">
                          <Link href={`/quiz/${program.school_name}/register`}>
                            Register Now
                            <ArrowRight className="ml-2 h-4 w-4" />
                          </Link>
                        </Button>
                      ) : isQuizActive ? (
                        <Button asChild className="w-full bg-transparent" variant="outline">
                          <Link href={`/quiz/${program.school_name}/leaderboard`}>
                            View Leaderboard
                            <ArrowRight className="ml-2 h-4 w-4" />
                          </Link>
                        </Button>
                      ) : isCompleted ? (
                        <Button asChild className="w-full bg-transparent" variant="outline">
                          <Link href={`/quiz/${program.school_name}/leaderboard`}>
                            View Results
                            <ArrowRight className="ml-2 h-4 w-4" />
                          </Link>
                        </Button>
                      ) : (
                        <Button disabled className="w-full">
                          {status}
                        </Button>
                      )}
                    </CardContent>
                  </Card>
                )
              })}
            </div>
          )}
        </div>
      </section>

      {/* Prize Breakdown */}
      <section className="py-16 px-4 bg-muted/30">
        <div className="container mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Prize Distribution</h2>
            <p className="text-muted-foreground text-lg">
              ₦400,000 total prize pool distributed among the top 4 winners
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-4xl mx-auto">
            <Card className="text-center border-2 border-accent/20">
              <CardHeader>
                <div className="mx-auto w-12 h-12 bg-accent/10 rounded-full flex items-center justify-center mb-2">
                  <Trophy className="h-6 w-6 text-accent" />
                </div>
                <CardTitle className="text-2xl">1st Place</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-accent mb-2">₦250,000</div>
                <p className="text-sm text-muted-foreground">Champion Prize</p>
              </CardContent>
            </Card>

            <Card className="text-center">
              <CardHeader>
                <div className="mx-auto w-12 h-12 bg-muted rounded-full flex items-center justify-center mb-2">
                  <Trophy className="h-6 w-6 text-muted-foreground" />
                </div>
                <CardTitle className="text-2xl">2nd Place</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold mb-2">₦75,000</div>
                <p className="text-sm text-muted-foreground">Runner-up Prize</p>
              </CardContent>
            </Card>

            <Card className="text-center">
              <CardHeader>
                <div className="mx-auto w-12 h-12 bg-muted rounded-full flex items-center justify-center mb-2">
                  <Trophy className="h-6 w-6 text-muted-foreground" />
                </div>
                <CardTitle className="text-2xl">3rd Place</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold mb-2">₦50,000</div>
                <p className="text-sm text-muted-foreground">Third Prize</p>
              </CardContent>
            </Card>

            <Card className="text-center">
              <CardHeader>
                <div className="mx-auto w-12 h-12 bg-muted rounded-full flex items-center justify-center mb-2">
                  <Trophy className="h-6 w-6 text-muted-foreground" />
                </div>
                <CardTitle className="text-2xl">4th Place</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold mb-2">₦25,000</div>
                <p className="text-sm text-muted-foreground">Fourth Prize</p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>
    </div>
  )
}
