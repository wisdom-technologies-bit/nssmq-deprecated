import { AdminLogin } from "@/components/admin-login"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Shield, GraduationCap } from "lucide-react"

export const dynamic = "force-dynamic"

export default function AdminLoginPage() {
  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-2 mb-4">
            <GraduationCap className="h-8 w-8 text-accent" />
            <span className="text-2xl font-bold">Wisdom Care Foundation</span>
          </div>
          <h1 className="text-xl font-semibold mb-2">Admin Portal</h1>
          <p className="text-muted-foreground">Scholarship Competition Management</p>
        </div>

        <Card>
          <CardHeader className="text-center">
            <CardTitle className="flex items-center justify-center gap-2">
              <Shield className="h-5 w-5 text-accent" />
              Secure Login
            </CardTitle>
            <CardDescription>Enter your admin credentials to access the dashboard</CardDescription>
          </CardHeader>
          <CardContent>
            <AdminLogin />
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
