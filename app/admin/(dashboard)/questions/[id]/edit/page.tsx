"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { useRouter, useParams } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { ArrowLeft, AlertCircle, Loader2 } from "lucide-react"
import Link from "next/link"
import LaTeXRenderer from "@/components/latex-renderer"

interface Program {
  id: string
  program_name: string
  school_name: string
}

interface Question {
  id: number
  question_text: string
  option_a: string
  option_b: string
  option_c: string
  option_d: string
  option_e?: string
  correct_option: string
  points: number
  difficulty: string
  tags?: string
  quiz_program_id: number
}

export default function EditQuestionPage() {
  const router = useRouter()
  const params = useParams()
  const questionId = params.id as string

  const [programs, setPrograms] = useState<Program[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [showPreview, setShowPreview] = useState(false)

  const [formData, setFormData] = useState<Question | null>(null)

  useEffect(() => {
    fetchPrograms()
    fetchQuestion()
  }, [questionId])

  const fetchPrograms = async () => {
    try {
      const response = await fetch("/api/admin/programs")
      if (response.ok) {
        const data = await response.json()
setPrograms(Array.isArray(data.programs) ? data.programs : [])   
   }
    } catch (error) {
      console.error("Failed to fetch programs:", error)
      setError("Failed to load programs")
    }
  }

  const fetchQuestion = async () => {
    try {
      const response = await fetch(`/api/admin/questions/${questionId}`)
      if (response.ok) {
        const data = await response.json()
        setFormData(data)
      } else {
        setError("Question not found")
      }
    } catch (error) {
      console.error("Failed to fetch question:", error)
      setError("Failed to load question")
    } finally {
      setLoading(false)
    }
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    if (!formData) return
    const { name, value } = e.target
    setFormData((prev) => (prev ? { ...prev, [name]: value } : null))
  }

  const handleSelectChange = (name: string, value: string) => {
    if (!formData) return
    if (name === "difficulty") {
      setFormData((prev) =>
        prev
          ? {
              ...prev,
              [name]: value,
              points: value === "hard" ? 4.5 : 3.99,
            }
          : null,
      )
    } else {
      setFormData((prev) => (prev ? { ...prev, [name]: value } : null))
    }
  }

  const handlePreview = () => {
    if (
      !formData ||
      !formData.question_text ||
      !formData.option_a ||
      !formData.option_b ||
      !formData.option_c ||
      !formData.option_d
    ) {
      setError("Please fill in all required fields before previewing")
      return
    }
    setShowPreview(true)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!formData) return

    setError(null)

    if (
      !formData.question_text ||
      !formData.option_a ||
      !formData.option_b ||
      !formData.option_c ||
      !formData.option_d
    ) {
      setError("Please fill in all required fields")
      return
    }

    try {
      setSaving(true)
      const response = await fetch(`/api/admin/questions/${questionId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      })

      if (response.ok) {
        router.push("/admin/questions")
      } else {
        setError("Failed to update question")
      }
    } catch (error) {
      console.error("Failed to update question:", error)
      setError("Failed to update question")
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    )
  }

  if (!formData) {
    return (
      <div className="space-y-6 px-4 sm:px-0">
        <Link href="/admin/questions">
          <Button variant="ghost" size="sm">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Questions
          </Button>
        </Link>
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{error || "Question not found"}</AlertDescription>
        </Alert>
      </div>
    )
  }

  if (showPreview) {
    return (
      <div className="space-y-6 px-4 sm:px-0">
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="sm" onClick={() => setShowPreview(false)}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Edit
          </Button>
        </div>

        <div>
          <h1 className="text-2xl sm:text-3xl font-bold">Question Preview</h1>
          <p className="text-muted-foreground">Review how your question will appear to students</p>
        </div>

        <Card>
          <CardContent className="pt-6">
            <div className="space-y-4">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="px-3 py-1 rounded-full text-sm font-medium bg-accent/10 text-accent">
                  {formData.difficulty}
                </span>
                <span className="px-3 py-1 rounded-full text-sm font-medium bg-muted text-muted-foreground">
                  {formData.points} pts
                </span>
              </div>

<div className="text-base sm:text-lg font-medium break-words">
  <LaTeXRenderer content={formData.question_text} />
</div>
              <div className="space-y-3 mt-6">
                {["A", "B", "C", "D", "E"].map((option) => {
                  const optionText = formData[`option_${option.toLowerCase()}` as keyof Question] as string
                  if (!optionText) return null

                  const isCorrect = formData.correct_option === option

                  return (
                    <div
                      key={option}
                      className={`p-4 border rounded-lg ${
                        isCorrect ? "border-success bg-success/10" : "border-border"
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <div
                          className={`w-6 h-6 rounded-full border-2 flex items-center justify-center text-sm font-medium flex-shrink-0 ${
                            isCorrect ? "border-success bg-success text-success-foreground" : "border-muted-foreground"
                          }`}
                        >
                          {option}
                        </div>
<div className="flex-1 break-words">
  <LaTeXRenderer content={optionText} />
</div>                   
   </div>
                    </div>
                  )
                })}
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="flex flex-col sm:flex-row gap-2 justify-end">
          <Button variant="outline" onClick={() => setShowPreview(false)} className="w-full sm:w-auto">
            Back to Edit
          </Button>
          <Button onClick={handleSubmit} disabled={saving} className="w-full sm:w-auto">
            {saving ? "Saving..." : "Confirm & Save Question"}
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6 px-4 sm:px-0">
      <div className="flex items-center gap-2">
        <Link href="/admin/questions">
          <Button variant="ghost" size="sm">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Questions
          </Button>
        </Link>
      </div>

      <div>
        <h1 className="text-2xl sm:text-3xl font-bold">Edit Question</h1>
        <p className="text-muted-foreground">Update question details with LaTeX support</p>
      </div>

      {error && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Question Details</CardTitle>
            <CardDescription>Update all required fields marked with *</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="quiz_program_id">Quiz Program *</Label>
                <Select
                  value={formData.quiz_program_id.toString()}
                  onValueChange={(value) => handleSelectChange("quiz_program_id", value)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select program" />
                  </SelectTrigger>
                  <SelectContent>
                    {programs.map((program) => (
                      <SelectItem key={program.id} value={program.id.toString()}>
                        {program.program_name} ({program.school_name})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="difficulty">Difficulty *</Label>
                <Select value={formData.difficulty} onValueChange={(value) => handleSelectChange("difficulty", value)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="standard">Standard (3.99 pts)</SelectItem>
                    <SelectItem value="hard">Hard (4.5 pts)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="question_text">Question Text * (LaTeX supported)</Label>
              <Textarea
                id="question_text"
                name="question_text"
                placeholder="Enter question text. Use $ for inline math: $x^2 + y^2 = z^2$"
                value={formData.question_text}
                onChange={handleInputChange}
                rows={4}
                required
              />
              <p className="text-xs text-muted-foreground">Use LaTeX notation: $inline math$ or $$display math$$</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Answer Options</CardTitle>
            <CardDescription>Update all four required options (A, B, C, D) and optionally E</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="option_a">Option A *</Label>
                <Input
                  id="option_a"
                  name="option_a"
                  placeholder="Option A (LaTeX supported)"
                  value={formData.option_a}
                  onChange={handleInputChange}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="option_b">Option B *</Label>
                <Input
                  id="option_b"
                  name="option_b"
                  placeholder="Option B (LaTeX supported)"
                  value={formData.option_b}
                  onChange={handleInputChange}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="option_c">Option C *</Label>
                <Input
                  id="option_c"
                  name="option_c"
                  placeholder="Option C (LaTeX supported)"
                  value={formData.option_c}
                  onChange={handleInputChange}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="option_d">Option D *</Label>
                <Input
                  id="option_d"
                  name="option_d"
                  placeholder="Option D (LaTeX supported)"
                  value={formData.option_d}
                  onChange={handleInputChange}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="option_e">Option E (Optional)</Label>
                <Input
                  id="option_e"
                  name="option_e"
                  placeholder="Option E (LaTeX supported)"
                  value={formData.option_e || ""}
                  onChange={handleInputChange}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="correct_option">Correct Answer *</Label>
                <Select
                  value={formData.correct_option}
                  onValueChange={(value) => handleSelectChange("correct_option", value)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select correct option" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="A">Option A</SelectItem>
                    <SelectItem value="B">Option B</SelectItem>
                    <SelectItem value="C">Option C</SelectItem>
                    <SelectItem value="D">Option D</SelectItem>
                    {formData.option_e && formData.option_e.trim() !== "" && (
                      <SelectItem value="E">Option E</SelectItem>
                    )}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Additional Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="tags">Tags (Optional)</Label>
              <Input
                id="tags"
                name="tags"
                placeholder="algebra, geometry, calculus (comma-separated)"
                value={formData.tags || ""}
                onChange={handleInputChange}
              />
            </div>
          </CardContent>
        </Card>

        <div className="flex flex-col sm:flex-row gap-2 justify-end">
          <Link href="/admin/questions" className="w-full sm:w-auto">
            <Button variant="outline" className="w-full bg-transparent">
              Cancel
            </Button>
          </Link>
          <Button type="button" variant="secondary" onClick={handlePreview} className="w-full sm:w-auto">
            Preview Question
          </Button>
          <Button type="submit" disabled={saving} className="w-full sm:w-auto">
            {saving ? "Saving..." : "Save Question"}
          </Button>
        </div>
      </form>
    </div>
  )
}
