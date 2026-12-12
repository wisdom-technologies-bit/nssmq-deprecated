"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Trophy, Medal, Award, Target, Calculator, Share2 } from "lucide-react"
import Link from "next/link"
import { BlockMath } from "react-katex";
import "katex/dist/katex.min.css";

interface PersonalResult {
  participant: {
    user_id: string
    full_name: string
    matric_number: string
    level: number
    email: string
  }
  quiz: {
    score: number
    raw_points: number
    rank: number
    total_participants: number
    submitted_at: string
    time_taken: number
    is_tied: boolean
    tie_group: number | null
  }
  breakdown: {
    correct_standard: number
    correct_hard: number
    total_standard: number
    total_hard: number
    standard_points: number
    hard_points: number
    max_points: number
  }
  prize_info?: {
    position: number
    amount: number
    eligible: boolean
  }
}

interface PersonalResultViewProps {
  schoolName: string
  userId: string
  participantName: string
  programName: string
}

export function PersonalResultView({ schoolName, userId, participantName, programName }: PersonalResultViewProps) {
  const [result, setResult] = useState<PersonalResult | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState("")

  useEffect(() => {
    fetchResult()
  }, [schoolName, userId])

  // Load MathJax for LaTeX rendering
  useEffect(() => {
    const script = document.createElement("script")
    script.src = "https://polyfill.io/v3/polyfill.min.js?features=es6"
    document.head.appendChild(script)

    const mathJaxScript = document.createElement("script")
    mathJaxScript.src = "https://cdn.jsdelivr.net/npm/mathjax@3/es5/tex-mml-chtml.js"
    mathJaxScript.async = true
    document.head.appendChild(mathJaxScript)

    // Configure MathJax
    window.MathJax = {
      tex: {
        inlineMath: [
          ["$", "$"],
          ["$$", "$$"],
        ],
        displayMath: [
          ["$$", "$$"],
          ["\\[", "\\]"],
        ],
      },
      options: {
        skipHtmlTags: ["script", "noscript", "style", "textarea", "pre"],
      },
    }

    return () => {
      document.head.removeChild(script)
      document.head.removeChild(mathJaxScript)
    }
  }, [])

  // Re-render MathJax when result loads
  useEffect(() => {
    if (result && window.MathJax && window.MathJax.typesetPromise) {
      window.MathJax.typesetPromise()
    }
  }, [result])

  const fetchResult = async () => {
    try {
      const response = await fetch(`/api/quiz/${schoolName}/results/${userId}`)
      if (!response.ok) {
        throw new Error("Failed to fetch result")
      }

      const data = await response.json()
      setResult(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred")
    } finally {
      setIsLoading(false)
    }
  }

  const getRankIcon = (rank: number) => {
    switch (rank) {
      case 1:
        return <Trophy className="h-6 w-6 text-yellow-500" />
      case 2:
        return <Medal className="h-6 w-6 text-gray-400" />
      case 3:
        return <Award className="h-6 w-6 text-amber-600" />
      case 4:
        return <Award className="h-6 w-6 text-blue-500" />
      default:
        return <Target className="h-6 w-6 text-muted-foreground" />
    }
  }

  const getRankBadge = (rank: number, isTied: boolean) => {
    if (rank <= 4) {
      const colors = {
        1: "bg-yellow-500 text-yellow-50",
        2: "bg-gray-400 text-gray-50",
        3: "bg-amber-600 text-amber-50",
        4: "bg-blue-500 text-blue-50",
      }
      return (
        <Badge className={`${colors[rank as keyof typeof colors]} text-lg px-3 py-1`}>
          {isTied ? `T-${rank}` : `${rank}${rank === 1 ? "st" : rank === 2 ? "nd" : rank === 3 ? "rd" : "th"} Place`}
        </Badge>
      )
    }
    return (
      <Badge variant="outline" className="text-lg px-3 py-1">
        {isTied
          ? `T-${rank}`
          : `${rank}${rank % 10 === 1 ? "st" : rank % 10 === 2 ? "nd" : rank % 10 === 3 ? "rd" : "th"}`}
      </Badge>
    )
  }

  const formatTime = (seconds: number) => {
    const minutes = Math.floor(seconds / 60)
    const remainingSeconds = seconds % 60
    return `${minutes}:${remainingSeconds.toString().padStart(2, "0")}`
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    })
  }

  const shareResult = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: `${participantName}'s Quiz Result`,
          text: `I scored ${result?.quiz.score.toFixed(3)}% in the ${programName}!`,
          url: window.location.href,
        })
      } catch (error) {
        console.log("Error sharing:", error)
      }
    } else {
      // Fallback: copy to clipboard
      navigator.clipboard.writeText(window.location.href)
      alert("Result link copied to clipboard!")
    }
  }

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          <Card>
            <CardContent className="flex items-center justify-center py-12">
              <div className="text-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-accent mx-auto mb-4" />
                <p className="text-muted-foreground">Loading your results...</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    )
  }

  if (error || !result) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          <Card>
            <CardContent className="text-center py-12">
              <p className="text-destructive mb-4">{error || "Result not found"}</p>
              <Button asChild variant="outline">
                <Link href={`/quiz/${schoolName}/leaderboard`}>View Leaderboard</Link>
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    )
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header Card */}
        <Card className="text-center">
          <CardHeader>
            <div className="flex items-center justify-center gap-3 mb-4">
              {getRankIcon(result.quiz.rank)}
              <h1 className="text-3xl font-bold">Quiz Results</h1>
            </div>
            <CardTitle className="text-xl">{participantName}</CardTitle>
            <CardDescription>{programName}</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-center gap-4 mb-6">
              {getRankBadge(result.quiz.rank, result.quiz.is_tied)}
              <div className="text-4xl font-bold text-accent">{result.quiz.score.toFixed(3)}%</div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
              <div>
                <div className="font-medium">Rank</div>
                <div className="text-muted-foreground">
                  {result.quiz.rank} of {result.quiz.total_participants}
                </div>
              </div>
              <div>
                <div className="font-medium">Time Taken</div>
                <div className="text-muted-foreground">{formatTime(result.quiz.time_taken)}</div>
              </div>
              <div>
                <div className="font-medium">Submitted</div>
                <div className="text-muted-foreground">{formatDate(result.quiz.submitted_at)}</div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Prize Information */}
        {result.prize_info && result.prize_info.eligible && (
          <Alert className="border-success bg-success/10">
            <Trophy className="h-4 w-4" />
            <AlertDescription>
              <strong>Congratulations!</strong> You are eligible for the{" "}
              <strong>
                {result.prize_info.position}
                {result.prize_info.position === 1
                  ? "st"
                  : result.prize_info.position === 2
                    ? "nd"
                    : result.prize_info.position === 3
                      ? "rd"
                      : "th"}{" "}
                place prize of ₦{result.prize_info.amount.toLocaleString()}
              </strong>
              . You will be contacted with prize claim instructions.
            </AlertDescription>
          </Alert>
        )}

        {/* Tie Information */}
        {result.quiz.is_tied && result.quiz.rank <= 4 && (
          <Alert className="border-warning bg-warning/10">
            <Medal className="h-4 w-4" />
            <AlertDescription>
              <strong>Tie Detected:</strong> You are tied for {result.quiz.rank}
              {result.quiz.rank === 1 ? "st" : result.quiz.rank === 2 ? "nd" : result.quiz.rank === 3 ? "rd" : "th"}{" "}
              place. You may be invited to participate in a Round 2 competition to determine final rankings.
            </AlertDescription>
          </Alert>
        )}

        {/* Score Breakdown */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calculator className="h-5 w-5" />
              Score Calculation
            </CardTitle>
            <CardDescription>Transparent breakdown of your quiz performance with precise mathematics</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Performance Summary */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-3">
                <h4 className="font-semibold">Question Performance</h4>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span>Standard Questions (3.99 pts each):</span>
                    <span className="font-mono">
                      {result.breakdown.correct_standard}/{result.breakdown.total_standard}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>Hard Questions (4.5 pts each):</span>
                    <span className="font-mono">
                      {result.breakdown.correct_hard}/{result.breakdown.total_hard}
                    </span>
                  </div>
                  <div className="flex justify-between font-semibold border-t pt-2">
                    <span>Total Correct:</span>
                    <span className="font-mono">
                      {result.breakdown.correct_standard + result.breakdown.correct_hard}/30
                    </span>
                  </div>
                </div>
              </div>

              <div className="space-y-3">
                <h4 className="font-semibold">Points Earned</h4>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span>Standard Points:</span>
                    <span className="font-mono">{result.breakdown.standard_points.toFixed(3)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Hard Points:</span>
                    <span className="font-mono">{result.breakdown.hard_points.toFixed(3)}</span>
                  </div>
                  <div className="flex justify-between font-semibold border-t pt-2">
                    <span>Total Raw Points:</span>
                    <span className="font-mono">{result.quiz.raw_points.toFixed(3)}</span>
                  </div>
                </div>
              </div>
            </div>            
            
          {/* Mathematical Formula */}
<div className="bg-muted/50 p-6 rounded-lg">
  <h4 className="font-semibold mb-4">Score Calculation Formula</h4>
  <div className="space-y-4">
    <div>
      <p className="text-sm text-muted-foreground mb-2">General Formula:</p>
      <BlockMath math={String.raw`
        \text{Score\%} = \left(\frac{(\text{Correct}_{3.99} \times 3.99) + (\text{Correct}_{4.5} \times 4.5)}{(27 \times 3.99) + (3 \times 4.5)}\right) \times 100
      `} />
    </div>

    <div>
      <p className="text-sm text-muted-foreground mb-2">Your Calculation:</p>
      <BlockMath math={String.raw`
        \text{Score\%} = \left(\frac{(${result.breakdown.correct_standard} \times 3.99) + (${result.breakdown.correct_hard} \times 4.5)}{107.73}\right) \times 100
      `} />
    </div>

    <div>
      <p className="text-sm text-muted-foreground mb-2">Substituting Values:</p>
      <BlockMath math={String.raw`
        \text{Score\%} = \left(\frac{${result.breakdown.standard_points.toFixed(3)} + ${result.breakdown.hard_points.toFixed(3)}}{107.73}\right) \times 100 = ${result.quiz.score.toFixed(3)}\%
      `} />
    </div>
  </div>
</div>


            {/* Raw Data */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
              <Card>
                <CardContent className="pt-4">
                  <div className="text-center">
                    <div className="text-2xl font-bold">{result.quiz.raw_points.toFixed(3)}</div>
                    <div className="text-muted-foreground">Raw Points Earned</div>
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="pt-4">
                  <div className="text-center">
                    <div className="text-2xl font-bold">107.73</div>
                    <div className="text-muted-foreground">Maximum Possible</div>
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="pt-4">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-accent">{result.quiz.score.toFixed(3)}%</div>
                    <div className="text-muted-foreground">Final Percentage</div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </CardContent>
        </Card>

        {/* Participant Information */}
        <Card>
          <CardHeader>
            <CardTitle>Participant Information</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Full Name:</span>
                    <span className="font-medium">{result.participant.full_name}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Matric Number:</span>
                    <span className="font-mono">{result.participant.matric_number}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Level:</span>
                    <span>{result.participant.level}</span>
                  </div>
                </div>
              </div>
              <div>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">User ID:</span>
                    <span className="font-mono">{result.participant.user_id}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Email:</span>
                    <span className="text-sm">{result.participant.email}</span>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Button onClick={shareResult} variant="outline" className="bg-transparent">
            <Share2 className="h-4 w-4 mr-2" />
            Share Result
          </Button>
          <Button asChild variant="outline" className="bg-transparent">
            <Link href={`/quiz/${schoolName}/leaderboard`}>View Full Leaderboard</Link>
          </Button>
          {result.prize_info && result.prize_info.eligible && (
            <Button asChild>
              <Link href={`/quiz/${schoolName}/prize-claim`}>Claim Prize</Link>
            </Button>
          )}
        </div>
      </div>
    </div>
  )
}
