import type React from "react"
import { AdminNav } from "@/components/admin-nav"
import { AdminHeader } from "@/components/admin-header"

export const dynamic = "force-dynamic"

export default function AdminDashboardLayout({ children }: { children: React.ReactNode }) {
  const navItems = [
    { href: "/admin/overview", label: "Overview", iconName: "LayoutDashboard" },
    { href: "/admin/programs", label: "Programs", iconName: "Settings" },
    { href: "/admin/questions", label: "Questions", iconName: "FileQuestion" },
    { href: "/admin/participants", label: "Participants", iconName: "Users" },
    { href: "/admin/results", label: "Results", iconName: "Trophy" },
    { href: "/admin/analytics", label: "Analytics", iconName: "BarChart3" },
  ]

  return (
    <div className="min-h-screen bg-background">
      <AdminHeader />
      <div className="flex">
        <AdminNav items={navItems} />
        <main className="flex-1 p-4 md:p-6">{children}</main>
      </div>
    </div>
  )
}
