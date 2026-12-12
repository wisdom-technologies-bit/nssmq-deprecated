"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Checkbox } from "@/components/ui/checkbox"
import { Loader2, Play, AlertTriangle } from "lucide-react"
import { useRouter } from "next/navigation"

interface QuizStartFormProps {
  schoolName: string
}

export function QuizStartForm({ schoolName }: QuizStartFormProps) {
  const [participationId, setParticipationId] = useState("")
  const [agreeToStart, setAgreeToStart] = useState(false)
  const [isValidating, setIsValidating] = useState(false)
  const [error, setError] = useState("")
  const router = useRouter()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setIsValidating(true)

    try {
      // Validate participation ID format (32 characters alphanumeric)
      if (participationId.length !== 32) {
        throw new Error("Participation ID must be exactly 32 characters")
      }

      if (!/^[A-Za-z0-9]+$/.test(participationId)) {
        throw new Error("Participation ID must contain only letters and numbers")
      }

      if (!agreeToStart) {
        throw new Error("You must confirm that you understand the rules")
      }

      // Validate participation ID with backend
      const response = await fetch("/api/quiz/validate-participation", {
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
        throw new Error(result.error || "Invalid Participation ID")
      }

      // Redirect to quiz interface
      router.push(`/quiz/${schoolName}/quiz?pid=${participationId}`)
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred")
    } finally {
      setIsValidating(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {error && (
        <Alert variant="destructive">
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      <div className="space-y-2">
        <Label htmlFor="participationId">Participation ID</Label>
        <Input
          id="participationId"
          type="text"
          placeholder="Enter your 32-character Participation ID"
          value={participationId}
          onChange={(e) => setParticipationId(e.target.value.trim())}
          maxLength={32}
          className="font-mono text-sm"
          required
        />
        <p className="text-xs text-muted-foreground">
          This was sent to your email after successful registration and payment
        </p>
      </div>

      <Alert>
        <AlertTriangle className="h-4 w-4" />
        <AlertDescription>
          <strong>Important:</strong> Once you start the quiz, you cannot pause or restart it. Make sure you have 35
          minutes of uninterrupted time and a stable internet connection.
        </AlertDescription>
      </Alert>

      <div className="space-y-4">
        <div className="flex items-start space-x-2">
          <Checkbox
            id="agreeToStart"
            checked={agreeToStart}
            onCheckedChange={(checked) => setAgreeToStart(checked as boolean)}
          />
          <Label htmlFor="agreeToStart" className="text-sm leading-relaxed">
            I confirm that I have read and understood the competition rules, I am in a suitable environment to take the
            quiz, and I understand that leaving the quiz page may result in disqualification.
          </Label>
        </div>
      </div>

      <Button type="submit" className="w-full" size="lg" disabled={isValidating || !participationId || !agreeToStart}>
        {isValidating ? (
          <>
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            Validating ID...
          </>
        ) : (
          <>
            <Play className="mr-2 h-4 w-4" />
            Start Quiz
          </>
        )}
      </Button>

      <p className="text-xs text-muted-foreground text-center">
        By starting the quiz, you acknowledge that you meet all eligibility requirements and agree to abide by the
        competition rules and anti-cheat policies.
      </p>
    </form>
  )
}
