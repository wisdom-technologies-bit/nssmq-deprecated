import { NextResponse } from "next/server"
import type { NextRequest } from "next/server"
import { jwtVerify } from "jose"

const JWT_SECRET = new TextEncoder().encode(process.env.JWT_SECRET || "")

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl
  console.log("[v0] Middleware checking path:", pathname)

  // 🧠 Skip middleware entirely for API routes and static assets
  if (
    pathname.startsWith("/api") ||
    pathname.startsWith("/_next") ||
    pathname.startsWith("/static") ||
    pathname.startsWith("/favicon")
  ) {
    return NextResponse.next()
  }
  if (pathname.includes("/admin/api")) return NextResponse.next()

  if (pathname.startsWith("/admin")) {
    if (pathname === "/admin/login" || pathname === "/admin/login/") {
      return NextResponse.next()
    }

    // Protect all other admin routes
    const token = request.cookies.get("admin-token")?.value
    console.log("[v0] Token found:", !!token)

    if (!token) {
      console.log("[v0] No token, redirecting to login page")
      return NextResponse.redirect(new URL("/admin/login", request.url))
    }

    try {
      if (!process.env.JWT_SECRET) {
        console.error("[v0] JWT_SECRET is missing in environment variables")
        return NextResponse.redirect(new URL("/admin/login", request.url))
      }

      const verified = await jwtVerify(token, JWT_SECRET)
      console.log("[v0] Token verified successfully for:", verified.payload.email)
      return NextResponse.next()
    } catch (error) {
      console.error("[v0] Token verification failed:", error)
      const response = NextResponse.redirect(new URL("/admin/login", request.url))
      response.cookies.delete("admin-token")
      return response
    }
  }

  return NextResponse.next()
}

// ✅ Only match /admin pages, not /api routes
export const config = {
  matcher: ["/admin/:path*"],
}
