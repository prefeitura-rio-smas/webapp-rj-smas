import { cookies } from "next/headers"
import { NextResponse } from "next/server"
import { getAuthDb, getSessionUser, SESSION_COOKIE } from "@/lib/auth-db"

export async function GET() {
  const cookieStore = await cookies()
  const user = getSessionUser(cookieStore.get(SESSION_COOKIE)?.value)
  if (!user || user.email !== "gdados.smas@prefeitura.rio") {
    return NextResponse.json({ error: "Sem acesso à configuração." }, { status: 403 })
  }

  const rows = getAuthDb().prepare(`
    SELECT id, action, entity, entity_id, actor_email, before_json, after_json, created_at
    FROM audit_log
    WHERE entity = 'site_config'
    ORDER BY created_at DESC, id DESC
    LIMIT 100
  `).all()
  return NextResponse.json(rows)
}
