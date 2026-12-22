"use client"

import { useCallback, useEffect, useMemo, useState } from "react"
import { BarChart3, ExternalLink, Layers, MousePointerClick, RefreshCw, Search, Trash2, TrendingUp } from "lucide-react"

interface TopLinkStat {
  targetKey: string
  title: string
  href: string
  panelTitle: string
  clicks: number
  lastClickedAt: number
}

interface PanelBreakdownStat {
  panelTitle: string
  clicks: number
  uniqueLinks: number
  lastClickedAt: number
}

interface DailySeriesPoint {
  date: string
  label: string
  clicks: number
}

interface AnalyticsResponse {
  period: "7d" | "30d" | "all"
  totalClicks: number
  uniqueLinks: number
  byPanel: PanelBreakdownStat[]
  topLinks: TopLinkStat[]
  dailySeries: DailySeriesPoint[]
}

export function AnalyticsPanel() {
  const [period, setPeriod] = useState<"7d" | "30d" | "all">("30d")
  const [data, setData] = useState<AnalyticsResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const [query, setQuery] = useState("")
  const [confirmClear, setConfirmClear] = useState(false)
  const [clearing, setClearing] = useState(false)

  const loadAnalytics = useCallback(async (targetPeriod: "7d" | "30d" | "all") => {
    setLoading(true)
    try {
      const res = await fetch(`/api/analytics?period=${targetPeriod}`, { cache: "no-store" })
      if (!res.ok) return
      const json = (await res.json()) as AnalyticsResponse
      setData(json)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void loadAnalytics(period)
  }, [period, loadAnalytics])

  const filteredLinks = useMemo(() => {
    if (!data) return []
    const q = query.trim().toLowerCase()
    if (!q) return data.topLinks
    return data.topLinks.filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        item.href.toLowerCase().includes(q) ||
        item.panelTitle.toLowerCase().includes(q),
    )
  }, [data, query])

  const maxDaily = useMemo(() => {
    if (!data || data.dailySeries.length === 0) return 1
    return Math.max(1, ...data.dailySeries.map((d) => d.clicks))
  }, [data])

  const maxPanelClicks = useMemo(() => {
    if (!data || data.byPanel.length === 0) return 1
    return Math.max(1, data.byPanel[0]?.clicks ?? 1)
  }, [data])

  const maxLinkClicks = useMemo(() => {
    if (!data || data.topLinks.length === 0) return 1
    return Math.max(1, data.topLinks[0]?.clicks ?? 1)
  }, [data])

  const handleClear = async () => {
    setClearing(true)
    try {
      const res = await fetch("/api/analytics", { method: "DELETE" })
      if (res.ok) {
        setConfirmClear(false)
        await loadAnalytics(period)
      }
    } finally {
      setClearing(false)
    }
  }

  return (
    <section className="mx-auto max-w-5xl p-4 lg:p-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">Métricas de acesso</h2>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Contagem de cliques em links externos agrupados pelos painéis onde estão publicados.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-lg border border-slate-200 bg-white p-0.5 dark:border-slate-700 dark:bg-slate-900">
            {([
              ["7d", "7 dias"],
              ["30d", "30 dias"],
              ["all", "Tudo"],
            ] as const).map(([value, label]) => (
              <button
                key={value}
                type="button"
                onClick={() => setPeriod(value)}
                className={`rounded-md px-3 py-1.5 text-xs font-bold transition-colors ${
                  period === value
                    ? "bg-[#13335F] text-white dark:bg-sky-600"
                    : "text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white"
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => void loadAnalytics(period)}
            disabled={loading}
            className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-bold text-slate-700 hover:border-[#006B99] hover:text-[#006B99] disabled:opacity-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
          >
            <RefreshCw className={`size-3.5 ${loading ? "animate-spin" : ""}`} />
            Atualizar
          </button>

          {!confirmClear ? (
            <button
              type="button"
              onClick={() => setConfirmClear(true)}
              disabled={!data || data.totalClicks === 0}
              className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-bold text-rose-600 hover:border-rose-300 hover:bg-rose-50 disabled:opacity-40 dark:border-slate-700 dark:bg-slate-900 dark:text-rose-400 dark:hover:bg-rose-950/30"
            >
              <Trash2 className="size-3.5" />
              Zerar
            </button>
          ) : (
            <div className="inline-flex items-center gap-1.5 rounded-lg border border-rose-300 bg-rose-50 px-2.5 py-1 dark:border-rose-800 dark:bg-rose-950/40">
              <span className="text-xs font-semibold text-rose-800 dark:text-rose-200">Confirmar?</span>
              <button
                type="button"
                onClick={() => void handleClear()}
                disabled={clearing}
                className="rounded bg-rose-600 px-2 py-0.5 text-xs font-bold text-white hover:bg-rose-700"
              >
                {clearing ? "..." : "Sim"}
              </button>
              <button
                type="button"
                onClick={() => setConfirmClear(false)}
                className="rounded px-2 py-0.5 text-xs font-semibold text-slate-600 hover:bg-white dark:text-slate-300 dark:hover:bg-slate-800"
              >
                Não
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Cards de resumo */}
      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            <span>Cliques em links</span>
            <MousePointerClick className="size-4 text-[#006B99] dark:text-sky-400" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900 dark:text-white">
            {data ? data.totalClicks.toLocaleString("pt-BR") : "—"}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            <span>Links distintos</span>
            <BarChart3 className="size-4 text-emerald-600 dark:text-emerald-400" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900 dark:text-white">
            {data ? data.uniqueLinks.toLocaleString("pt-BR") : "—"}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            <span>Painel mais acessado</span>
            <TrendingUp className="size-4 text-amber-500" />
          </div>
          <p className="mt-2 truncate text-base font-bold text-slate-900 dark:text-white" title={data?.byPanel[0]?.panelTitle}>
            {data?.byPanel[0]?.panelTitle ?? "Sem registros"}
          </p>
          {data?.byPanel[0] && (
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              {data.byPanel[0].clicks.toLocaleString("pt-BR")} cliques em {data.byPanel[0].uniqueLinks} link(s)
            </p>
          )}
        </div>
      </div>

      {/* Cliques por painel */}
      {data && data.byPanel.length > 0 && (
        <div className="mt-6 rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="mb-3 flex items-center gap-2">
            <Layers className="size-4 text-[#006B99] dark:text-sky-400" />
            <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">Cliques por painel</h3>
          </div>
          <div className="space-y-3">
            {data.byPanel.map((panel) => {
              const barPct = Math.max(4, Math.round((panel.clicks / maxPanelClicks) * 100))
              return (
                <div key={panel.panelTitle} className="space-y-1">
                  <div className="flex items-center justify-between gap-3 text-xs">
                    <span className="truncate font-semibold text-slate-800 dark:text-slate-100">{panel.panelTitle}</span>
                    <span className="shrink-0 font-bold text-slate-700 dark:text-slate-300">
                      {panel.clicks.toLocaleString("pt-BR")} clique(s) · {panel.uniqueLinks} link(s)
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                    <div
                      className="h-full rounded-full bg-[#13335F] dark:bg-sky-500"
                      style={{ width: `${barPct}%` }}
                    />
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* Gráfico dos últimos 14 dias */}
      {data && (
        <div className="mt-6 rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">Acessos nos últimos 14 dias</h3>
            <span className="text-xs text-slate-500 dark:text-slate-400">Cliques por dia</span>
          </div>
          <div className="flex h-32 items-end gap-1.5 sm:gap-2">
            {data.dailySeries.map((point) => {
              const heightPct = point.clicks === 0 ? 4 : Math.max(10, Math.round((point.clicks / maxDaily) * 100))
              return (
                <div key={point.date} className="group flex flex-1 flex-col items-center gap-1.5">
                  <div className="relative flex h-24 w-full items-end justify-center">
                    <div
                      title={`${point.label}: ${point.clicks} clique(s)`}
                      style={{ height: `${heightPct}%` }}
                      className={`w-full max-w-[28px] rounded-t-md transition-all ${
                        point.clicks > 0
                          ? "bg-[#006B99] group-hover:bg-[#13335F] dark:bg-sky-500 dark:group-hover:bg-sky-400"
                          : "bg-slate-200 dark:bg-slate-800"
                      }`}
                    />
                  </div>
                  <span className="text-[10px] font-medium text-slate-500 dark:text-slate-400">{point.label}</span>
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* Ranking de links */}
      <div className="mt-6 rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 p-4 dark:border-slate-800">
          <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">Ranking de links acessados</h3>
          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-3.5 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filtrar por link, URL ou painel..."
              className="w-full rounded-lg border border-slate-200 bg-slate-50 py-1.5 pl-8 pr-3 text-xs text-slate-900 placeholder:text-slate-400 focus:border-[#006B99] focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
          </div>
        </div>

        {loading && !data ? (
          <div className="p-8 text-center text-sm text-slate-500 dark:text-slate-400">Carregando métricas...</div>
        ) : filteredLinks.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500 dark:text-slate-400">
            Nenhum clique em link registrado neste período ainda.
          </div>
        ) : (
          <ul className="divide-y divide-slate-100 dark:divide-slate-800">
            {filteredLinks.map((item, idx) => {
              const barPct = Math.max(4, Math.round((item.clicks / maxLinkClicks) * 100))
              const lastDate = new Date(item.lastClickedAt * 1000).toLocaleString("pt-BR")
              return (
                <li key={item.targetKey} className="flex flex-col gap-2 p-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex size-6 shrink-0 items-center justify-center rounded-full bg-slate-100 text-xs font-bold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                        {idx + 1}
                      </span>
                      <span className="truncate text-sm font-semibold text-slate-900 dark:text-slate-100">
                        {item.title}
                      </span>
                      <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-sky-50 px-2 py-0.5 text-[10px] font-bold text-sky-700 dark:bg-sky-950/40 dark:text-sky-300">
                        <ExternalLink className="size-2.5" />
                        {item.panelTitle}
                      </span>
                    </div>
                    <p className="mt-1 truncate pl-8 text-xs text-slate-500 dark:text-slate-400">{item.href}</p>
                    <div className="mt-2 pl-8">
                      <div className="h-1.5 w-full max-w-md overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                        <div
                          className="h-full rounded-full bg-[#006B99] dark:bg-sky-500"
                          style={{ width: `${barPct}%` }}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-baseline justify-between gap-4 pl-8 sm:flex-col sm:items-end sm:pl-0">
                    <span className="text-base font-bold text-slate-900 dark:text-white">
                      {item.clicks.toLocaleString("pt-BR")} <span className="text-xs font-medium text-slate-500">cliques</span>
                    </span>
                    <span className="text-[11px] text-slate-400">Último: {lastDate}</span>
                  </div>
                </li>
              )
            })}
          </ul>
        )}
      </div>
    </section>
  )
}
