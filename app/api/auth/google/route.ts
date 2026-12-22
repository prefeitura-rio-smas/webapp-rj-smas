import { OAuth2Client } from "google-auth-library"
import { NextRequest, NextResponse } from "next/server"
import { cookies } from "next/headers"
import { createSession, ensureUser, SESSION_COOKIE, SESSION_TTL_SECONDS } from "@/lib/auth-db"

export async function POST(request: NextRequest) {
  const clientId = process.env.GOOGLE_CLIENT_ID
  if (!clientId) {
    return NextResponse.json({ error: "Login institucional nao configurado." }, { status: 503 })
  }

  const body = await request.json().catch(() => null) as { credential?: string } | null
  const credential = body?.credential
  if (!credential || credential.length > 4096) {
    return NextResponse.json({ error: "Credencial invalida." }, { status: 400 })
  }

  try {
    const ticket = await new OAuth2Client(clientId).verifyIdToken({
      idToken: credential,
      audience: clientId,
    })
    const payload = ticket.getPayload()
    if (!payload?.email || !payload.email_verified) {
      return NextResponse.json({ error: "E-mail nao verificado pelo Google." }, { status: 403 })
    }

    const email = payload.email.trim().toLowerCase()
    if (!email.endsWith("@prefeitura.rio")) {
      return NextResponse.json({ error: "Use sua conta institucional @prefeitura.rio." }, { status: 403 })
    }

    const configuredWhitelist = (process.env.SMAS_CONFIG_EMAILS ?? "gdados.smas@prefeitura.rio")
      .split(",")
      .map((item) => item.trim().toLowerCase())
      .filter(Boolean)
    if (!configuredWhitelist.includes(email)) {
      return NextResponse.json({ error: "Esta conta nao possui acesso a configuracao." }, { status: 403 })
    }

    const user = ensureUser(email, payload.name)
    if (!user || !user.active) {
      return NextResponse.json({ error: "Conta inativa." }, { status: 403 })
    }

    const session = createSession(user.id)
    const cookieStore = await cookies()
    cookieStore.set(SESSION_COOKIE, session.token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
    })

    return NextResponse.json({ email: user.email, name: user.name, role: user.role })
  } catch {
    return NextResponse.json({ error: "Nao foi possivel validar o login do Google." }, { status: 401 })
  }
}
