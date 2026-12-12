"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Loader2, Users, CheckCircle, DollarSign, TrendingUp, BarChart3 } from "lucide-react"
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Legend, ReferenceLine } from "recharts"

interface Program {
  id: string
  program_name: string
  school_name: string
}

interface AnalyticsData {
  overall: {
    total_participants: number
    completed_quizzes: number
    successful_payments: number
    average_score: number
  }
  programs: Array<{
    id: string
    program_name: string
    school_name: string
    participants: number
    completed: number
    avg_score: number
  }>
  trends: Array<{
    date: string
    registrations: number
  }>
  scoreDistribution: Array<{
    score_range: string
    count: number
  }>
}

export default function AnalyticsPage() {
  const [programs, setPrograms] = useState<Program[]>([])
  const [selectedProgram, setSelectedProgram] = useState<string>("all")
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetchPrograms()
  }, [])

  useEffect(() => {
    if (selectedProgram !== undefined) {
      fetchAnalytics()
    }
  }, [selectedProgram])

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

  const fetchAnalytics = async () => {
    try {
      setLoading(true)
      setError(null)
      const url =
        selectedProgram && selectedProgram !== "all"
          ? `/api/admin/analytics?program_id=${selectedProgram}`
          : "/api/admin/analytics"
      const response = await fetch(url)
      if (response.ok) {
        const data = await response.json()
        setAnalytics(data)
      } else {
        setError("Failed to load analytics")
      }
    } catch (error) {
      console.error("Failed to fetch analytics:", error)
      setError("Failed to load analytics")
    } finally {
      setLoading(false)
    }
  }

  if (loading && !analytics) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    )
  }

  if (error && !analytics) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-center">
          <p className="text-destructive mb-4">{error}</p>
          <button
            onClick={() => {
              setError(null)
              fetchAnalytics()
            }}
            className="text-accent hover:underline"
          >
            Try again
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6 px-4 sm:px-0">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold">Analytics Dashboard</h1>
          <p className="text-muted-foreground text-sm sm:text-base">Track performance and engagement metrics</p>
        </div>
        <Select value={selectedProgram} onValueChange={setSelectedProgram}>
          <SelectTrigger className="w-full sm:w-[250px]">
            <SelectValue placeholder="All Programs" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Programs</SelectItem>
            {programs.map((program) => (
              <SelectItem key={program.id} value={program.id.toString()}>
                {program.program_name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {analytics && (
        <>
          {/* Overview Stats - Responsive grid */}
          <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Participants</CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{analytics.overall.total_participants}</div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Completed Quizzes</CardTitle>
                <CheckCircle className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{analytics.overall.completed_quizzes}</div>
                <p className="text-xs text-muted-foreground">
                  {analytics.overall.total_participants > 0
                    ? Math.round((analytics.overall.completed_quizzes / analytics.overall.total_participants) * 100)
                    : 0}
                  % completion rate
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Successful Payments</CardTitle>
                <DollarSign className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{analytics.overall.successful_payments}</div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Average Score</CardTitle>
                <TrendingUp className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{Number(analytics.overall.average_score).toFixed(1)}%</div>
              </CardContent>
            </Card>
          </div>

          {/* Registration Trends - Column Chart with Arrows and Average Line */}
<Card className="overflow-hidden">
  <CardHeader className="bg-gradient-to-r from-primary/10 via-primary/5 to-transparent">
    <CardTitle className="text-lg sm:text-xl">Registration Trends (Last 30 Days)</CardTitle>
    <CardDescription>Daily registration counts with highest, lowest, and average indicators</CardDescription>
  </CardHeader>
  <CardContent className="pt-6">
    {analytics.trends.length > 0 ? (
      <ResponsiveContainer width="100%" height={320}>
        <BarChart
          data={analytics.trends}
          margin={{ top: 40, right: 40, left: 0, bottom: 0 }}
        >
          <defs>
            <linearGradient id="colorReg" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="hsl(var(--primary))" stopOpacity={0.6} />
              <stop offset="100%" stopColor="hsl(var(--primary))" stopOpacity={0.1} />
            </linearGradient>
          </defs>

          <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.2} />
          <XAxis
            dataKey="date"
            tickFormatter={(value) =>
              new Date(value).toLocaleDateString("en-US", {
                month: "short",
                day: "numeric",
              })
            }
            tick={{ fontSize: 12 }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
          <Tooltip
            cursor={{ fill: "rgba(0,0,0,0.05)" }}
            contentStyle={{
              backgroundColor: "hsl(var(--background))",
              borderRadius: "0.5rem",
              border: "1px solid hsl(var(--border))",
            }}
            labelFormatter={(value) =>
              new Date(value).toLocaleDateString("en-US", {
                month: "long",
                day: "numeric",
              })
            }
            formatter={(value: number) => [`${value} registrations`, ""]}
          />

          {/* Bar Columns */}
          <Bar
            dataKey="registrations"
            fill="url(#colorReg)"
            radius={[6, 6, 0, 0]}
            animationDuration={900}
          >
            {/* Add arrows for Highest and Lowest */}
            {analytics.trends.map((entry, index) => {
              const values = analytics.trends.map((d) => d.registrations)
              const max = Math.max(...values)
              const min = Math.min(...values)
              return (
                <text
                  key={`label-${index}`}
                  x={index * (100 / analytics.trends.length) + "%"}
                  y={entry.registrations === max ? 20 : entry.registrations === min ? 300 : -9999}
                  textAnchor="middle"
                  fill={
                    entry.registrations === max
                      ? "hsl(var(--primary))"
                      : entry.registrations === min
                      ? "hsl(var(--muted-foreground))"
                      : "transparent"
                  }
                  fontSize={12}
                  fontWeight={600}
                >
                  {entry.registrations === max
                    ? "↑ Highest"
                    : entry.registrations === min
                    ? "↓ Lowest"
                    : ""}
                </text>
              )
            })}
          </Bar>

          {/* Average Line */}
          <ReferenceLine
            y={
              analytics.trends.reduce((a, b) => a + b.registrations, 0) /
              analytics.trends.length
            }
            stroke="hsl(var(--primary))"
            strokeDasharray="5 5"
            label={{
              position: "right",
              value: "Average",
              fill: "hsl(var(--primary))",
              fontSize: 12,
            }}
          />
        </BarChart>
      </ResponsiveContainer>
    ) : (
      <p className="text-center text-sm text-muted-foreground">No registration data available.</p>
    )}
  </CardContent>
</Card>

          {/* Score Distribution - Responsive height */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg sm:text-xl">Score Distribution</CardTitle>
              <CardDescription>Performance breakdown by score range</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={analytics.scoreDistribution}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="score_range" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} />
                  <Tooltip formatter={(value: number) => [value, "Participants"]} />
                  <Bar dataKey="count" fill="hsl(var(--primary))" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Program Performance - Responsive layout */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg sm:text-xl">
                <BarChart3 className="h-5 w-5" />
                Program Performance
              </CardTitle>
              <CardDescription>Breakdown by quiz program</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4 overflow-x-auto">
                {Array.isArray(analytics.programs) &&
                  analytics.programs.map((program) => (
                    <div
                      key={program.id}
                      className="flex flex-col sm:flex-row sm:items-center sm:justify-between border-b pb-4 gap-4"
                    >
                      <div className="min-w-0">
                        <p className="font-medium truncate">{program.program_name}</p>
                        <p className="text-sm text-muted-foreground truncate">{program.school_name}</p>
                      </div>
                      <div className="flex gap-4 sm:gap-6 text-sm flex-wrap">
                        <div className="text-center">
                          <p className="font-bold">{program.participants}</p>
                          <p className="text-muted-foreground text-xs">Participants</p>
                        </div>
                        <div className="text-center">
                          <p className="font-bold">{program.completed}</p>
                          <p className="text-muted-foreground text-xs">Completed</p>
                        </div>
                        <div className="text-center">
                          <p className="font-bold">{Number(program.avg_score).toFixed(1)}%</p>
                          <p className="text-muted-foreground text-xs">Avg Score</p>
                        </div>
                      </div>
                    </div>
                  ))}
              </div>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  )
}
