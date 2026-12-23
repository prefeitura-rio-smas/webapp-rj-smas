import { cookies } from "next/headers"
import { NextResponse } from "next/server"
import { getSessionUser, SESSION_COOKIE } from "@/lib/auth-db"

export const dynamic = "force-dynamic"

export async function GET() {
  const cookieStore = await cookies()
  const token = cookieStore.get(SESSION_COOKIE)?.value
  const user = getSessionUser(token)
  if (!user) {
    return NextResponse.json({ error: "Não autenticado." }, { status: 401 })
  }
  return NextResponse.json(user)
}
