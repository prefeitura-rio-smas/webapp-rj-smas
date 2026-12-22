import { cookies } from "next/headers"
import { NextRequest, NextResponse } from "next/server"
import { getAuthDb, getSessionUser, SESSION_COOKIE } from "@/lib/auth-db"

function ensureAuditRestoreColumns(db: ReturnType<typeof getAuthDb>) {
  const cols = db.prepare("PRAGMA table_info(audit_log)").all() as Array<{ name: string }>
  if (!cols.some((c) => c.name === "restored_at")) {
    db.exec("ALTER TABLE audit_log ADD COLUMN restored_at INTEGER")
  }
  if (!cols.some((c) => c.name === "restored_by")) {
    db.exec("ALTER TABLE audit_log ADD COLUMN restored_by TEXT")
  }
}

export async function POST(request: NextRequest) {
  const cookieStore = await cookies()
  const user = getSessionUser(cookieStore.get(SESSION_COOKIE)?.value)
  if (!user) return NextResponse.json({ error: "Não autenticado." }, { status: 401 })
  if (user.email !== "gdados.smas@prefeitura.rio") {
    return NextResponse.json({ error: "Sem acesso à configuração." }, { status: 403 })
  }

  const body = (await request.json().catch(() => null)) as { auditId?: number } | null
  if (!body?.auditId) {
    return NextResponse.json({ error: "Registro de auditoria inválido." }, { status: 400 })
  }

  const db = getAuthDb()
  ensureAuditRestoreColumns(db)

  const target = db
    .prepare("SELECT id, after_json FROM audit_log WHERE id = ? AND entity = 'site_config'")
    .get(body.auditId) as { id: number; after_json: string } | undefined

  if (!target) {
    return NextResponse.json({ error: "Registro não encontrado." }, { status: 404 })
  }

  const now = Math.floor(Date.now() / 1000)

  db.prepare(`
    INSERT INTO site_config (key, value, updated_by, updated_at)
    VALUES ('site', ?, ?, ?)
    ON CONFLICT(key) DO UPDATE SET
      value = excluded.value,
      updated_by = excluded.updated_by,
      updated_at = excluded.updated_at
  `).run(target.after_json, user.email, now)

  db.prepare(`
    UPDATE audit_log
    SET restored_at = ?, restored_by = ?
    WHERE id = ?
  `).run(now, user.email, target.id)

  return NextResponse.json({ config: JSON.parse(target.after_json), restored_at: now, restored_by: user.email })
}
