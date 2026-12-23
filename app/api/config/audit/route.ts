import { cookies } from "next/headers"
import { NextResponse } from "next/server"
import { getAuthDb, getSessionUser, isConfigAdmin, SESSION_COOKIE } from "@/lib/auth-db"

export const dynamic = "force-dynamic"

export async function GET() {
  const cookieStore = await cookies()
  const user = getSessionUser(cookieStore.get(SESSION_COOKIE)?.value)
  if (!user) return NextResponse.json({ error: "Não autenticado." }, { status: 401 })
  if (!isConfigAdmin(user)) {
    return NextResponse.json({ error: "Sem acesso à configuração." }, { status: 403 })
  }

  const db = getAuthDb()
  const cols = db.prepare("PRAGMA table_info(audit_log)").all() as Array<{ name: string }>
  if (!cols.some((c) => c.name === "restored_at")) {
    db.exec("ALTER TABLE audit_log ADD COLUMN restored_at INTEGER")
  }
  if (!cols.some((c) => c.name === "restored_by")) {
    db.exec("ALTER TABLE audit_log ADD COLUMN restored_by TEXT")
  }

  const rows = db.prepare(`
    SELECT id, action, entity, entity_id, actor_email, before_json, after_json, created_at, restored_at, restored_by
    FROM audit_log
    WHERE entity = 'site_config'
    ORDER BY created_at DESC, id DESC
    LIMIT 100
  `).all()
  return NextResponse.json(rows)
}
