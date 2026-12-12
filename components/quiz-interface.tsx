"use client"

import { useState, useEffect, useCallback, useRef } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { AlertTriangle, Clock } from "lucide-react"
import { useRouter } from "next/navigation"
import LaTeXRenderer from "@/components/latex-renderer"

interface Question {
  id: number
  question_text: string
  option_a: string
  option_b: string
  option_c: string
  option_d: string
  option_e?: string
  points: number
}

interface QuizInterfaceProps {
  participationId: string
  schoolName: string
  participantName: string
  hasStarted: boolean
}

export function QuizInterface({ participationId, schoolName, participantName, hasStarted }: QuizInterfaceProps) {
  const [questions, setQuestions] = useState<Question[]>([])
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0)
  const [answers, setAnswers] = useState<Record<number, string>>({})
  const [timeRemaining, setTimeRemaining] = useState(35 * 60) // 35 minutes in seconds
  const [isLoading, setIsLoading] = useState(true)
  const [violationCount, setViolationCount] = useState(0)
  const [showViolationModal, setShowViolationModal] = useState(false)
  const [violationCountdown, setViolationCountdown] = useState(0)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [quizStarted, setQuizStarted] = useState(hasStarted)
  const [isPageVisible, setIsPageVisible] = useState(true)

  const router = useRouter()
  const violationTimeoutRef = useRef<NodeJS.Timeout>()
  const countdownIntervalRef = useRef<NodeJS.Timeout>()

  // Initialize quiz
  useEffect(() => {
    const initializeQuiz = async () => {
      try {
        const response = await fetch("/api/quiz/initialize", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            participationId,
            schoolName,
          }),
        })

        const result = await response.json()

        if (!response.ok) {
          throw new Error(result.error || "Failed to initialize quiz")
        }

        setQuestions(result.questions)
        setAnswers(result.existingAnswers || {})
        setViolationCount(result.violationCount || 0)

        if (result.timeRemaining) {
          setTimeRemaining(result.timeRemaining)
        }

        setQuizStarted(result.hasStarted)
        setIsLoading(false)
      } catch (error) {
        console.error("Quiz initialization error:", error)
        router.push(`/quiz/${schoolName}/start?error=init_failed`)
      }
    }

    initializeQuiz()
  }, [participationId, schoolName, router])

  // Timer countdown
  useEffect(() => {
    if (!quizStarted || timeRemaining <= 0) return

    const timer = setInterval(() => {
      setTimeRemaining((prev) => {
        if (prev <= 1) {
          handleAutoSubmit()
          return 0
        }
        return prev - 1
      })
    }, 1000)

    return () => clearInterval(timer)
  }, [quizStarted, timeRemaining])

  // Anti-cheat: Page visibility detection
  useEffect(() => {
    const handleVisibilityChange = () => {
      const isVisible = !document.hidden
      setIsPageVisible(isVisible)

      if (!isVisible && quizStarted && !isSubmitting) {
        handleViolation("tab_switch")
      }
    }

    const handleWindowBlur = () => {
      if (quizStarted && !isSubmitting) {
        handleViolation("window_blur")
      }
    }

    const handleWindowFocus = () => {
      if (showViolationModal) {
        handleReturnToQuiz()
      }
    }

    document.addEventListener("visibilitychange", handleVisibilityChange)
    window.addEventListener("blur", handleWindowBlur)
    window.addEventListener("focus", handleWindowFocus)

    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange)
      window.removeEventListener("blur", handleWindowBlur)
      window.removeEventListener("focus", handleWindowFocus)
    }
  }, [quizStarted, isSubmitting, showViolationModal])

  const handleViolation = useCallback(
    async (violationType: string) => {
      const newViolationCount = violationCount + 1

      // Log violation
      try {
        await fetch("/api/quiz/log-violation", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            participationId,
            violationType,
          }),
        })
      } catch (error) {
        console.error("Failed to log violation:", error)
      }

      setViolationCount(newViolationCount)

      if (newViolationCount >= 3) {
        // Automatic disqualification
        await handleDisqualification()
      } else {
        // Show warning modal with countdown
        setShowViolationModal(true)
        setViolationCountdown(5)

        countdownIntervalRef.current = setInterval(() => {
          setViolationCountdown((prev) => {
            if (prev <= 1) {
              handleAutoSubmit()
              return 0
            }
            return prev - 1
          })
        }, 1000)

        violationTimeoutRef.current = setTimeout(() => {
          handleAutoSubmit()
        }, 5000)
      }
    },
    [violationCount, participationId],
  )

  const handleReturnToQuiz = () => {
    if (violationTimeoutRef.current) {
      clearTimeout(violationTimeoutRef.current)
    }
    if (countdownIntervalRef.current) {
      clearInterval(countdownIntervalRef.current)
    }
    setShowViolationModal(false)
    setViolationCountdown(0)
  }

  const handleDisqualification = async () => {
    try {
      await fetch("/api/quiz/disqualify", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          participationId,
        }),
      })

      router.push(`/quiz/${schoolName}/start?error=disqualified`)
    } catch (error) {
      console.error("Disqualification error:", error)
    }
  }

  const handleStartQuiz = async () => {
    try {
      const response = await fetch("/api/quiz/start", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          participationId,
        }),
      })

      if (response.ok) {
        setQuizStarted(true)
      }
    } catch (error) {
      console.error("Failed to start quiz:", error)
    }
  }

  const handleAnswerSelect = async (questionId: number, answer: string) => {
    const newAnswers = { ...answers, [questionId]: answer }
    setAnswers(newAnswers)

    // Save answer to backend
    try {
      await fetch("/api/quiz/save-answer", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          participationId,
          questionId,
          answer,
        }),
      })
    } catch (error) {
      console.error("Failed to save answer:", error)
    }
  }

  const handleAutoSubmit = async () => {
    setIsSubmitting(true)
    try {
      const response = await fetch("/api/quiz/submit", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          participationId,
          autoSubmit: true,
        }),
      })

      const result = await response.json()

      if (response.ok) {
        router.push(`/quiz/${schoolName}/results/${result.userId}`)
      }
    } catch (error) {
      console.error("Auto-submit error:", error)
    }
  }

  const handleManualSubmit = async () => {
    setIsSubmitting(true)
    try {
      const response = await fetch("/api/quiz/submit", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          participationId,
          autoSubmit: false,
        }),
      })

      const result = await response.json()

      if (response.ok) {
        router.push(`/quiz/${schoolName}/results/${result.userId}`)
      }
    } catch (error) {
      console.error("Manual submit error:", error)
    }
  }

  const formatTime = (seconds: number) => {
    const minutes = Math.floor(seconds / 60)
    const remainingSeconds = seconds % 60
    return `${minutes}:${remainingSeconds.toString().padStart(2, "0")}`
  }

  const currentQuestion = questions[currentQuestionIndex]
  const progress = ((currentQuestionIndex + 1) / questions.length) * 100
  const answeredCount = Object.keys(answers).length

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-accent mx-auto mb-4" />
          <p className="text-muted-foreground">Loading quiz...</p>
        </div>
      </div>
    )
  }

  if (!quizStarted) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Card className="max-w-md w-full mx-4">
          <CardHeader className="text-center">
            <CardTitle>Ready to Start?</CardTitle>
            <p className="text-muted-foreground">Welcome, {participantName}</p>
          </CardHeader>
          <CardContent className="space-y-4">
            <Alert>
              <Clock className="h-4 w-4" />
              <AlertDescription>
                You have 35 minutes to complete 30 questions. Once started, the timer cannot be paused.
              </AlertDescription>
            </Alert>
            <Button onClick={handleStartQuiz} className="w-full" size="lg">
              Start Quiz Now
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Quiz Header */}
      <header className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-40">
        <div className="container mx-auto px-4 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <span className="font-semibold">Mathematics Quiz</span>
              <Badge variant="outline">
                Question {currentQuestionIndex + 1} of {questions.length}
              </Badge>
            </div>

            <div className="flex items-center gap-4">
              {/* Violation indicator */}
              {violationCount > 0 && (
                <Badge variant={violationCount >= 2 ? "destructive" : "secondary"}>{violationCount}/3 Violations</Badge>
              )}

              {/* Timer */}
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4" />
                <span className={`font-mono text-lg ${timeRemaining < 300 ? "text-destructive" : ""}`}>
                  {formatTime(timeRemaining)}
                </span>
              </div>
            </div>
          </div>

          {/* Progress bar */}
          <div className="mt-2">
            <Progress value={progress} className="h-2" />
          </div>
        </div>
      </header>

      {/* Quiz Content */}
      <main className="container mx-auto px-4 py-6">
        <div className="max-w-4xl mx-auto">
          {currentQuestion && (
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg">
                    Question {currentQuestionIndex + 1}
                    <Badge variant="secondary" className="ml-2">
                      {currentQuestion.points} pts
                    </Badge>
                  </CardTitle>
                  <div className="text-sm text-muted-foreground">
                    {answeredCount}/{questions.length} answered
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Question text with LaTeX support */}
<div className="text-lg leading-relaxed">
  <LaTeXRenderer content={currentQuestion.question_text} />
</div>
                {/* Answer options */}
                <div className="space-y-3">
                  {["A", "B", "C", "D", "E"].map((option) => {
                    const optionText = currentQuestion[`option_${option.toLowerCase()}` as keyof Question] as string
                    if (!optionText) return null

                    const isSelected = answers[currentQuestion.id] === option

                    return (
                      <button
                        key={option}
                        onClick={() => handleAnswerSelect(currentQuestion.id, option)}
                        className={`w-full p-4 text-left border rounded-lg transition-colors ${
                          isSelected
                            ? "border-accent bg-accent/10 text-accent-foreground"
                            : "border-border hover:border-accent/50 hover:bg-accent/5"
                        }`}
                      >
                        <div className="flex items-start gap-3">
                          <div
                            className={`w-6 h-6 rounded-full border-2 flex items-center justify-center text-sm font-medium ${
                              isSelected ? "border-accent bg-accent text-accent-foreground" : "border-muted-foreground"
                            }`}
                          >
                            {option}
                          </div>
<div className="flex-1">
  <LaTeXRenderer content={optionText} />
</div>
                        </div>
                      </button>
                    )
                  })}
                </div>

                {/* Navigation */}
                <div className="flex items-center justify-between pt-4 border-t">
                  <Button
                    variant="outline"
                    onClick={() => setCurrentQuestionIndex(Math.max(0, currentQuestionIndex - 1))}
                    disabled={currentQuestionIndex === 0}
                  >
                    Previous
                  </Button>

                  <div className="flex gap-2">
                    {currentQuestionIndex === questions.length - 1 ? (
                      <Button
                        onClick={handleManualSubmit}
                        disabled={isSubmitting}
                        className="bg-success hover:bg-success/90"
                      >
                        {isSubmitting ? "Submitting..." : "Submit Quiz"}
                      </Button>
                    ) : (
                      <Button
                        onClick={() =>
                          setCurrentQuestionIndex(Math.min(questions.length - 1, currentQuestionIndex + 1))
                        }
                      >
                        Next
                      </Button>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </main>

      {/* Violation Warning Modal */}
      <Dialog open={showViolationModal} onOpenChange={() => {}}>
<DialogContent className="w-[90%] sm:max-w-md mx-auto rounded-2xl p-4 sm:p-6" onPointerDownOutside={(e) => e.preventDefault()}>          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-warning">
              <AlertTriangle className="h-5 w-5" />
              Quiz Page Left
            </DialogTitle>
            <DialogDescription>
              You have left the quiz page. Please return within {violationCountdown} seconds or your answers will be
              auto-submitted.
            </DialogDescription>
          </DialogHeader>
          <div className="text-center py-4">
            <div className="text-3xl font-bold text-warning mb-2">{violationCountdown}</div>
            <p className="text-sm text-muted-foreground">
              Violation {violationCount}/3 - {3 - violationCount} warnings remaining
            </p>
          </div>
          <Button onClick={handleReturnToQuiz} className="w-full">
            Return to Quiz
          </Button>
        </DialogContent>
      </Dialog>
    </div>
  )
}
