import { cookies } from "next/headers"
import { NextResponse } from "next/server"
import { revokeSession, SESSION_COOKIE } from "@/lib/auth-db"

export async function POST() {
  const cookieStore = await cookies()
  const token = cookieStore.get(SESSION_COOKIE)?.value
  revokeSession(token)
  cookieStore.set(SESSION_COOKIE, "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 0,
    path: "/",
  })
  return new NextResponse(null, { status: 204 })
}
