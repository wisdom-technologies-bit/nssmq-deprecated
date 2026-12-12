import { RegistrationForm } from "@/components/registration-form"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { ArrowLeft, Trophy, Clock, Users, Calculator, Shield, AlertTriangle } from "lucide-react"
import Link from "next/link"
import { notFound } from "next/navigation"
import { neon } from "@neondatabase/serverless"
import type { Metadata } from "next"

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

  return {
    title: `Register for ${program.display_name} | WCF Mathematics Scholarship Competition 2025`,
    description: `Register for the mathematics scholarship competition at ${program.display_name}. Registration fee: ₦${program.registration_fee.toLocaleString()}. Compete for ₦400,000 in prizes.`,
    openGraph: {
      title: `Register for ${program.display_name} | WCF Mathematics Scholarship Competition 2025`,
      description: `Register for the mathematics scholarship competition at ${program.display_name}. Registration fee: ₦${program.registration_fee.toLocaleString()}. Compete for ₦400,000 in prizes.`,
      url: `/quiz/${params.school_name}/register`,
    },
  }
}

export default async function RegisterPage({ params }: PageProps) {
  const { school_name } = params

  const program = await getProgramDetails(school_name)

  if (!program) {
    notFound()
  }

  const schoolDisplayName = program.display_name

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card/50 backdrop-blur-sm">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="sm" asChild>
              <Link href="/programs">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Programs
              </Link>
            </Button>
            <div className="flex items-center gap-2">
              <span className="text-lg font-semibold">Registration - {schoolDisplayName}</span>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          {/* Competition Info */}
          <div className="text-center mb-8">
            <Badge variant="secondary" className="mb-4">
              <Trophy className="h-4 w-4 mr-2" />
              ₦400,000 Prize Pool
            </Badge>
            <h1 className="text-3xl md:text-4xl font-bold mb-4">Mathematics Scholarship Competition</h1>
            <p className="text-muted-foreground text-lg">
              {schoolDisplayName} - Register now to compete for life-changing prizes
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Registration Form */}
            <div className="lg:col-span-2">
              <Card>
                <CardHeader>
                  <CardTitle>Student Registration</CardTitle>
                  <CardDescription>
                    Complete your registration and payment to secure your spot in the competition
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <RegistrationForm schoolName={school_name} program={program} />
                </CardContent>
              </Card>
            </div>

            {/* Competition Details */}
            <div className="space-y-6">
              {/* Prize Breakdown */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Trophy className="h-5 w-5 text-accent" />
                    Prize Distribution
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex justify-between">
                    <span className="font-medium">1st Place:</span>
                    <span className="font-bold text-accent">₦250,000</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="font-medium">2nd Place:</span>
                    <span className="font-bold">₦75,000</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="font-medium">3rd Place:</span>
                    <span className="font-bold">₦50,000</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="font-medium">4th Place:</span>
                    <span className="font-bold">₦25,000</span>
                  </div>
                </CardContent>
              </Card>

              {/* Competition Details */}
              <Card>
                <CardHeader>
                  <CardTitle>Competition Details</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center gap-3">
                    <Users className="h-5 w-5 text-muted-foreground" />
                    <div>
                      <div className="font-medium">Eligibility</div>
<div className="text-sm text-muted-foreground">
  {school_name === "NSSMQ"
    ? "Students from SS3, SS2, and SS1 who are eligible to participate."
    : "Levels 100, 200, 300 only"}
</div>            
        </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <Clock className="h-5 w-5 text-muted-foreground" />
                    <div>
                      <div className="font-medium">Duration</div>
                      <div className="text-sm text-muted-foreground">{program.quiz_duration_minutes} minutes</div>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <Calculator className="h-5 w-5 text-muted-foreground" />
                    <div>
                      <div className="font-medium">Questions</div>
                      <div className="text-sm text-muted-foreground">{program.total_questions} total questions</div>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <Shield className="h-5 w-5 text-muted-foreground" />
                    <div>
                      <div className="font-medium">Security</div>
                      <div className="text-sm text-muted-foreground">Anti-cheat protection</div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Important Notice */}
              <Card className="border-warning/20 bg-warning/5">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-warning">
                    <AlertTriangle className="h-5 w-5" />
                    Important Notice
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-2 text-sm">
                  <p>• Registration fee is non-refundable</p>
                  <p>• You must use the same device throughout the quiz</p>
                  <p>• Switching tabs will result in warnings and potential disqualification</p>
                  <p>• Keep your Participation ID secure and private</p>
                  <p>• Read the rules carefully before starting</p>
                </CardContent>
              </Card>

              {/* Quick Links */}
              <Card>
                <CardHeader>
                  <CardTitle>Quick Links</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  <Button variant="outline" size="sm" asChild className="w-full justify-start bg-transparent">
                    <Link href={`/quiz/${school_name}/rules`}>View Competition Rules</Link>
                  </Button>
                  <Button variant="outline" size="sm" asChild className="w-full justify-start bg-transparent">
                    <Link href={`/quiz/${school_name}/leaderboard`}>View Leaderboard</Link>
                  </Button>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
