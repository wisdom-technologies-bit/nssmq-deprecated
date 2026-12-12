import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import {
  ArrowLeft,
  Trophy,
  Clock,
  Users,
  Calculator,
  Shield,
  AlertTriangle,
  BookOpen,
  Target,
  Award,
  CheckCircle,
} from "lucide-react"
import Link from "next/link"
import type { Metadata } from "next"
import { MathRenderer } from "@/components/math-renderer"

interface PageProps {
  params: {
    school_name: string
  }
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const schoolDisplayName = params.school_name
    .split("-")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ")

  return {
    title: `Competition Rules - ${schoolDisplayName} | WCF Mathematics Scholarship 2025`,
    description: `Complete rules and regulations for the WCF Mathematics Scholarship Competition at ${schoolDisplayName}. Learn about scoring, eligibility, and competition procedures.`,
    openGraph: {
      title: `Competition Rules - ${schoolDisplayName} | WCF Mathematics Scholarship 2025`,
      description: `Complete rules and regulations for the WCF Mathematics Scholarship Competition at ${schoolDisplayName}. Learn about scoring, eligibility, and competition procedures.`,
      url: `/quiz/${params.school_name}/rules`,
    },
  }
}

export default function RulesPage({ params }: PageProps) {
  const { school_name } = params
  const schoolDisplayName = school_name
    .split("-")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ")

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="sm" asChild>
              <Link href={`/quiz/${school_name}/register`}>
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Registration
              </Link>
            </Button>
            <div className="flex items-center gap-2">
              <BookOpen className="h-6 w-6 text-accent" />
              <span className="text-lg font-semibold">Competition Rules - {schoolDisplayName}</span>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          {/* Header Section */}
          <div className="text-center mb-8">
            <Badge variant="secondary" className="mb-4">
              <Trophy className="h-4 w-4 mr-2" />
              ₦400,000 Prize Pool
            </Badge>
            <h1 className="text-3xl md:text-4xl font-bold mb-4">Competition Rules & Regulations</h1>
            <p className="text-muted-foreground text-lg">
              Please read these rules carefully before participating in the competition
            </p>
          </div>

          {/* Important Notice */}
          <Alert className="mb-8 border-accent/20 bg-accent/5">
            <AlertTriangle className="h-4 w-4" />
            <AlertDescription className="text-sm">
              <strong>Important:</strong> By registering for this competition, you agree to abide by all rules and
              regulations outlined below. Violation of any rule may result in disqualification and forfeiture of prizes.
            </AlertDescription>
          </Alert>

          {/* Eligibility Requirements */}
          <Card className="mb-8">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-5 w-5 text-accent" />
                Eligibility Requirements
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Academic Level (Dynamic) */}
                <div className="flex items-start gap-3">
                  <CheckCircle className="h-5 w-5 text-green-600 mt-0.5 flex-shrink-0" />
                  <div>
                    <h4 className="font-medium">Academic Level</h4>
                    <p className="text-sm text-muted-foreground">
                      {school_name.toUpperCase() === "NSSMQ"
                        ? "Must be in SS1, SS2, or SS3 class"
                        : "Must be in 100, 200, or 300 level"}
                    </p>
                  </div>
                </div>

                {/* Enrollment Type (Dynamic) */}
                <div className="flex items-start gap-3">
                  <CheckCircle className="h-5 w-5 text-green-600 mt-0.5 flex-shrink-0" />
                  <div>
                    <h4 className="font-medium">
                      {school_name.toUpperCase() === "NSSMQ" ? "School Enrollment" : "University Enrollment"}
                    </h4>
                    <p className="text-sm text-muted-foreground">
                      {school_name.toUpperCase() === "NSSMQ"
                        ? "Must be currently enrolled at a Certified Secondary school in Nigeria"
                        : `Must be currently enrolled at ${schoolDisplayName}`}
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <CheckCircle className="h-5 w-5 text-green-600 mt-0.5 flex-shrink-0" />
                  <div>
                    <h4 className="font-medium">Registration Fee</h4>
                    <p className="text-sm text-muted-foreground">Must complete payment before quiz access</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <CheckCircle className="h-5 w-5 text-green-600 mt-0.5 flex-shrink-0" />
                  <div>
                    <h4 className="font-medium">Valid Information</h4>
                    <p className="text-sm text-muted-foreground">All registration details must be accurate</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Competition Format */}
          <Card className="mb-8">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calculator className="h-5 w-5 text-accent" />
                Competition Format
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="text-center p-4 bg-muted/50 rounded-lg">
                  <Clock className="h-8 w-8 text-accent mx-auto mb-2" />
                  <h4 className="font-medium">Duration</h4>
                  <p className="text-2xl font-bold text-accent">35 Minutes</p>
                  <p className="text-sm text-muted-foreground">Strictly timed</p>
                </div>
                <div className="text-center p-4 bg-muted/50 rounded-lg">
                  <Calculator className="h-8 w-8 text-accent mx-auto mb-2" />
                  <h4 className="font-medium">Questions</h4>
                  <p className="text-2xl font-bold text-accent">30 Total</p>
                  <p className="text-sm text-muted-foreground">27 standard + 3 hard</p>
                </div>
                <div className="text-center p-4 bg-muted/50 rounded-lg">
                  <Target className="h-8 w-8 text-accent mx-auto mb-2" />
                  <h4 className="font-medium">Format</h4>
                  <p className="text-2xl font-bold text-accent">MCQ</p>
                  <p className="text-sm text-muted-foreground">Multiple choice (A-E)</p>
                </div>
              </div>

              <div className="space-y-4">
                <h4 className="font-medium">Question Distribution:</h4>
                <ul className="space-y-2 text-sm text-muted-foreground">
                  <li className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-accent rounded-full"></div>
                    <strong>Standard Questions (27):</strong> 3.99 point each - covering fundamental mathematical
                    concepts
                  </li>
                  <li className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-accent rounded-full"></div>
                    <strong>Hard Questions (3):</strong> 4.5 points each - advanced problem-solving and critical
                    thinking
                  </li>
                  <li className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-accent rounded-full"></div>
                    <strong>Total Possible Points:</strong> 121.23 points (107.73 + 13.5)
                  </li>
                </ul>
              </div>
            </CardContent>
          </Card>

          {/* Scoring System */}
          <Card className="mb-8">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Award className="h-5 w-5 text-accent" />
                Scoring System & Calculation
              </CardTitle>
              <CardDescription>Understanding how your final score is calculated</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="bg-muted/50 p-6 rounded-lg">
                <h4 className="font-medium mb-4">Score Calculation Formula:</h4>
                <div className="space-y-4">
                  <div className="mt-2 mb-4 text-center">
                    <h4 className="font-semibold mb-2">Score Calculation Formula</h4>
                    {/* Auto-shrinking formula for all screen sizes */}
                    <div
                      className="
                        inline-block
                        max-w-full
                        px-2
                        leading-snug
                        transition-all
                        duration-300
                      "
                      style={{
                        fontSize: "clamp(0.55rem, 1.8vw, 1.2rem)", // shrinks more on very small screens
                        whiteSpace: "normal",
                        wordBreak: "break-word",
                      }}
                    >
                      <MathRenderer latex="Score = \frac{Raw\ Points}{Total\ Possible\ Points} \times 100" />
                    </div>
                  </div>
                  <div className="text-sm text-muted-foreground space-y-2">
                    <p>
                      <strong>Where:</strong>
                    </p>
                    <ul className="space-y-1 ml-4">
                      <li>
                        • <strong>Raw Points:</strong> Total points earned from correct answers
                      </li>
                      <li>
                        • <strong>Total Possible Points:</strong> 121.23 points maximum
                      </li>
                      <li>
                        • <strong>Final Score:</strong> Percentage with 3-decimal precision
                      </li>
                    </ul>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-3">
                  <h4 className="font-medium">Scoring Examples:</h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between p-2 bg-muted/30 rounded">
                      <span>Perfect Score:</span>
                      <span className="font-mono">121.23/121.23 = 100.000%</span>
                    </div>
                    <div className="flex justify-between p-2 bg-muted/30 rounded">
                      <span>High Score:</span>
                      <span className="font-mono">102.000/121.23 = 84.138%</span>
                    </div>
                    <div className="flex justify-between p-2 bg-muted/30 rounded">
                      <span>Good Score:</span>
                      <span className="font-mono">88.000/121.23 = 72.589%</span>
                    </div>
                  </div>
                </div>
                <div className="space-y-3">
                  <h4 className="font-medium">Ranking Criteria:</h4>
                  <ul className="space-y-2 text-sm text-muted-foreground">
                    <li className="flex items-center gap-2">
                      <div className="w-2 h-2 bg-accent rounded-full"></div>Primary: Final score percentage
                    </li>
                    <li className="flex items-center gap-2">
                      <div className="w-2 h-2 bg-accent rounded-full"></div>Tiebreaker 1: Total time taken
                    </li>
                    <li className="flex items-center gap-2">
                      <div className="w-2 h-2 bg-accent rounded-full"></div>Tiebreaker 2: Hard questions correct
                    </li>
                    <li className="flex items-center gap-2">
                      <div className="w-2 h-2 bg-accent rounded-full"></div>Tiebreaker 3: Registration timestamp
                    </li>
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Anti-Cheat & Security */}
          <Card className="mb-8">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="h-5 w-5 text-accent" />
                Anti-Cheat & Security Measures
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <Alert className="border-warning/20 bg-warning/5">
                <AlertTriangle className="h-4 w-4" />
                <AlertDescription>
                  <strong>Zero Tolerance Policy:</strong> Any attempt to cheat or violate competition integrity will
                  result in immediate disqualification.
                </AlertDescription>
              </Alert>

              <div className="space-y-4">
                <h4 className="font-medium">Prohibited Activities:</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <ul className="space-y-2 text-sm text-muted-foreground">
                    <li className="flex items-start gap-2">
                      <div className="w-2 h-2 bg-red-500 rounded-full mt-2 flex-shrink-0"></div>
                      <span>Switching browser tabs or windows</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <div className="w-2 h-2 bg-red-500 rounded-full mt-2 flex-shrink-0"></div>
                      <span>Using external calculators or tools</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <div className="w-2 h-2 bg-red-500 rounded-full mt-2 flex-shrink-0"></div>
                      <span>Communicating with others during the quiz</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <div className="w-2 h-2 bg-red-500 rounded-full mt-2 flex-shrink-0"></div>
                      <span>Taking screenshots or recording</span>
                    </li>
                  </ul>
                  <ul className="space-y-2 text-sm text-muted-foreground">
                    <li className="flex items-start gap-2">
                      <div className="w-2 h-2 bg-red-500 rounded-full mt-2 flex-shrink-0"></div>
                      <span>Using multiple devices simultaneously</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <div className="w-2 h-2 bg-red-500 rounded-full mt-2 flex-shrink-0"></div>
                      <span>Sharing participation ID or questions</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <div className="w-2 h-2 bg-red-500 rounded-full mt-2 flex-shrink-0"></div>
                      <span>Attempting to manipulate the system</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <div className="w-2 h-2 bg-red-500 rounded-full mt-2 flex-shrink-0"></div>
                      <span>Using AI tools or search engines</span>
                    </li>
                  </ul>
                </div>
              </div>

              <div className="space-y-4">
                <h4 className="font-medium">Monitoring Systems:</h4>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="text-center p-4 bg-muted/50 rounded-lg">
                    <Shield className="h-6 w-6 text-accent mx-auto mb-2" />
                    <h5 className="font-medium text-sm">Tab Monitoring</h5>
                    <p className="text-xs text-muted-foreground">Real-time detection</p>
                  </div>
                  <div className="text-center p-4 bg-muted/50 rounded-lg">
                    <Clock className="h-6 w-6 text-accent mx-auto mb-2" />
                    <h5 className="font-medium text-sm">Time Tracking</h5>
                    <p className="text-xs text-muted-foreground">Precise timing logs</p>
                  </div>
                  <div className="text-center p-4 bg-muted/50 rounded-lg">
                    <Target className="h-6 w-6 text-accent mx-auto mb-2" />
                    <h5 className="font-medium text-sm">Behavior Analysis</h5>
                    <p className="text-xs text-muted-foreground">Pattern detection</p>
                  </div>
                </div>
              </div>

              <div className="bg-red-50 dark:bg-red-950/20 p-4 rounded-lg border border-red-200 dark:border-red-800">
                <h4 className="font-medium text-red-800 dark:text-red-200 mb-2">Violation Consequences:</h4>
                <ul className="space-y-1 text-sm text-red-700 dark:text-red-300">
                  <li>
                    • <strong>1st Violation:</strong> Warning recorded
                  </li>
                  <li>
                    • <strong>2nd Violation:</strong> Final warning
                  </li>
                  <li>
                    • <strong>3rd Violation:</strong> Immediate disqualification
                  </li>
                  <li>
                    • <strong>Severe Violations:</strong> Instant disqualification
                  </li>
                </ul>
              </div>
            </CardContent>
          </Card>

          {/* Technical Requirements */}
          <Card className="mb-8">
            <CardHeader>
              <CardTitle>Technical Requirements</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h4 className="font-medium mb-3">Device Requirements:</h4>
                  <ul className="space-y-2 text-sm text-muted-foreground">
                    <li className="flex items-center gap-2">
                      <CheckCircle className="h-4 w-4 text-green-600" />
                      Desktop or laptop computer (recommended)
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle className="h-4 w-4 text-green-600" />
                      Stable internet connection (minimum 1 Mbps)
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle className="h-4 w-4 text-green-600" />
                      Modern web browser (Chrome, Firefox, Safari, Edge)
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle className="h-4 w-4 text-green-600" />
                      JavaScript enabled
                    </li>
                  </ul>
                </div>
                <div>
                  <h4 className="font-medium mb-3">Environment Setup:</h4>
                  <ul className="space-y-2 text-sm text-muted-foreground">
                    <li className="flex items-center gap-2">
                      <CheckCircle className="h-4 w-4 text-green-600" />
                      Quiet, distraction-free environment
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle className="h-4 w-4 text-green-600" />
                      Adequate lighting for screen visibility
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle className="h-4 w-4 text-green-600" />
                      Backup power source (if possible)
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle className="h-4 w-4 text-green-600" />
                      Close all unnecessary applications
                    </li>
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Prize Distribution */}
          <Card className="mb-8">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Trophy className="h-5 w-5 text-accent" />
                Prize Distribution
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="text-center p-4 bg-gradient-to-br from-accent/10 to-accent/5 rounded-lg border border-accent/20">
                  <Trophy className="h-8 w-8 text-accent mx-auto mb-2" />
                  <h4 className="font-bold text-lg">1st Place</h4>
                  <p className="text-2xl font-bold text-accent">₦250,000</p>
                </div>
                <div className="text-center p-4 bg-muted/50 rounded-lg">
                  <Trophy className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
                  <h4 className="font-bold text-lg">2nd Place</h4>
                  <p className="text-2xl font-bold">₦75,000</p>
                </div>
                <div className="text-center p-4 bg-muted/50 rounded-lg">
                  <Trophy className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
                  <h4 className="font-bold text-lg">3rd Place</h4>
                  <p className="text-2xl font-bold">₦50,000</p>
                </div>
                <div className="text-center p-4 bg-muted/50 rounded-lg">
                  <Trophy className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
                  <h4 className="font-bold text-lg">4th Place</h4>
                  <p className="text-2xl font-bold">₦25,000</p>
                </div>
              </div>
              <p className="text-sm text-muted-foreground text-center mt-4">
                Prizes will be awarded to the top 4 participants based on final scores and ranking criteria.
              </p>
            </CardContent>
          </Card>

          {/* Terms & Conditions */}
          <Card className="mb-8">
            <CardHeader>
              <CardTitle>Terms & Conditions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="prose prose-sm max-w-none text-muted-foreground">
                <ul className="space-y-2">
                  <li>Registration fees are non-refundable under any circumstances.</li>
                  <li>Participants must provide accurate and verifiable information during registration.</li>
                  <li>The competition organizers reserve the right to verify participant eligibility at any time.</li>
                  <li>Any technical issues during the competition should be reported immediately to support.</li>
                  <li>Prize distribution will occur within 30 days of competition completion and verification.</li>
                  <li>Winners must provide valid bank account details and identification for prize collection.</li>
                  <li>The organizers reserve the right to modify rules with advance notice to participants.</li>
                  <li>Disputes will be resolved by the competition committee, whose decisions are final.</li>
                  <li>Participation constitutes acceptance of all terms, conditions, and privacy policies.</li>
                </ul>
              </div>
            </CardContent>
          </Card>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button size="lg" asChild className="text-lg px-8">
              <Link href={`/quiz/${school_name}/register`}>
                I Understand - Proceed to Registration
                <CheckCircle className="ml-2 h-5 w-5" />
              </Link>
            </Button>
            <Button size="lg" variant="outline" asChild className="text-lg px-8 bg-transparent">
              <Link href="/programs">Back to Programs</Link>
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
