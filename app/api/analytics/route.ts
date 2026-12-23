import { cookies } from "next/headers"
import { NextResponse } from "next/server"
import { ensurePanelClicksTable, getAuthDb, getSessionUser, isConfigAdmin, SESSION_COOKIE } from "@/lib/auth-db"
import type { SiteConfig } from "@/lib/site-config"

export const dynamic = "force-dynamic"

function formatLocalDay(date: Date): string {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, "0")
  const d = String(date.getDate()).padStart(2, "0")
  return `${y}-${m}-${d}`
}

function buildPanelLookup(config: SiteConfig | null) {
  const routeToPanel = new Map<string, string>()
  const hrefToPanel = new Map<string, string>()

  routeToPanel.set("/", "Página Inicial")
  if (!config) return { routeToPanel, hrefToPanel }

  for (const section of config.sections ?? []) {
    if (section.href) routeToPanel.set(section.href, section.title)
    for (const item of section.items ?? []) {
      if (item.external && item.href) {
        hrefToPanel.set(item.href.trim(), section.title)
      }
    }
  }

  for (const page of config.pages ?? []) {
    if (page.route) routeToPanel.set(page.route, page.title)
    for (const item of page.items ?? []) {
      if (item.href && item.targetType !== "page") {
        hrefToPanel.set(item.href.trim(), page.title)
      }
      for (const sub of item.subLinks ?? []) {
        if (sub.href) {
          hrefToPanel.set(sub.href.trim(), page.title)
        }
      }
    }
  }

  for (const shared of config.sharedItems ?? []) {
    if (shared.href && shared.external) {
      hrefToPanel.set(shared.href.trim(), "Recursos globais")
    }
  }

  return { routeToPanel, hrefToPanel }
}

export async function GET(request: Request) {
  const cookieStore = await cookies()
  const user = getSessionUser(cookieStore.get(SESSION_COOKIE)?.value)
  if (!user) return NextResponse.json({ error: "Não autenticado." }, { status: 401 })
  if (!isConfigAdmin(user)) {
    return NextResponse.json({ error: "Sem acesso às métricas." }, { status: 403 })
  }

  const { searchParams } = new URL(request.url)
  const rawPeriod = searchParams.get("period")
  const period =
    rawPeriod === "7d" || rawPeriod === "all" || rawPeriod === "custom" ? rawPeriod : "30d"

  const now = Math.floor(Date.now() / 1000)
  let since =
    period === "7d"
      ? now - 7 * 86400
      : period === "30d"
        ? now - 30 * 86400
        : 0
  let until = now

  if (period === "custom") {
    const fromParam = searchParams.get("from")?.trim() ?? ""
    const toParam = searchParams.get("to")?.trim() ?? ""
    if (/^\d{4}-\d{2}-\d{2}$/.test(fromParam)) {
      const startMs = new Date(`${fromParam}T00:00:00`).getTime()
      const endDateStr = /^\d{4}-\d{2}-\d{2}$/.test(toParam) && toParam >= fromParam ? toParam : fromParam
      const endMs = new Date(`${endDateStr}T23:59:59`).getTime()
      if (!Number.isNaN(startMs) && !Number.isNaN(endMs)) {
        since = Math.floor(startMs / 1000)
        until = Math.floor(endMs / 1000)
      }
    }
  }

  const db = getAuthDb()
  ensurePanelClicksTable(db)

  const configRow = db.prepare("SELECT value FROM site_config WHERE key = 'site'").get() as
    | { value: string }
    | undefined
  let parsedConfig: SiteConfig | null = null
  if (configRow?.value) {
    try {
      parsedConfig = JSON.parse(configRow.value) as SiteConfig
    } catch {
      parsedConfig = null
    }
  }
  const { routeToPanel, hrefToPanel } = buildPanelLookup(parsedConfig)

  const rawRows = db
    .prepare(
      `SELECT target_key as targetKey, title, href, source_path as sourcePath, clicked_at as clickedAt
       FROM panel_clicks
       WHERE clicked_at >= ? AND clicked_at <= ? AND external = 1
       ORDER BY clicked_at DESC`,
    )
    .all(since, until) as Array<{
    targetKey: string
    title: string
    href: string
    sourcePath: string | null
    clickedAt: number
  }>

  const linkMap = new Map<
    string,
    { targetKey: string; title: string; href: string; panelTitle: string; clicks: number; lastClickedAt: number }
  >()
  const panelMap = new Map<string, { panelTitle: string; clicks: number; uniqueLinks: Set<string>; lastClickedAt: number }>()

  for (const row of rawRows) {
    const panelTitle =
      (row.sourcePath && routeToPanel.get(row.sourcePath)) ||
      hrefToPanel.get(row.href.trim()) ||
      (row.sourcePath ? row.sourcePath : "Outros painéis")

    const existingLink = linkMap.get(row.targetKey)
    if (existingLink) {
      existingLink.clicks += 1
      if (row.clickedAt > existingLink.lastClickedAt) {
        existingLink.lastClickedAt = row.clickedAt
        existingLink.title = row.title
      }
    } else {
      linkMap.set(row.targetKey, {
        targetKey: row.targetKey,
        title: row.title,
        href: row.href,
        panelTitle,
        clicks: 1,
        lastClickedAt: row.clickedAt,
      })
    }

    const existingPanel = panelMap.get(panelTitle)
    if (existingPanel) {
      existingPanel.clicks += 1
      existingPanel.uniqueLinks.add(row.targetKey)
      if (row.clickedAt > existingPanel.lastClickedAt) {
        existingPanel.lastClickedAt = row.clickedAt
      }
    } else {
      panelMap.set(panelTitle, {
        panelTitle,
        clicks: 1,
        uniqueLinks: new Set([row.targetKey]),
        lastClickedAt: row.clickedAt,
      })
    }
  }

  const topLinks = Array.from(linkMap.values())
    .sort((a, b) => b.clicks - a.clicks || b.lastClickedAt - a.lastClickedAt)
    .slice(0, 50)

  const byPanel = Array.from(panelMap.values())
    .map((p) => ({
      panelTitle: p.panelTitle,
      clicks: p.clicks,
      uniqueLinks: p.uniqueLinks.size,
      lastClickedAt: p.lastClickedAt,
    }))
    .sort((a, b) => b.clicks - a.clicks || b.lastClickedAt - a.lastClickedAt)

  const fourteenDaysAgo = now - 13 * 86400
  const rawDaily = db
    .prepare(
      `SELECT date(clicked_at, 'unixepoch', 'localtime') as day, COUNT(*) as clicks
       FROM panel_clicks
       WHERE clicked_at >= ? AND external = 1
       GROUP BY day
       ORDER BY day ASC`,
    )
    .all(fourteenDaysAgo) as Array<{ day: string; clicks: number }>

  const dailyMap = new Map(rawDaily.map((r) => [r.day, r.clicks]))
  const dailySeries: Array<{ date: string; label: string; clicks: number }> = []
  const today = new Date()
  for (let i = 13; i >= 0; i--) {
    const d = new Date(today)
    d.setDate(today.getDate() - i)
    const key = formatLocalDay(d)
    const label = `${String(d.getDate()).padStart(2, "0")}/${String(d.getMonth() + 1).padStart(2, "0")}`
    dailySeries.push({ date: key, label, clicks: dailyMap.get(key) ?? 0 })
  }

  return NextResponse.json({
    period,
    totalClicks: rawRows.length,
    uniqueLinks: linkMap.size,
    byPanel,
    topLinks,
    dailySeries,
  })
}

export async function DELETE() {
  const cookieStore = await cookies()
  const user = getSessionUser(cookieStore.get(SESSION_COOKIE)?.value)
  if (!user) return NextResponse.json({ error: "Não autenticado." }, { status: 401 })
  if (!isConfigAdmin(user)) {
    return NextResponse.json({ error: "Sem acesso às métricas." }, { status: 403 })
  }

  try {
    const db = getAuthDb()
    ensurePanelClicksTable(db)
    db.prepare("DELETE FROM panel_clicks").run()
    return NextResponse.json({ ok: true })
  } catch {
    return NextResponse.json({ error: "Não foi possível zerar as métricas." }, { status: 500 })
  }
}
