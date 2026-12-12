"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import { LayoutDashboard, FileQuestion, Users, Trophy, Settings, BarChart3, Menu, X } from "lucide-react"
import { useState } from "react"
import { Button } from "@/components/ui/button"

interface NavItem {
  href: string
  label: string
  iconName: string
}

interface AdminNavProps {
  items: NavItem[]
}

const iconMap = {
  LayoutDashboard,
  FileQuestion,
  Users,
  Trophy,
  Settings,
  BarChart3,
}

export function AdminNav({ items }: AdminNavProps) {
  const pathname = usePathname()
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)

  return (
    <>
      <Button
        variant="outline"
        size="icon"
        className="fixed bottom-4 right-4 z-50 md:hidden shadow-lg bg-transparent"
        onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
      >
        {isMobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
      </Button>

      {isMobileMenuOpen && (
        <div
          className="fixed inset-0 bg-background/80 backdrop-blur-sm z-40 md:hidden"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}

      <aside
        className={cn(
          "w-64 border-r border-border bg-card/30 min-h-[calc(100vh-73px)] transition-transform duration-300 ease-in-out z-40",
          "md:sticky md:top-[73px] md:translate-x-0",
          "fixed top-[73px] left-0",
          isMobileMenuOpen ? "translate-x-0" : "-translate-x-full",
        )}
      >
        <nav className="p-4 space-y-2">
          {items.map((item) => {
            const Icon = iconMap[item.iconName as keyof typeof iconMap]
            const isActive = pathname === item.href

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setIsMobileMenuOpen(false)}
                className={cn(
                  "flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200",
                  "hover:bg-accent/10 hover:text-accent",
                  isActive ? "bg-accent text-accent-foreground shadow-sm" : "text-muted-foreground",
                )}
              >
                <Icon className="h-5 w-5" />
                <span className="font-medium">{item.label}</span>
              </Link>
            )
          })}
        </nav>
      </aside>
    </>
  )
}
