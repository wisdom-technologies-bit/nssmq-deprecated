"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Loader2, Search, Users, AlertCircle, CheckCircle, XCircle } from "lucide-react"

interface Participant {
  id: string
  full_name: string
  email: string
  phone: string
  matric_number: string
  level: string
  payment_status: "pending" | "completed" | "failed"
  payment_reference: string
  registered_at: string
  score?: number
  disqualified?: boolean
  violation_count?: number
}

interface ParticipantManagerProps {
  programId: string
}

export function ParticipantManager({ programId }: ParticipantManagerProps) {
  const [participants, setParticipants] = useState<Participant[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState<string>("all")
  const [error, setError] = useState("")

  useEffect(() => {
    fetchParticipants()
  }, [programId])

  const fetchParticipants = async () => {
    try {
      setLoading(true)
      setError("")
      const response = await fetch(`/api/admin/participants?program_id=${programId}`)

      if (!response.ok) {
        throw new Error("Failed to fetch participants")
      }

      const data = await response.json()
      const participantsArray = Array.isArray(data) ? data : Array.isArray(data?.participants) ? data.participants : []
      setParticipants(participantsArray)
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Failed to load participants"
      setError(errorMessage)
      setParticipants([])
    } finally {
      setLoading(false)
    }
  }

  const filteredParticipants = participants.filter((participant) => {
    const matchesSearch =
      participant.full_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      participant.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      participant.matric_number.toLowerCase().includes(searchTerm.toLowerCase())

    const matchesStatus = statusFilter === "all" || participant.payment_status === statusFilter

    return matchesSearch && matchesStatus
  })

  const getStatusBadge = (status: string, isDisqualified?: boolean) => {
    if (isDisqualified) {
      return <Badge variant="destructive">Disqualified</Badge>
    }

    switch (status) {
      case "completed":
        return (
          <Badge variant="default" className="bg-green-600">
            Confirmed
          </Badge>
        )
      case "pending":
        return <Badge variant="secondary">Pending Payment</Badge>
      case "failed":
        return <Badge variant="destructive">Payment Failed</Badge>
      default:
        return <Badge variant="outline">{status}</Badge>
    }
  }

  if (loading) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center py-8">
          <Loader2 className="h-8 w-8 animate-spin" />
          <span className="ml-2">Loading participants...</span>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Users className="h-5 w-5" />
          Participant Management
        </CardTitle>
        <CardDescription>Manage and monitor participants for this quiz program</CardDescription>
      </CardHeader>
      <CardContent>
        {error && (
          <Alert variant="destructive" className="mb-4">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        <div className="flex flex-col gap-4 mb-6">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search by name, email, or student ID..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-full">
              <SelectValue placeholder="Filter by status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Participants</SelectItem>
              <SelectItem value="completed">Confirmed</SelectItem>
              <SelectItem value="pending">Pending Payment</SelectItem>
              <SelectItem value="failed">Payment Failed</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-2">
                <CheckCircle className="h-5 w-5 text-green-600" />
                <div>
                  <p className="text-sm text-muted-foreground">Confirmed</p>
                  <p className="text-2xl font-bold">
                    {participants.filter((p) => p.payment_status === "completed").length}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-2">
                <AlertCircle className="h-5 w-5 text-yellow-600" />
                <div>
                  <p className="text-sm text-muted-foreground">Pending</p>
                  <p className="text-2xl font-bold">
                    {participants.filter((p) => p.payment_status === "pending").length}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-2">
                <XCircle className="h-5 w-5 text-red-600" />
                <div>
                  <p className="text-sm text-muted-foreground">Disqualified</p>
                  <p className="text-2xl font-bold">{participants.filter((p) => p.disqualified).length}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="border rounded-lg overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead className="hidden sm:table-cell">Email</TableHead>
                <TableHead className="hidden md:table-cell">Student ID</TableHead>
                <TableHead className="hidden lg:table-cell">Level</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="hidden sm:table-cell">Score</TableHead>
                <TableHead className="hidden md:table-cell">Registered</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredParticipants.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                    No participants found
                  </TableCell>
                </TableRow>
              ) : (
                filteredParticipants.map((participant) => (
                  <TableRow key={participant.id}>
                    <TableCell className="font-medium">{participant.full_name}</TableCell>
                    <TableCell className="hidden sm:table-cell text-sm">{participant.email}</TableCell>
                    <TableCell className="hidden md:table-cell text-sm">{participant.matric_number}</TableCell>
                    <TableCell className="hidden lg:table-cell">{participant.level}</TableCell>
                    <TableCell>{getStatusBadge(participant.payment_status, participant.disqualified)}</TableCell>
                    <TableCell className="hidden sm:table-cell">
                      {participant.final_score !== undefined ? participant.score.toFixed(3) : "-"}
                    </TableCell>
                    <TableCell className="hidden md:table-cell text-sm">
                      {new Date(participant.registered_at).toLocaleDateString()}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>

        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mt-4">
          <p className="text-sm text-muted-foreground">
            Showing {filteredParticipants.length} of {participants.length} participants
          </p>
          <Button onClick={fetchParticipants} variant="outline">
            Refresh
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
