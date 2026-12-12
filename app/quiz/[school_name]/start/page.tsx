import { QuizStartForm } from "@/components/quiz-start-form"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { ArrowLeft, Shield, Clock, AlertTriangle, CheckCircle } from "lucide-react"
import Link from "next/link"
import { notFound } from "next/navigation"

interface PageProps {
  params: {
    school_name: string
  }
}

export default function QuizStartPage({ params }: PageProps) {
  const { school_name } = params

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
              <Link href="/">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Home
              </Link>
            </Button>
            <div className="flex items-center gap-2">
              <span className="text-lg font-semibold">Quiz Start - {schoolDisplayName}</span>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-8">
            <h1 className="text-3xl md:text-4xl font-bold mb-4">Mathematics Scholarship Quiz</h1>
            <p className="text-muted-foreground text-lg">Enter your Participation ID to begin the competition</p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Quiz Start Form */}
            <div className="lg:col-span-2">
              <Card>
                <CardHeader>
                  <CardTitle>Start Your Quiz</CardTitle>
                  <CardDescription>Enter your 32-character Participation ID to access the quiz</CardDescription>
                </CardHeader>
                <CardContent>
                  <QuizStartForm schoolName={school_name} />
                </CardContent>
              </Card>
            </div>

            {/* Important Information */}
            <div className="space-y-6">
              {/* Quiz Details */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Clock className="h-5 w-5 text-accent" />
                    Quiz Information
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex justify-between">
                    <span>Duration:</span>
                    <span className="font-medium">35 minutes</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Total Questions:</span>
                    <span className="font-medium">30</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Hard Questions:</span>
                    <span className="font-medium">3 (4.5 pts each)</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Standard Questions:</span>
                    <span className="font-medium">27 (3.99 pts each)</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Max Score:</span>
                    <span className="font-medium">107.73 pts</span>
                  </div>
                </CardContent>
              </Card>

              {/* Anti-Cheat Warning */}
              <Card className="border-warning/20 bg-warning/5">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-warning">
                    <Shield className="h-5 w-5" />
                    Anti-Cheat Protection
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <Alert>
                    <AlertTriangle className="h-4 w-4" />
                    <AlertDescription className="text-sm">
                      <strong>Warning:</strong> Leaving the quiz page will trigger violations
                    </AlertDescription>
                  </Alert>
                  <div className="space-y-2 text-sm">
                    <div className="flex items-start gap-2">
                      <div className="w-2 h-2 bg-warning rounded-full mt-2 flex-shrink-0" />
                      <span>First 2 violations: 5-second warning to return</span>
                    </div>
                    <div className="flex items-start gap-2">
                      <div className="w-2 h-2 bg-destructive rounded-full mt-2 flex-shrink-0" />
                      <span>3rd violation: Automatic disqualification</span>
                    </div>
                    <div className="flex items-start gap-2">
                      <div className="w-2 h-2 bg-success rounded-full mt-2 flex-shrink-0" />
                      <span>Stay focused on the quiz tab throughout</span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Pre-Quiz Checklist */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <CheckCircle className="h-5 w-5 text-success" />
                    Pre-Quiz Checklist
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-2 text-sm">
                  <div className="flex items-center gap-2">
                    <input type="checkbox" className="rounded" />
                    <span>Stable internet connection verified</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <input type="checkbox" className="rounded" />
                    <span>Quiet environment prepared</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <input type="checkbox" className="rounded" />
                    <span>Calculator and materials ready</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <input type="checkbox" className="rounded" />
                    <span>Participation ID copied and ready</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <input type="checkbox" className="rounded" />
                    <span>Competition rules reviewed</span>
                  </div>
                </CardContent>
              </Card>

              {/* Quick Links */}
              <Card>
                <CardHeader>
                  <CardTitle>Need Help?</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  <Button variant="outline" size="sm" asChild className="w-full justify-start bg-transparent">
                    <Link href={`/quiz/${school_name}/rules`}>Review Competition Rules</Link>
                  </Button>
                  <Button variant="outline" size="sm" asChild className="w-full justify-start bg-transparent">
                    <Link href={`/quiz/${school_name}/leaderboard`}>View Current Leaderboard</Link>
                  </Button>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>
      <footer className="border-t border-border text-center text-sm text-muted-foreground py-6">
  © {new Date().getFullYear()} Wisdom Care Foundation (WCF). All rights reserved.
</footer>
    </div>
  )
}
