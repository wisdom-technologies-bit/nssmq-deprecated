"use client"

import { useState, useEffect } from "react"
import LaTeXRenderer from "@/components/latex-renderer"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Plus, Eye, Edit, Trash2, AlertTriangle } from "lucide-react"
import Link from "next/link"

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
  created_at: string
}

export function QuestionManager() {
  const [questions, setQuestions] = useState<Question[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [showPreviewDialog, setShowPreviewDialog] = useState(false)
  const [previewQuestion, setPreviewQuestion] = useState<Question | null>(null)
  const [selectedProgram, setSelectedProgram] = useState("all")
  const [programs, setPrograms] = useState<any[]>([])
  // Pagination state
const [currentPage, setCurrentPage] = useState(1)
const itemsPerPage = 5 // you can change this number
const indexOfLast = currentPage * itemsPerPage
const indexOfFirst = indexOfLast - itemsPerPage
const currentQuestions = filteredQuestions.slice(indexOfFirst, indexOfLast)
const totalPages = Math.ceil(filteredQuestions.length / itemsPerPage)

  useEffect(() => {
    fetchPrograms()
    fetchQuestions()
  }, [])

  const fetchPrograms = async () => {
    try {
      const response = await fetch("/api/admin/programs")
      if (response.ok) {
        const data = await response.json()
setPrograms(Array.isArray(data.programs) ? data.programs : [])
      }
    } catch (error) {
      console.error("Failed to fetch programs:", error)
      setPrograms([])
    }
  }

  const fetchQuestions = async () => {
    try {
      const response = await fetch("/api/admin/questions")
      if (response.ok) {
        const data = await response.json()
        setQuestions(data)
      }
    } catch (error) {
      console.error("Failed to fetch questions:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleDeleteQuestion = async (id: number) => {
    if (confirm("Are you sure you want to delete this question?")) {
      try {
        const response = await fetch(`/api/admin/questions/${id}`, {
          method: "DELETE",
        })

        if (response.ok) {
          fetchQuestions()
        }
      } catch (error) {
        console.error("Failed to delete question:", error)
      }
    }
  }

  const handlePreview = (question: Question) => {
    setPreviewQuestion(question)
    setShowPreviewDialog(true)
  }

  const filteredQuestions =
    selectedProgram !== "all"
      ? questions.filter((q: any) => q.quiz_program_id.toString() === selectedProgram)
      : questions

  const hardQuestions = filteredQuestions.filter((q) => q.difficulty === "hard")
  const standardQuestions = filteredQuestions.filter((q) => q.difficulty === "standard")

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-accent mx-auto mb-4" />
          <p className="text-muted-foreground">Loading questions...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6 px-4 sm:px-0">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold">Question Bank Management</h2>
          <p className="text-muted-foreground text-sm">Manage quiz questions and LaTeX content</p>
        </div>
        <Link href="/admin/questions/new" className="w-full sm:w-auto">
          <Button className="w-full sm:w-auto">
            <Plus className="h-4 w-4 mr-2" />
            Add Question
          </Button>
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Total Questions</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{filteredQuestions.length}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Hard Questions</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-accent">{hardQuestions.length}</div>
            <p className="text-xs text-muted-foreground">4.5 points each</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Standard Questions</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{standardQuestions.length}</div>
            <p className="text-xs text-muted-foreground">3.99 points each</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Quiz Requirement</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-sm">
              <div className="flex justify-between">
                <span>Hard needed:</span>
                <span className="font-medium">3</span>
              </div>
              <div className="flex justify-between">
                <span>Standard needed:</span>
                <span className="font-medium">27</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle>Filters</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <Label htmlFor="program-filter">Filter by Program</Label>
              <Select value={selectedProgram} onValueChange={setSelectedProgram}>
                <SelectTrigger>
                  <SelectValue placeholder="All programs" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Programs</SelectItem>
                  {programs.map((program) => (
                    <SelectItem key={program.id} value={program.id.toString()}>
                      {program.program_name} ({program.school_name})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Requirements Check */}
      {selectedProgram !== "all" && (
        <Alert
          className={hardQuestions.length < 3 || standardQuestions.length < 27 ? "border-warning" : "border-success"}
        >
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription>
            <strong>Quiz Requirements:</strong> Need at least 3 hard questions and 27 standard questions. Current:{" "}
            {hardQuestions.length} hard, {standardQuestions.length} standard.
            {hardQuestions.length < 3 || standardQuestions.length < 27 ? (
              <span className="text-warning"> Requirements not met.</span>
            ) : (
              <span className="text-success"> Requirements satisfied.</span>
            )}
          </AlertDescription>
        </Alert>
      )}

      {/* Questions Table */}
      <Card>
        <CardHeader>
          <CardTitle>Questions</CardTitle>
          <CardDescription>Manage your question bank with LaTeX support</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Question</TableHead>
                  <TableHead className="hidden sm:table-cell">Difficulty</TableHead>
                  <TableHead className="hidden md:table-cell">Points</TableHead>
                  <TableHead>Correct</TableHead>
                  <TableHead className="hidden lg:table-cell">Tags</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
<TableBody>
  {currentQuestions.map((question) => (
    <TableRow key={question.id}>
      <TableCell className="max-w-xs sm:max-w-md">
        <div className="truncate text-sm" title={question.question_text}>
          {question.question_text.substring(0, 100)}
          {question.question_text.length > 100 && "..."}
        </div>
      </TableCell>
      <TableCell className="hidden sm:table-cell">
        <Badge variant={question.difficulty === "hard" ? "default" : "secondary"}>
          {question.difficulty}
        </Badge>
      </TableCell>
      <TableCell className="hidden md:table-cell">{question.points}</TableCell>
      <TableCell>
        <Badge variant="outline">{question.correct_option}</Badge>
      </TableCell>
      <TableCell className="hidden lg:table-cell text-sm">{question.tags || "-"}</TableCell>
      <TableCell>
        <div className="flex gap-1">
          <Button variant="ghost" size="sm" onClick={() => handlePreview(question)}>
            <Eye className="h-4 w-4" />
          </Button>
          <Link href={`/admin/questions/${question.id}/edit`}>
            <Button variant="ghost" size="sm">
              <Edit className="h-4 w-4" />
            </Button>
          </Link>
          <Button variant="ghost" size="sm" onClick={() => handleDeleteQuestion(question.id)}>
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      </TableCell>
    </TableRow>
  ))}
</TableBody>      
      </Table>
      {/* Pagination Controls */}
<div className="flex justify-between items-center mt-4">
  <Button
    variant="outline"
    size="sm"
    disabled={currentPage === 1}
    onClick={() => setCurrentPage((prev) => prev - 1)}
  >
    Previous
  </Button>

  <span className="text-sm">
    Page {currentPage} of {totalPages}
  </span>

  <Button
    variant="outline"
    size="sm"
    disabled={currentPage === totalPages}
    onClick={() => setCurrentPage((prev) => prev + 1)}
  >
    Next
  </Button>
</div>
          </div>
        </CardContent>
      </Card>

      {/* Preview Dialog */}
      <Dialog open={showPreviewDialog} onOpenChange={setShowPreviewDialog}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Question Preview</DialogTitle>
            <DialogDescription>Preview how the question will appear to students</DialogDescription>
          </DialogHeader>
          {previewQuestion && (
            <div className="space-y-4 px-4 sm:px-0">
              <div className="p-4 border rounded-lg">
                <div className="flex items-center gap-2 mb-3 flex-wrap">
                  <Badge variant={previewQuestion.difficulty === "hard" ? "default" : "secondary"}>
                    {previewQuestion.difficulty}
                  </Badge>
                  <Badge variant="outline">{previewQuestion.points} pts</Badge>
                </div>
<div className="text-base sm:text-lg mb-4 break-words">
  <LaTeXRenderer content={previewQuestion.question_text} />
</div>               
 <div className="space-y-2">
{previewQuestion &&
  ["A", "B", "C", "D", "E"].map((opt) => {
    const key = `option_${opt.toLowerCase()}` as keyof Question
    const optionText = previewQuestion[key] as string | undefined

    if (!optionText) return null // skip if option is undefined

    const isCorrect = previewQuestion.correct_option === opt

    return (
      <div
        key={opt}
        className={`p-3 border rounded-lg ${
          isCorrect ? "border-success bg-success/10" : "border-border"
        }`}
      >
        <div className="flex items-start gap-3">
          <div
            className={`w-6 h-6 rounded-full border-2 flex items-center justify-center text-sm font-medium flex-shrink-0 ${
              isCorrect
                ? "border-success bg-success text-success-foreground"
                : "border-muted-foreground"
            }`}
          >
            {opt}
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
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
