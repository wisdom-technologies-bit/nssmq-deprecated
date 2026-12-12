"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Switch } from "@/components/ui/switch"
import { Plus, Edit, Trash2, Users, FileQuestion } from "lucide-react"

interface QuizProgram {
  id: number
  school_name: string
  program_name: string
  description?: string
  registration_fee: number
  start_date?: string
  end_date?: string
  is_active: boolean
  is_completed: boolean
  results_published: boolean
  participant_count?: number
  question_count?: number
  created_at: string
}

export function QuizProgramManager() {
  const [programs, setPrograms] = useState<QuizProgram[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [showAddDialog, setShowAddDialog] = useState(false)

  const [newProgram, setNewProgram] = useState({
    school_name: "",
    program_name: "",
    description: "",
    registration_fee: 1000,
    start_date: "",
    end_date: "",
    is_active: true,
  })

  useEffect(() => {
    fetchPrograms()
  }, [])

  const fetchPrograms = async () => {
    try {
      const response = await fetch("/api/admin/programs")
      if (response.ok) {
        const data = await response.json()
        setPrograms(data)
      }
    } catch (error) {
      console.error("Failed to fetch programs:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleAddProgram = async (e: React.FormEvent) => {
    e.preventDefault()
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
          description: "",
          registration_fee: 1000,
          start_date: "",
          end_date: "",
          is_active: true,
        })
        fetchPrograms()
      }
    } catch (error) {
      console.error("Failed to add program:", error)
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
          fetchPrograms()
        }
      } catch (error) {
        console.error("Failed to delete program:", error)
      }
    }
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-accent mx-auto mb-4" />
          <p className="text-muted-foreground">Loading programs...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Quiz Program Management</h2>
          <p className="text-muted-foreground">Create and manage scholarship competition programs</p>
        </div>
        <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Create Program
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Create New Quiz Program</DialogTitle>
              <DialogDescription>Set up a new scholarship competition for a university</DialogDescription>
            </DialogHeader>
            <form onSubmit={handleAddProgram} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="school_name">School Name (URL-friendly) *</Label>
                  <Input
                    id="school_name"
                    placeholder="university-of-lagos"
                    value={newProgram.school_name}
                    onChange={(e) => setNewProgram({ ...newProgram, school_name: e.target.value })}
                    required
                  />
                  <p className="text-xs text-muted-foreground">
                    Use lowercase with hyphens (e.g., university-of-lagos)
                  </p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="program_name">Program Name *</Label>
                  <Input
                    id="program_name"
                    placeholder="Mathematics Scholarship Competition 2025"
                    value={newProgram.program_name}
                    onChange={(e) => setNewProgram({ ...newProgram, program_name: e.target.value })}
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  placeholder="Academic scholarship quiz for university students..."
                  value={newProgram.description}
                  onChange={(e) => setNewProgram({ ...newProgram, description: e.target.value })}
                  rows={3}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="registration_fee">Registration Fee (₦)</Label>
                  <Input
                    id="registration_fee"
                    type="number"
                    min="0"
                    step="0.01"
                    value={newProgram.registration_fee}
                    onChange={(e) =>
                      setNewProgram({ ...newProgram, registration_fee: Number.parseFloat(e.target.value) })
                    }
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="start_date">Start Date</Label>
                  <Input
                    id="start_date"
                    type="datetime-local"
                    value={newProgram.start_date}
                    onChange={(e) => setNewProgram({ ...newProgram, start_date: e.target.value })}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="end_date">End Date</Label>
                  <Input
                    id="end_date"
                    type="datetime-local"
                    value={newProgram.end_date}
                    onChange={(e) => setNewProgram({ ...newProgram, end_date: e.target.value })}
                  />
                </div>
              </div>

              <div className="flex items-center space-x-2">
                <Switch
                  id="is_active"
                  checked={newProgram.is_active}
                  onCheckedChange={(checked) => setNewProgram({ ...newProgram, is_active: checked })}
                />
                <Label htmlFor="is_active">Active (allow registrations)</Label>
              </div>

              <div className="flex justify-end gap-2">
                <Button type="button" variant="outline" onClick={() => setShowAddDialog(false)}>
                  Cancel
                </Button>
                <Button type="submit">Create Program</Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Programs Table */}
      <Card>
        <CardHeader>
          <CardTitle>Quiz Programs</CardTitle>
          <CardDescription>Manage scholarship competition programs for different universities</CardDescription>
        </CardHeader>
        <CardContent>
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
              {programs.map((program) => (
                <TableRow key={program.id}>
                  <TableCell>
                    <div>
                      <div className="font-medium">{program.program_name}</div>
                      {program.description && (
                        <div className="text-sm text-muted-foreground truncate max-w-xs">{program.description}</div>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="font-mono text-sm">{program.school_name}</div>
                  </TableCell>
                  <TableCell>₦{program.registration_fee.toLocaleString()}</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-1">
                      <Users className="h-4 w-4 text-muted-foreground" />
                      <span>{program.participant_count || 0}</span>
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
                      <Badge variant={program.is_active ? "default" : "secondary"}>
                        {program.is_active ? "Active" : "Inactive"}
                      </Badge>
                      {program.is_completed && <Badge variant="outline">Completed</Badge>}
                      {program.results_published && <Badge variant="outline">Results Published</Badge>}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex gap-2">
                      <Switch
                        checked={program.is_active}
                        onCheckedChange={(checked) => handleToggleActive(program.id, checked)}
                        size="sm"
                      />
                      <Button variant="ghost" size="sm">
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="sm" onClick={() => handleDeleteProgram(program.id)}>
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}
