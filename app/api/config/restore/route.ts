import { cookies } from "next/headers"
import { NextRequest, NextResponse } from "next/server"
import { getAuthDb, getSessionUser, isConfigAdmin, SESSION_COOKIE } from "@/lib/auth-db"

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
  if (!isConfigAdmin(user)) {
    return NextResponse.json({ error: "Sem acesso à configuração." }, { status: 403 })
  }

  const body = (await request.json().catch(() => null)) as { auditId?: number; target?: "before" | "after" } | null
  if (!body?.auditId) {
    return NextResponse.json({ error: "Registro de auditoria inválido." }, { status: 400 })
  }

  const db = getAuthDb()
  ensureAuditRestoreColumns(db)

  const row = db
    .prepare("SELECT id, before_json, after_json FROM audit_log WHERE id = ? AND entity = 'site_config'")
    .get(body.auditId) as { id: number; before_json: string | null; after_json: string } | undefined

  if (!row) {
    return NextResponse.json({ error: "Registro não encontrado." }, { status: 404 })
  }

  const useBefore = body.target !== "after" && Boolean(row.before_json)
  const targetJson = useBefore ? (row.before_json as string) : row.after_json
  let parsedTarget: unknown
  try {
    parsedTarget = JSON.parse(targetJson)
  } catch {
    return NextResponse.json({ error: "Versão selecionada está corrompida." }, { status: 422 })
  }

  const now = Math.floor(Date.now() / 1000)

  db.exec("BEGIN")
  try {
    db.prepare(`
      INSERT INTO site_config (key, value, updated_by, updated_at)
      VALUES ('site', ?, ?, ?)
      ON CONFLICT(key) DO UPDATE SET
        value = excluded.value,
        updated_by = excluded.updated_by,
        updated_at = excluded.updated_at
    `).run(targetJson, user.email, now)

    db.prepare(`
      UPDATE audit_log
      SET restored_at = ?, restored_by = ?
      WHERE id = ?
    `).run(now, user.email, row.id)

    db.exec("COMMIT")
  } catch {
    try {
      db.exec("ROLLBACK")
    } catch {}
    return NextResponse.json({ error: "Não foi possível restaurar a versão." }, { status: 500 })
  }

  return NextResponse.json({
    config: parsedTarget,
    restored_at: now,
    restored_by: user.email,
    restored_target: useBefore ? "before" : "after",
  })
}
