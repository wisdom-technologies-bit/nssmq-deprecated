"use client"

import { useState, useEffect } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { ParticipantManager } from "@/components/participant-manager"
import { Loader2 } from "lucide-react"

interface Program {
  id: string
  program_name: string
  school_name: string
}

export default function ParticipantsPage() {
  const [programs, setPrograms] = useState<Program[]>([])
  const [selectedProgram, setSelectedProgram] = useState<string>("")
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchPrograms()
  }, [])

  const fetchPrograms = async () => {
    try {
      const response = await fetch("/api/admin/programs")
      if (response.ok) {
        const data = await response.json()
const programsArray = Array.isArray(data?.programs) ? data.programs : []
        setPrograms(programsArray)
        if (programsArray.length > 0) {
          setSelectedProgram(programsArray[0].id.toString())
        }
      }
    } catch (error) {
      console.error("Failed to fetch programs:", error)
      setPrograms([])
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    )
  }

  return (
<div className="space-y-6 px-2 sm:px-4 overflow-x-hidden">      <div>
        <h1 className="text-2xl sm:text-3xl font-bold">Participants Management</h1>
        <p className="text-muted-foreground text-sm sm:text-base">View and manage quiz participants</p>
      </div>

      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col sm:flex-row sm:items-center gap-4">
            <label className="text-sm font-medium whitespace-nowrap">Select Program:</label>
            <Select value={selectedProgram} onValueChange={setSelectedProgram}>
              <SelectTrigger className="w-full sm:w-[300px]">
                <SelectValue placeholder="Select a program" />
              </SelectTrigger>
              <SelectContent>
                {programs.map((program) => (
                  <SelectItem key={program.id} value={program.id.toString()}>
                    {program.program_name} - {program.school_name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {selectedProgram && <ParticipantManager programId={selectedProgram} />}
    </div>
  )
}
