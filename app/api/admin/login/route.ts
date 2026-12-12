import { type NextRequest, NextResponse } from "next/server"
import { authenticateAdmin, createAdminUser } from "@/lib/auth"
import { cookies } from "next/headers"
import jwt from "jsonwebtoken"

export async function POST(request: NextRequest) {
  try {
    const { email, password } = await request.json()

    console.log("[v0] Login attempt for:", email)

    if (!email || !password) {
      return NextResponse.json({ error: "Email and password are required" }, { status: 400 })
    }

    // For the default admin user, create if doesn't exist
    if (email === "care@wisdomdigitaltech.com" && password === "1a2B3c$d") {
      try {
        await createAdminUser(email, password)
        console.log("[v0] Default admin user created/updated")
      } catch (error) {
        console.log("[v0] Admin user might already exist")
      }
    }

    const isAuthenticated = await authenticateAdmin(email, password)
    console.log("[v0] Authentication result:", isAuthenticated)

    if (!isAuthenticated) {
      return NextResponse.json({ error: "Invalid credentials" }, { status: 401 })
    }

    const jwtSecret = process.env.JWT_SECRET
    if (!jwtSecret) {
      console.error("[v0] JWT_SECRET is not set!")
      return NextResponse.json({ error: "Server configuration error" }, { status: 500 })
    }

    // Create JWT token
    const token = jwt.sign({ email, role: "admin" }, jwtSecret, { expiresIn: "24h" })
    console.log("[v0] Token created successfully")

    // ✅ Create a response and attach cookie correctly
const response = NextResponse.json({ success: true })
response.cookies.set("admin-token", token, {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax",
  maxAge: 24 * 60 * 60, // 24 hours
  path: "/", // Make sure middleware can read this
})

console.log("[v0] Cookie attached to response successfully")
return response
  } catch (error) {
    console.error("[v0] Admin login error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
