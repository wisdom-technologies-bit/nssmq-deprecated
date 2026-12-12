"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Switch } from "@/components/ui/switch"
import { Plus, Edit, Trash2, Users, FileQuestion, Copy, Calendar, DollarSign } from "lucide-react"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Skeleton } from "@/components/ui/skeleton"

interface QuizProgram {
  id: number
  school_name: string
  program_name: string
  display_name?: string
  description?: string
  registration_fee: number
  start_date?: string
  end_date?: string
  registration_deadline?: string
  quiz_duration_minutes?: number
  is_active: boolean
  is_completed: boolean
  results_published: boolean
  participant_count?: number
  question_count?: number
  created_at: string
}

export function ProgramsManager() {
  const router = useRouter()
  const [programs, setPrograms] = useState<QuizProgram[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [showAddDialog, setShowAddDialog] = useState(false)
  const [error, setError] = useState("")
  const [success, setSuccess] = useState("")

  const [newProgram, setNewProgram] = useState({
    school_name: "",
    program_name: "",
    display_name: "",
    description: "",
    registration_fee: 1000,
    start_date: "",
    end_date: "",
    registration_deadline: "",
    quiz_duration_minutes: 60,
    is_active: true,
  })

  useEffect(() => {
    fetchPrograms()
  }, [])

  const fetchPrograms = async () => {
    try {
      setIsLoading(true)
      const response = await fetch("/api/admin/programs")
      if (response.ok) {
        const data = await response.json()
        setPrograms(data.programs || [])
      } else {
        setError("Failed to fetch programs")
      }
    } catch (error) {
      console.error("Failed to fetch programs:", error)
      setError("Failed to fetch programs")
    } finally {
      setIsLoading(false)
    }
  }

  const handleAddProgram = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setSuccess("")

    try {
      const response = await fetch("/api/admin/programs", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(newProgram),
      })

      if (response.ok) {
        setShowAddDialog(false)
        setNewProgram({
          school_name: "",
          program_name: "",
          display_name: "",
          description: "",
          registration_fee: 1000,
          start_date: "",
          end_date: "",
          registration_deadline: "",
          quiz_duration_minutes: 60,
          is_active: true,
        })
        setSuccess("Program created successfully")
        fetchPrograms()
      } else {
        const data = await response.json()
        setError(data.error || "Failed to create program")
      }
    } catch (error) {
      console.error("Failed to add program:", error)
      setError("Failed to create program")
    }
  }

  const handleDuplicateProgram = async (program: QuizProgram) => {
    try {
      const response = await fetch("/api/admin/programs/duplicate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ program_id: program.id }),
      })

      if (response.ok) {
        setSuccess("Program duplicated successfully")
        fetchPrograms()
      } else {
        setError("Failed to duplicate program")
      }
    } catch (error) {
      console.error("Failed to duplicate program:", error)
      setError("Failed to duplicate program")
    }
  }

  const handleToggleActive = async (id: number, isActive: boolean) => {
    try {
      const response = await fetch(`/api/admin/programs/${id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ is_active: isActive }),
      })

      if (response.ok) {
        fetchPrograms()
      }
    } catch (error) {
      console.error("Failed to update program:", error)
    }
  }

  const handleDeleteProgram = async (id: number) => {
    if (confirm("Are you sure you want to delete this program? This will also delete all associated data.")) {
      try {
        const response = await fetch(`/api/admin/programs/${id}`, {
          method: "DELETE",
        })

        if (response.ok) {
          setSuccess("Program deleted successfully")
          fetchPrograms()
        } else {
          setError("Failed to delete program")
        }
      } catch (error) {
        console.error("Failed to delete program:", error)
        setError("Failed to delete program")
      }
    }
  }

  const handleEditProgram = (program: QuizProgram) => {
    router.push(`/admin/programs/${program.school_name}/edit`)
  }

  const getStatusBadge = (program: QuizProgram) => {
    if (program.is_completed) {
      return <Badge variant="outline">Completed</Badge>
    }
    if (program.is_active) {
      const now = new Date()
      const startDate = program.start_date ? new Date(program.start_date) : null
      const endDate = program.end_date ? new Date(program.end_date) : null

      if (startDate && now < startDate) {
        return <Badge className="bg-blue-500">Upcoming</Badge>
      }
      if (endDate && now > endDate) {
        return <Badge variant="secondary">Ended</Badge>
      }
      return <Badge className="bg-green-500">Ongoing</Badge>
    }
    return <Badge variant="secondary">Inactive</Badge>
  }

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-12 w-96" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[...Array(3)].map((_, i) => (
            <Skeleton key={i} className="h-32" />
          ))}
        </div>
        <Skeleton className="h-96" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">Quiz Program Management</h1>
          <p className="text-muted-foreground">Create and manage scholarship competition programs</p>
        </div>
        <Button onClick={() => router.push("/admin/programs/create")}>
          <Plus className="h-4 w-4 mr-2" />
          Create Program
        </Button>
      </div>

      {/* Alerts */}
      {error && (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}
      {success && (
        <Alert>
          <AlertDescription>{success}</AlertDescription>
        </Alert>
      )}

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Programs</CardTitle>
            <FileQuestion className="h-5 w-5 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{programs.length}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Programs</CardTitle>
            <Calendar className="h-5 w-5 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{programs.filter((p) => p.is_active).length}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Participants</CardTitle>
            <Users className="h-5 w-5 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">
              {programs.reduce((sum, p) => sum + (Number(p.participant_count) || 0), 0)}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Programs Table - Desktop View */}
      <Card className="hidden md:block">
        <CardHeader>
          <CardTitle>Quiz Programs</CardTitle>
          <CardDescription>Manage scholarship competition programs for different universities</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="rounded-lg border overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Program</TableHead>
                  <TableHead>School</TableHead>
                  <TableHead>Fee</TableHead>
                  <TableHead>Participants</TableHead>
                  <TableHead>Questions</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {programs.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                      No programs found. Create your first program to get started.
                    </TableCell>
                  </TableRow>
                ) : (
                  programs.map((program) => (
                    <TableRow key={program.id}>
                      <TableCell>
                        <div>
                          <div className="font-medium">{program.display_name || program.program_name}</div>
                          {program.description && (
                            <div className="text-sm text-muted-foreground truncate max-w-xs">{program.description}</div>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="font-mono text-sm">{program.school_name}</div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1">
                          <DollarSign className="h-3 w-3" />₦{program.registration_fee.toLocaleString()}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1">
                          <Users className="h-4 w-4 text-muted-foreground" />
                          <span>{Number(program.participant_count) || 0}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1">
                          <FileQuestion className="h-4 w-4 text-muted-foreground" />
                          <span>{program.question_count || 0}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-col gap-1">
                          {getStatusBadge(program)}
                          {program.results_published && <Badge variant="outline">Results Published</Badge>}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-2">
                          <Switch
                            checked={program.is_active}
                            onCheckedChange={(checked) => handleToggleActive(program.id, checked)}
                          />
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDuplicateProgram(program)}
                            title="Duplicate program"
                          >
                            <Copy className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleEditProgram(program)}
                            title="Edit program"
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDeleteProgram(program.id)}
                            title="Delete program"
                          >
                            <Trash2 className="h-4 w-4 text-red-500" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Programs Cards - Mobile View */}
      <div className="md:hidden space-y-4">
        {programs.length === 0 ? (
          <Card>
            <CardContent className="text-center py-8 text-muted-foreground">
              No programs found. Create your first program to get started.
            </CardContent>
          </Card>
        ) : (
          programs.map((program) => (
            <Card key={program.id}>
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1">
                    <CardTitle className="text-lg">{program.display_name || program.program_name}</CardTitle>
                    <p className="text-sm text-muted-foreground font-mono">{program.school_name}</p>
                  </div>
                  {getStatusBadge(program)}
                </div>
                {program.description && <p className="text-sm text-muted-foreground mt-2">{program.description}</p>}
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <p className="text-xs text-muted-foreground">Registration Fee</p>
                    <p className="font-semibold">₦{program.registration_fee.toLocaleString()}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Participants</p>
                    <p className="font-semibold">{Number(program.participant_count) || 0}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Questions</p>
                    <p className="font-semibold">{program.question_count || 0}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Active</p>
                    <Switch
                      checked={program.is_active}
                      onCheckedChange={(checked) => handleToggleActive(program.id, checked)}
                    />
                  </div>
                </div>
                <div className="flex gap-2 pt-2">
                  <Button
                    variant="outline"
                    size="sm"
                    className="flex-1 bg-transparent"
                    onClick={() => handleEditProgram(program)}
                  >
                    <Edit className="h-4 w-4 mr-1" />
                    Edit
                  </Button>
                  <Button variant="outline" size="sm" onClick={() => handleDuplicateProgram(program)}>
                    <Copy className="h-4 w-4" />
                  </Button>
                  <Button variant="outline" size="sm" onClick={() => handleDeleteProgram(program.id)}>
                    <Trash2 className="h-4 w-4 text-red-500" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  )
}
