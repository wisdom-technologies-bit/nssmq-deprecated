import { neon } from "@neondatabase/serverless"

if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL environment variable is not set")
}

export const sql = neon(process.env.DATABASE_URL)

// Database utility functions
export async function executeQuery(query: string, params: any[] = []) {
  try {
    const result = await sql(query, params)
    return result
  } catch (error) {
    console.error("Database query error:", error)
    throw error
  }
}

// Generate cryptographically secure participation ID (32 characters)
export function generateParticipationId(): string {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789"
  let result = ""
  const array = new Uint8Array(32)
  crypto.getRandomValues(array)

  for (let i = 0; i < 32; i++) {
    result += chars[array[i] % chars.length]
  }
  return result
}

// Generate 6-character user ID with collision checking
export async function generateUniqueUserId(): Promise<string> {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789"
  let attempts = 0
  const maxAttempts = 100

  while (attempts < maxAttempts) {
    let userId = ""
    const array = new Uint8Array(6)
    crypto.getRandomValues(array)

    for (let i = 0; i < 6; i++) {
      userId += chars[array[i] % chars.length]
    }

    // Check if this user_id already exists
    const existing = await sql`
      SELECT id FROM participants WHERE user_id = ${userId} LIMIT 1
    `

    if (existing.length === 0) {
      return userId
    }

    attempts++
  }

  throw new Error("Unable to generate unique user ID after maximum attempts")
}

// Generate cryptographically secure ID (16 characters)
export function generateSecureId(): string {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789"
  let result = ""
  const array = new Uint8Array(16)
  crypto.getRandomValues(array)

  for (let i = 0; i < 16; i++) {
    result += chars[array[i] % chars.length]
  }
  return result
}

// Calculate quiz score with precise 3-decimal accuracy
export function calculateQuizScore(
  correctStandard: number,
  correctHard: number,
): { rawPoints: number; percentage: number } {
  const standardPoints = correctStandard * 3.99
  const hardPoints = correctHard * 4.5
  const rawPoints = standardPoints + hardPoints
  const maxRawPoints = 27 * 3.99 + 3 * 4.5 // 107.73
  const percentage = (rawPoints / maxRawPoints) * 100

  return {
    rawPoints: Math.round(rawPoints * 1000) / 1000, // 3 decimal places
    percentage: Math.round(percentage * 1000) / 1000, // 3 decimal places
  }
}
