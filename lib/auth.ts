import bcrypt from "bcryptjs"
import { sql } from "./database"
import { SignJWT, jwtVerify } from "jose"
import type { NextRequest } from "next/server"

const JWT_SECRET = new TextEncoder().encode(process.env.JWT_SECRET || "")

// Only the async functions that are directly called from client components need "use server"

export async function hashPassword(password: string): Promise<string> {
  const saltRounds = 12
  return await bcrypt.hash(password, saltRounds)
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return await bcrypt.compare(password, hash)
}

export async function authenticateAdmin(email: string, password: string): Promise<boolean> {
  try {
    const result = await sql`
      SELECT password_hash FROM admin_users WHERE email = ${email} LIMIT 1
    `

    if (result.length === 0) {
      return false
    }

    return await verifyPassword(password, result[0].password_hash)
  } catch (error) {
    console.error("Admin authentication error:", error)
    return false
  }
}

export async function createAdminUser(email: string, password: string): Promise<void> {
  const passwordHash = await hashPassword(password)

  await sql`
    INSERT INTO admin_users (email, password_hash)
    VALUES (${email}, ${passwordHash})
    ON CONFLICT (email) DO UPDATE SET
      password_hash = ${passwordHash},
      updated_at = CURRENT_TIMESTAMP
  `
}

export async function verifyAdminToken(request: NextRequest): Promise<{ email: string } | null> {
  try {
    const token = request.cookies.get("admin-token")?.value

    if (!token) {
      return null
    }

    const verified = await jwtVerify(token, JWT_SECRET)
    const decoded = verified.payload as { email: string }

    // Verify admin still exists in database
    const result = await sql`
      SELECT email FROM admin_users WHERE email = ${decoded.email} LIMIT 1
    `

    if (result.length === 0) {
      return null
    }

    return { email: decoded.email }
  } catch (error) {
    console.error("Token verification error:", error)
    return null
  }
}

export async function generateAdminToken(email: string): Promise<string> {
  const token = await new SignJWT({ email })
    .setProtectedHeader({ alg: "HS256" })
    .setExpirationTime("24h")
    .sign(JWT_SECRET)

  return token
}
