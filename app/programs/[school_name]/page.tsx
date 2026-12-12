import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { ArrowLeft, Trophy, Users, Clock, Shield, Calculator, GraduationCap, ArrowRight } from "lucide-react"
import Link from "next/link"
import { notFound } from "next/navigation"
import { neon } from "@neondatabase/serverless"
import type { Metadata } from "next"
import { ShareButton } from "@/components/share-button"

interface PageProps {
  params: {
    school_name: string
  }
}

async function getProgramDetails(schoolName: string) {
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
    WHERE school_name = ${schoolName} AND is_active = true
    LIMIT 1
  `

  return programs[0] || null
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const program = await getProgramDetails(params.school_name)

  if (!program) {
    return {
      title: "Program Not Found | WCF Mathematics Scholarship",
    }
  }

  const ogImage =
  params.school_name === "NSSMQ"
    ? "https://i.ibb.co/DHDrQhCw/20251021-034046.jpg"
    : "/og-image.jpg"

  return {
    title: `${program.display_name} Mathematics Scholarship | WCF Competition 2025`,
    description: `Join the mathematics scholarship competition at ${program.display_name}. Registration fee: ₦${program.registration_fee.toLocaleString()}. Compete for ₦400,000 in prizes. ${program.quiz_duration_minutes} minutes, ${program.total_questions} questions.`,
    openGraph: {
      title: `${program.display_name} Mathematics Scholarship | WCF Competition 2025`,
      description: `Join the mathematics scholarship competition at ${program.display_name}. Registration fee: ₦${program.registration_fee.toLocaleString()}. Compete for ₦400,000 in prizes.`,
      url: `/programs/${params.school_name}`,
      images: [
        {
          url: ogImage,
          width: 1200,
          height: 630,
          alt: `${program.display_name} Mathematics Scholarship Competition`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: `${program.display_name} Mathematics Scholarship | WCF Competition 2025`,
      description: `Join the mathematics scholarship competition at ${program.display_name}. Registration fee: ₦${program.registration_fee.toLocaleString()}. Compete for ₦400,000 in prizes.`,
      images: [ogImage],
    },
  }
}

export default async function ProgramDetailPage({ params }: PageProps) {
  const { school_name } = params
  const program = await getProgramDetails(school_name)

  if (!program) {
    notFound()
  }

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

  const programUrl = `${process.env.NEXT_PUBLIC_BASE_URL}/programs/${school_name}`

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button variant="ghost" size="sm" asChild>
                <Link href="/programs">
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Back to Programs
                </Link>
              </Button>
              <div className="flex items-center gap-2 min-w-0">
  <GraduationCap className="h-8 w-8 text-accent flex-shrink-0" />
  <span className="text-sm font-semibold text-foreground truncate" title={program.display_name}>
    {program.display_name}
  </span>
</div>
            </div>
            <ShareButton
              url={programUrl}
              title={`${program.display_name} - WCF Mathematics Scholarship`}
              text={`Join the mathematics scholarship competition at ${program.display_name}! Compete for ₦400,000 in prizes.`}
            />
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
            {program.display_name}
            <span className="text-accent block">Mathematics Scholarship</span>
          </h1>

          <p className="text-xl text-muted-foreground text-balance mb-4">
            <span className={statusColor}>{status}</span>
          </p>

          <p className="text-lg text-muted-foreground text-balance mb-8 max-w-2xl mx-auto">
            Join the premier mathematics scholarship competition and compete for life-changing prizes. Test your
            mathematical skills and win substantial financial support for your education.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            {isRegistrationOpen ? (
              <Button size="lg" asChild className="text-lg px-8">
                <Link href={`/quiz/${school_name}/register`}>
                  Register Now - ₦{program.registration_fee.toLocaleString()}
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Link>
              </Button>
            ) : isQuizActive ? (
              <Button size="lg" asChild className="text-lg px-8">
                <Link href={`/quiz/${school_name}/leaderboard`}>
                  View Leaderboard
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Link>
              </Button>
            ) : isCompleted ? (
              <Button size="lg" asChild className="text-lg px-8">
                <Link href={`/quiz/${school_name}/leaderboard`}>
                  View Results
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Link>
              </Button>
            ) : (
              <Button size="lg" disabled className="text-lg px-8">
                {status}
              </Button>
            )}
            <Button size="lg" variant="outline" asChild className="text-lg px-8 bg-transparent">
              <Link href={`/quiz/${school_name}/rules`}>View Rules</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Competition Details */}
      <section className="py-16 px-4 bg-muted/30">
        <div className="container mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Competition Details</h2>
            <p className="text-muted-foreground text-lg">
              Everything you need to know about this scholarship competition
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-6xl mx-auto">
            <Card className="text-center">
              <CardHeader>
                <div className="mx-auto w-16 h-16 bg-accent/10 rounded-full flex items-center justify-center mb-4">
                  <Users className="h-8 w-8 text-accent" />
                </div>
                <CardTitle>Eligibility</CardTitle>
              </CardHeader>
              <CardContent>
<p className="text-muted-foreground">
  {school_name === "NSSMQ"
    ? "Students from SS3, SS2, and SS1 who are currently enrolled in a certified Secondary School."
    : `Levels 100, 200, 300 students currently enrolled at ${program.display_name}`}
</p>
      </CardContent>
            </Card>

            <Card className="text-center">
              <CardHeader>
                <div className="mx-auto w-16 h-16 bg-accent/10 rounded-full flex items-center justify-center mb-4">
                  <Clock className="h-8 w-8 text-accent" />
                </div>
                <CardTitle>Duration</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-bold text-accent mb-2">{program.quiz_duration_minutes} Minutes</p>
                <p className="text-muted-foreground text-sm">Strictly timed examination</p>
              </CardContent>
            </Card>

            <Card className="text-center">
              <CardHeader>
                <div className="mx-auto w-16 h-16 bg-accent/10 rounded-full flex items-center justify-center mb-4">
                  <Calculator className="h-8 w-8 text-accent" />
                </div>
                <CardTitle>Questions</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-bold text-accent mb-2">{program.total_questions} Total</p>
                <p className="text-muted-foreground text-sm">Multiple choice format</p>
              </CardContent>
            </Card>

            <Card className="text-center">
              <CardHeader>
                <div className="mx-auto w-16 h-16 bg-accent/10 rounded-full flex items-center justify-center mb-4">
                  <Shield className="h-8 w-8 text-accent" />
                </div>
                <CardTitle>Security</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">Advanced anti-cheat system with real-time monitoring</p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Prize Breakdown */}
      <section className="py-16 px-4">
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

      {/* Registration Fee */}
      <section className="py-16 px-4 bg-muted/30">
        <div className="container mx-auto max-w-2xl text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-6">Registration Information</h2>

          <Card className="border-2 border-accent/20">
            <CardHeader>
              <CardTitle className="text-2xl">Registration Fee</CardTitle>
              <CardDescription>One-time payment to secure your spot</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-4xl font-bold text-accent mb-4">₦{program.registration_fee.toLocaleString()}</div>
              <p className="text-muted-foreground mb-6">
                Secure payment processing via Squad by GTCO. All fees are non-refundable.
              </p>

              {isRegistrationOpen ? (
                <Button size="lg" asChild className="w-full">
                  <Link href={`/quiz/${school_name}/register`}>
                    Register Now
                    <ArrowRight className="ml-2 h-5 w-5" />
                  </Link>
                </Button>
              ) : (
                <Button size="lg" disabled className="w-full">
                  {status}
                </Button>
              )}
            </CardContent>
          </Card>
        </div>
      </section>
    </div>
  )
}
