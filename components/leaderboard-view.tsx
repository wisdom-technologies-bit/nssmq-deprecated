"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Trophy, Medal, Award, Eye, Clock, Users } from "lucide-react"
import Link from "next/link"

interface LeaderboardEntry {
  rank: number
  user_id: string
  full_name: string
  score: number
  raw_points: number
  submitted_at: string
  time_taken: number
  is_tied: boolean
  tie_group: number | null
}

interface LeaderboardStats {
  totalParticipants: number
  completedQuizzes: number
  averageScore: number
  highestScore: number
}

interface LeaderboardViewProps {
  schoolName: string
}

export function LeaderboardView({ schoolName }: LeaderboardViewProps) {
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([])
  const [stats, setStats] = useState<LeaderboardStats | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState("")

  useEffect(() => {
    fetchLeaderboard()
  }, [schoolName])

  const fetchLeaderboard = async () => {
    try {
      const response = await fetch(`/api/quiz/${schoolName}/leaderboard`)
      if (!response.ok) {
        throw new Error("Failed to fetch leaderboard")
      }

      const data = await response.json()
      setLeaderboard(data.leaderboard)
      setStats(data.stats)
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred")
    } finally {
      setIsLoading(false)
    }
  }

  const getRankIcon = (rank: number) => {
    switch (rank) {
      case 1:
        return <Trophy className="h-5 w-5 text-yellow-500" />
      case 2:
        return <Medal className="h-5 w-5 text-gray-400" />
      case 3:
        return <Award className="h-5 w-5 text-amber-600" />
      case 4:
        return <Award className="h-5 w-5 text-blue-500" />
      default:
        return <span className="text-muted-foreground font-medium">{rank}</span>
    }
  }

  const getRankBadge = (rank: number, isTied: boolean) => {
    if (rank <= 4) {
      const colors = {
        1: "bg-yellow-500 text-yellow-50",
        2: "bg-gray-400 text-gray-50",
        3: "bg-amber-600 text-amber-50",
        4: "bg-blue-500 text-blue-50",
      }
      return (
        <Badge className={colors[rank as keyof typeof colors]}>
          {isTied ? `T-${rank}` : `${rank}${rank === 1 ? "st" : rank === 2 ? "nd" : rank === 3 ? "rd" : "th"}`}
        </Badge>
      )
    }
    return <Badge variant="outline">{isTied ? `T-${rank}` : rank}</Badge>
  }

  const formatTime = (seconds: number) => {
    const minutes = Math.floor(seconds / 60)
    const remainingSeconds = seconds % 60
    return `${minutes}:${remainingSeconds.toString().padStart(2, "0")}`
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    })
  }

  if (isLoading) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center py-12">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-accent mx-auto mb-4" />
            <p className="text-muted-foreground">Loading leaderboard...</p>
          </div>
        </CardContent>
      </Card>
    )
  }

  if (error) {
    return (
      <Card>
        <CardContent className="text-center py-12">
          <p className="text-destructive mb-4">{error}</p>
          <Button onClick={fetchLeaderboard} variant="outline">
            Try Again
          </Button>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      {/* Statistics */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium flex items-center gap-2">
                <Users className="h-4 w-4" />
                Total Participants
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalParticipants}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium flex items-center gap-2">
                <Clock className="h-4 w-4" />
                Completed Quizzes
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.completedQuizzes}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">Average Score</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.averageScore.toFixed(3)}%</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">Highest Score</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-accent">{stats.highestScore.toFixed(3)}%</div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Leaderboard Table */}
      <Card>
        <CardHeader>
          <CardTitle>Competition Rankings</CardTitle>
          <CardDescription>
            Ranked by score with 3-decimal precision. Click "View Result" to see detailed breakdown.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {leaderboard.length === 0 ? (
            <div className="text-center py-12">
              <Trophy className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">No Results Yet</h3>
              <p className="text-muted-foreground">
                Quiz results will appear here once participants complete the competition.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-16">Rank</TableHead>
                    <TableHead>Participant</TableHead>
                    <TableHead className="text-right">Score</TableHead>
                    <TableHead className="text-right">Raw Points</TableHead>
                    <TableHead>Submitted</TableHead>
                    <TableHead className="text-right">Time</TableHead>
                    <TableHead className="w-24">Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {leaderboard.map((entry) => (
                    <TableRow key={entry.user_id} className={entry.rank <= 4 ? "bg-accent/5 border-accent/20" : ""}>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          {getRankIcon(entry.rank)}
                          {getRankBadge(entry.rank, entry.is_tied)}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div>
                          <div className="font-medium">{entry.full_name}</div>
                          <div className="text-sm text-muted-foreground font-mono">ID: {entry.user_id}</div>
                        </div>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="font-mono text-lg font-bold">{entry.score.toFixed(3)}%</div>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="font-mono">{entry.raw_points.toFixed(3)} / 107.73</div>
                      </TableCell>
                      <TableCell>
                        <div className="text-sm">{formatDate(entry.submitted_at)}</div>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="font-mono text-sm">{formatTime(entry.time_taken)}</div>
                      </TableCell>
                      <TableCell>
                        <Button variant="ghost" size="sm" asChild>
                          <Link href={`/quiz/${schoolName}/results/${entry.user_id}`}>
                            <Eye className="h-4 w-4" />
                          </Link>
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Tie Information */}
      {leaderboard.some((entry) => entry.is_tied && entry.rank <= 4) && (
        <Card className="border-warning/20 bg-warning/5">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-warning">
              <Trophy className="h-5 w-5" />
              Tie Detected in Top 4
            </CardTitle>
            <CardDescription>
              Tied participants in the top 4 positions may be invited to a Round 2 competition to determine final
              rankings.
            </CardDescription>
          </CardHeader>
        </Card>
      )}
    </div>
  )
}
