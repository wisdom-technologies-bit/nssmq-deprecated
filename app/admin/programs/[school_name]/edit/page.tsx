"use client"

import type React from "react"
import { useState, useEffect } from "react"
import { useRouter, useParams } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Switch } from "@/components/ui/switch"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { ArrowLeft, Loader2 } from "lucide-react"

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
}

export default function EditProgramPage() {
  const router = useRouter()
  const params = useParams()
  const schoolName = params.school_name as string

  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [error, setError] = useState("")
  const [success, setSuccess] = useState("")

  const [formData, setFormData] = useState<QuizProgram | null>(null)

  useEffect(() => {
    fetchProgram()
  }, [schoolName])

  const fetchProgram = async () => {
    try {
      setIsLoading(true)
      const response = await fetch(`/api/admin/programs?school_name=${schoolName}`)
      if (response.ok) {
        const data = await response.json()
        const program = data.programs?.find((p: QuizProgram) => p.school_name === schoolName)
        if (program) {
          setFormData(program)
        } else {
          setError("Program not found")
        }
      } else {
        setError("Failed to fetch program")
      }
    } catch (error) {
      console.error("Failed to fetch program:", error)
      setError("Failed to fetch program")
    } finally {
      setIsLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!formData) return

    setError("")
    setSuccess("")

    try {
      setIsSaving(true)
      const response = await fetch(`/api/admin/programs/${formData.id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      })

      if (response.ok) {
        setSuccess("Program updated successfully!")
        setTimeout(() => {
          router.push("/admin/programs")
        }, 1500)
      } else {
        const data = await response.json()
        setError(data.error || "Failed to update program")
      }
    } catch (error) {
      console.error("Failed to update program:", error)
      setError("Failed to update program")
    } finally {
      setIsSaving(false)
    }
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    )
  }

  if (!formData) {
    return (
      <div className="space-y-6">
        <Button variant="ghost" size="sm" onClick={() => router.back()}>
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back
        </Button>
        <Alert variant="destructive">
          <AlertDescription>{error || "Program not found"}</AlertDescription>
        </Alert>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="sm" onClick={() => router.back()}>
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back
        </Button>
        <div>
          <h1 className="text-3xl font-bold">Edit Program</h1>
          <p className="text-muted-foreground">Update scholarship competition program details</p>
        </div>
      </div>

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

      <Card>
        <CardHeader>
          <CardTitle>Program Details</CardTitle>
          <CardDescription>Update the information for this quiz program</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="school_name">School Name (URL-friendly)</Label>
                <Input id="school_name" value={formData.school_name} disabled />
                <p className="text-xs text-muted-foreground">Cannot be changed</p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="program_name">Program Name *</Label>
                <Input
                  id="program_name"
                  placeholder="Mathematics Scholarship 2025"
                  value={formData.program_name}
                  onChange={(e) => setFormData({ ...formData, program_name: e.target.value })}
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="display_name">Display Name</Label>
              <Input
                id="display_name"
                placeholder="UNILAG Mathematics Scholarship Competition 2025"
                value={formData.display_name || ""}
                onChange={(e) => setFormData({ ...formData, display_name: e.target.value })}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                placeholder="Academic scholarship quiz for university students..."
                value={formData.description || ""}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                rows={3}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="registration_fee">Registration Fee (₦) *</Label>
                <Input
                  id="registration_fee"
                  type="number"
                  min="0"
                  step="0.01"
                  value={formData.registration_fee}
                  onChange={(e) => setFormData({ ...formData, registration_fee: Number.parseFloat(e.target.value) })}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="quiz_duration_minutes">Quiz Duration (minutes) *</Label>
                <Input
                  id="quiz_duration_minutes"
                  type="number"
                  min="1"
                  value={formData.quiz_duration_minutes || 60}
                  onChange={(e) => setFormData({ ...formData, quiz_duration_minutes: Number.parseInt(e.target.value) })}
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="start_date">Quiz Start Date</Label>
                <Input
                  id="start_date"
                  type="datetime-local"
                  value={formData.start_date || ""}
                  onChange={(e) => setFormData({ ...formData, start_date: e.target.value })}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="end_date">Quiz End Date</Label>
                <Input
                  id="end_date"
                  type="datetime-local"
                  value={formData.end_date || ""}
                  onChange={(e) => setFormData({ ...formData, end_date: e.target.value })}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="registration_deadline">Registration Deadline</Label>
                <Input
                  id="registration_deadline"
                  type="datetime-local"
                  value={formData.registration_deadline || ""}
                  onChange={(e) => setFormData({ ...formData, registration_deadline: e.target.value })}
                />
              </div>
            </div>

            <div className="flex items-center space-x-2">
              <Switch
                id="is_active"
                checked={formData.is_active}
                onCheckedChange={(checked) => setFormData({ ...formData, is_active: checked })}
              />
              <Label htmlFor="is_active">Active (allow registrations)</Label>
            </div>

            <div className="flex justify-end gap-2 pt-4">
              <Button type="button" variant="outline" onClick={() => router.back()}>
                Cancel
              </Button>
              <Button type="submit" disabled={isSaving}>
                {isSaving && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                Save Changes
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
