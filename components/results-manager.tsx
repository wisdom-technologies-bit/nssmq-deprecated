"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Loader2, Trophy, Mail, Download, AlertCircle } from "lucide-react"

interface ResultData {
  id: string
  full_name: string
  email: string
  final_score: number
  rank: number
  is_disqualified: boolean
  completed_at: string
  violation_count: number
  has_bank_details: boolean
}

interface ResultsManagerProps {
  programId: string
}

export function ResultsManager({ programId }: ResultsManagerProps) {
  const [results, setResults] = useState<ResultData[]>([])
  const [loading, setLoading] = useState(true)
  const [sendingNotifications, setSendingNotifications] = useState(false)
  const [error, setError] = useState("")
  const [success, setSuccess] = useState("")

  useEffect(() => {
    fetchResults()
  }, [programId])

  const fetchResults = async () => {
    try {
      setLoading(true)
      setError("")
      const response = await fetch(`/api/admin/results?program_id=${programId}`)

      if (!response.ok) {
        throw new Error("Failed to fetch results")
      }

      const data = await response.json()
      const resultsArray = Array.isArray(data) ? data : Array.isArray(data?.results) ? data.results : []
      setResults(resultsArray)
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Failed to load results"
      setError(errorMessage)
      setResults([])
    } finally {
      setLoading(false)
    }
  }

  const sendResultsNotifications = async () => {
    try {
      setSendingNotifications(true)
      setError("")
      setSuccess("")

      const response = await fetch("/api/admin/send-results-notifications", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ quiz_program_id: programId }),
      })

      if (!response.ok) {
        throw new Error("Failed to send notifications")
      }

      const data = await response.json()
      setSuccess(data.message)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to send notifications")
    } finally {
      setSendingNotifications(false)
    }
  }

  const exportResults = () => {
    const csvContent = [
      ["Rank", "Name", "Email", "Score", "Status", "Completed At", "Violations"].join(","),
      ...results.map((result) =>
        [
          result.rank,
          `"${result.full_name}"`,
          result.email,
          result.final_score.toFixed(3),
          result.is_disqualified ? "Disqualified" : "Qualified",
          new Date(result.completed_at).toISOString(),
          result.violation_count,
        ].join(","),
      ),
    ].join("\n")

    const blob = new Blob([csvContent], { type: "text/csv" })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `quiz-results-${new Date().toISOString().split("T")[0]}.csv`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    window.URL.revokeObjectURL(url)
  }

  const getRankBadge = (rank: number, isDisqualified: boolean) => {
    if (isDisqualified) {
      return <Badge variant="destructive">DQ</Badge>
    }

    if (rank <= 4) {
      const colors = {
        1: "bg-yellow-500",
        2: "bg-gray-400",
        3: "bg-amber-600",
        4: "bg-blue-500",
      }
      return <Badge className={colors[rank as keyof typeof colors]}>{rank}</Badge>
    }

    return <Badge variant="outline">{rank}</Badge>
  }

  if (loading) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center py-8">
          <Loader2 className="h-8 w-8 animate-spin" />
          <span className="ml-2">Loading results...</span>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Trophy className="h-5 w-5" />
          Results Management
        </CardTitle>
        <CardDescription>View and manage quiz results and notifications</CardDescription>
      </CardHeader>
      <CardContent>
        {error && (
          <Alert variant="destructive" className="mb-4">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {success && (
          <Alert className="mb-4">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{success}</AlertDescription>
          </Alert>
        )}

        <div className="flex flex-col sm:flex-row gap-4 mb-6">
          <Button
            onClick={sendResultsNotifications}
            disabled={sendingNotifications || results.length === 0}
            className="flex items-center gap-2"
          >
            {sendingNotifications ? <Loader2 className="h-4 w-4 animate-spin" /> : <Mail className="h-4 w-4" />}
            Send Results Notifications
          </Button>

          <Button
            onClick={exportResults}
            variant="outline"
            disabled={results.length === 0}
            className="flex items-center gap-2 bg-transparent"
          >
            <Download className="h-4 w-4" />
            Export CSV
          </Button>

          <Button onClick={fetchResults} variant="outline">
            Refresh
          </Button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-2">
                <Trophy className="h-5 w-5 text-yellow-500" />
                <div>
                  <p className="text-sm text-muted-foreground">Winners</p>
                  <p className="text-2xl font-bold">
                    {results.filter((r) => r.rank <= 4 && !r.is_disqualified).length}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div>
                <p className="text-sm text-muted-foreground">Total Participants</p>
                <p className="text-2xl font-bold">{results.length}</p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div>
                <p className="text-sm text-muted-foreground">Disqualified</p>
                <p className="text-2xl font-bold">{results.filter((r) => r.is_disqualified).length}</p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div>
                <p className="text-sm text-muted-foreground">Bank Details</p>
                <p className="text-2xl font-bold">{results.filter((r) => r.has_bank_details).length}</p>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="border rounded-lg overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Rank</TableHead>
                <TableHead>Name</TableHead>
                <TableHead className="hidden sm:table-cell">Email</TableHead>
                <TableHead>Score</TableHead>
                <TableHead className="hidden md:table-cell">Violations</TableHead>
                <TableHead className="hidden lg:table-cell">Bank Details</TableHead>
                <TableHead className="hidden xl:table-cell">Completed</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {results.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                    No results available
                  </TableCell>
                </TableRow>
              ) : (
                results.map((result) => (
                  <TableRow key={result.id}>
                    <TableCell>{getRankBadge(result.rank, result.is_disqualified)}</TableCell>
                    <TableCell className="font-medium">{result.full_name}</TableCell>
                    <TableCell className="hidden sm:table-cell text-sm">{result.email}</TableCell>
                    <TableCell>{result.final_score.toFixed(3)}</TableCell>
                    <TableCell className="hidden md:table-cell">
                      {result.violation_count > 0 ? (
                        <Badge variant="destructive">{result.violation_count}</Badge>
                      ) : (
                        <Badge variant="outline">0</Badge>
                      )}
                    </TableCell>
                    <TableCell className="hidden lg:table-cell">
                      {result.rank <= 4 && !result.is_disqualified ? (
                        result.has_bank_details ? (
                          <Badge variant="default" className="bg-green-600">
                            Submitted
                          </Badge>
                        ) : (
                          <Badge variant="secondary">Pending</Badge>
                        )
                      ) : (
                        "-"
                      )}
                    </TableCell>
                    <TableCell className="hidden xl:table-cell text-sm">
                      {new Date(result.completed_at).toLocaleString()}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  )
}
