import { NextResponse } from "next/server"
import { ensurePanelClicksTable, getAuthDb } from "@/lib/auth-db"

export async function POST(request: Request) {
  try {
    const body = (await request.json().catch(() => null)) as {
      title?: unknown
      href?: unknown
      external?: unknown
      sourcePath?: unknown
    } | null

    if (!body?.external) {
      return NextResponse.json({ ok: true, skipped: true })
    }

    const rawHref = typeof body.href === "string" ? body.href.trim() : ""
    if (!rawHref) {
      return NextResponse.json({ error: "Link ausente." }, { status: 400 })
    }

    const rawTitle = typeof body.title === "string" ? body.title.trim() : rawHref
    const rawSourcePath = typeof body.sourcePath === "string" ? body.sourcePath.trim() : ""
    const href = rawHref.slice(0, 1000)
    const title = (rawTitle || href).slice(0, 200)
    const sourcePath = rawSourcePath ? rawSourcePath.slice(0, 300) : null
    const now = Math.floor(Date.now() / 1000)

    const db = getAuthDb()
    ensurePanelClicksTable(db)
    db.prepare(
      "INSERT INTO panel_clicks (target_key, title, href, source_path, external, clicked_at) VALUES (?, ?, ?, ?, 1, ?)",
    ).run(href, title, href, sourcePath, now)

    return NextResponse.json({ ok: true })
  } catch {
    return NextResponse.json({ error: "Não foi possível registrar o clique." }, { status: 500 })
  }
}
