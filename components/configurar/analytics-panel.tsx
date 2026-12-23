"use client"

import { useCallback, useEffect, useMemo, useState } from "react"
import { BarChart3, Calendar, Check, Copy, Download, ExternalLink, Layers, MousePointerClick, RefreshCw, Search, Trash2, TrendingUp, X } from "lucide-react"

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
  period: "7d" | "30d" | "all" | "custom"
  totalClicks: number
  uniqueLinks: number
  byPanel: PanelBreakdownStat[]
  topLinks: TopLinkStat[]
  dailySeries: DailySeriesPoint[]
}

function todayIsoDate(): string {
  const now = new Date()
  const y = now.getFullYear()
  const m = String(now.getMonth() + 1).padStart(2, "0")
  const d = String(now.getDate()).padStart(2, "0")
  return `${y}-${m}-${d}`
}

export function AnalyticsPanel() {
  const [period, setPeriod] = useState<"7d" | "30d" | "all" | "custom">("30d")
  const [fromDate, setFromDate] = useState<string>(() => todayIsoDate())
  const [toDate, setToDate] = useState<string>("")
  const [data, setData] = useState<AnalyticsResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const [query, setQuery] = useState("")
  const [selectedPanel, setSelectedPanel] = useState<string | null>(null)
  const [confirmClear, setConfirmClear] = useState(false)
  const [clearing, setClearing] = useState(false)
  const [copiedKey, setCopiedKey] = useState<string | null>(null)

  const handleCopyLink = async (targetKey: string, href: string) => {
    try {
      await navigator.clipboard.writeText(href)
      setCopiedKey(targetKey)
      window.setTimeout(() => {
        setCopiedKey((prev) => (prev === targetKey ? null : prev))
      }, 2000)
    } catch {
      // Clipboard fallback ignored
    }
  }

  const loadAnalytics = useCallback(
    async (targetPeriod: "7d" | "30d" | "all" | "custom", targetFrom = fromDate, targetTo = toDate) => {
      setLoading(true)
      try {
        const params = new URLSearchParams({ period: targetPeriod })
        if (targetPeriod === "custom" && targetFrom) {
          params.set("from", targetFrom)
          if (targetTo) params.set("to", targetTo)
        }
        const res = await fetch(`/api/analytics?${params.toString()}`, { cache: "no-store" })
        if (!res.ok) return
        const json = (await res.json()) as AnalyticsResponse
        setData(json)
      } finally {
        setLoading(false)
      }
    },
    [fromDate, toDate],
  )

  useEffect(() => {
    void loadAnalytics(period, fromDate, toDate)
  }, [period, fromDate, toDate, loadAnalytics])

  const filteredLinks = useMemo(() => {
    if (!data) return []
    const q = query.trim().toLowerCase()
    return data.topLinks.filter((item) => {
      if (selectedPanel && item.panelTitle !== selectedPanel) return false
      if (!q) return true
      return (
        item.title.toLowerCase().includes(q) ||
        item.href.toLowerCase().includes(q) ||
        item.panelTitle.toLowerCase().includes(q)
      )
    })
  }, [data, query, selectedPanel])

  const exportCsv = () => {
    if (filteredLinks.length === 0) return
    const escapeCell = (value: string | number) => `"${String(value).replace(/"/g, '""')}"`
    const header = ["Posição", "Título", "Painel", "URL", "Cliques", "Último acesso"].map(escapeCell).join(";")
    const rows = filteredLinks.map((item, idx) =>
      [
        idx + 1,
        item.title,
        item.panelTitle,
        item.href,
        item.clicks,
        new Date(item.lastClickedAt * 1000).toLocaleString("pt-BR"),
      ]
        .map(escapeCell)
        .join(";"),
    )
    const csv = `\uFEFF${[header, ...rows].join("\n")}`
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    const periodTag =
      period === "custom"
        ? `${fromDate || "data"}${toDate && toDate !== fromDate ? `-ate-${toDate}` : ""}`
        : period
    a.download = `smas-metricas-${periodTag}-${new Date().toISOString().slice(0, 10)}.csv`
    a.click()
    URL.revokeObjectURL(url)
  }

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
            onClick={() => {
              if (!fromDate) setFromDate(todayIsoDate())
              setPeriod("custom")
            }}
            className={`inline-flex min-h-9 items-center gap-1.5 rounded-lg border px-3 text-xs font-bold transition-colors ${
              period === "custom"
                ? "border-[#13335F] bg-[#13335F] text-white dark:border-sky-500 dark:bg-sky-600"
                : "border-slate-200 bg-white text-slate-700 hover:border-[#006B99] hover:text-[#006B99] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
            }`}
          >
            <Calendar className="size-3.5" />
            Data / Período
          </button>

          <button
            type="button"
            onClick={() => void loadAnalytics(period, fromDate, toDate)}
            disabled={loading}
            className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-bold text-slate-700 hover:border-[#006B99] hover:text-[#006B99] disabled:opacity-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
          >
            <RefreshCw className={`size-3.5 ${loading ? "animate-spin" : ""}`} />
            Atualizar
          </button>

          <button
            type="button"
            onClick={exportCsv}
            disabled={filteredLinks.length === 0}
            className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-bold text-slate-700 hover:border-[#006B99] hover:text-[#006B99] disabled:opacity-40 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
          >
            <Download className="size-3.5" />
            Exportar .csv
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

      {/* Seletor de data ou período personalizado */}
      {period === "custom" && (
        <div className="mt-4 flex flex-wrap items-end gap-3 rounded-xl border border-sky-200 bg-sky-50/70 p-3 dark:border-sky-800/70 dark:bg-sky-950/30">
          <label className="text-xs font-semibold text-slate-700 dark:text-slate-200">
            Dia ou início
            <input
              type="date"
              value={fromDate}
              onChange={(e) => setFromDate(e.target.value)}
              className="mt-1 block h-9 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-normal text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            />
          </label>
          <label className="text-xs font-semibold text-slate-700 dark:text-slate-200">
            Fim (opcional)
            <input
              type="date"
              value={toDate}
              min={fromDate || undefined}
              onChange={(e) => setToDate(e.target.value)}
              className="mt-1 block h-9 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-normal text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            />
          </label>
          {toDate && (
            <button
              type="button"
              onClick={() => setToDate("")}
              className="inline-flex h-9 items-center rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-semibold text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
            >
              Só 1 dia
            </button>
          )}
          <span className="text-[11px] text-slate-500 dark:text-slate-400">
            Deixe &quot;Fim&quot; vazio para ver apenas o dia selecionado.
          </span>
        </div>
      )}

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
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Layers className="size-4 text-[#006B99] dark:text-sky-400" />
              <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">Cliques por painel</h3>
            </div>
            <span className="text-[11px] text-slate-500 dark:text-slate-400">Clique em um painel para filtrar o ranking</span>
          </div>
          <div className="space-y-2">
            {data.byPanel.map((panel) => {
              const barPct = Math.max(4, Math.round((panel.clicks / maxPanelClicks) * 100))
              const isSelected = selectedPanel === panel.panelTitle
              return (
                <button
                  key={panel.panelTitle}
                  type="button"
                  onClick={() => setSelectedPanel((prev) => (prev === panel.panelTitle ? null : panel.panelTitle))}
                  className={`block w-full space-y-1 rounded-lg p-2 text-left transition-colors ${
                    isSelected
                      ? "bg-sky-50 ring-1 ring-[#006B99] dark:bg-sky-950/40 dark:ring-sky-500"
                      : "hover:bg-slate-50 dark:hover:bg-slate-800/60"
                  }`}
                >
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
                </button>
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
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">Ranking de links acessados</h3>
            {selectedPanel && (
              <button
                type="button"
                onClick={() => setSelectedPanel(null)}
                className="inline-flex items-center gap-1 rounded-full bg-sky-100 px-2.5 py-0.5 text-xs font-semibold text-sky-800 hover:bg-sky-200 dark:bg-sky-900/50 dark:text-sky-200"
              >
                <span>Painel: {selectedPanel}</span>
                <X className="size-3" />
              </button>
            )}
          </div>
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
                      <button
                        type="button"
                        onClick={() => void handleCopyLink(item.targetKey, item.href)}
                        title={item.href}
                        className="inline-flex shrink-0 items-center gap-1 rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] font-semibold text-slate-600 transition-colors hover:border-[#006B99] hover:bg-sky-50 hover:text-[#006B99] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:border-sky-500 dark:hover:text-sky-300"
                      >
                        {copiedKey === item.targetKey ? (
                          <>
                            <Check className="size-3 text-emerald-600 dark:text-emerald-400" />
                            <span className="text-emerald-700 dark:text-emerald-300">Copiado!</span>
                          </>
                        ) : (
                          <>
                            <Copy className="size-3" />
                            <span>Copiar link</span>
                          </>
                        )}
                      </button>
                    </div>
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
                      {item.clicks.toLocaleString("pt-BR")} <span className="text-xs font-medium text-slate-500">{item.clicks === 1 ? "clique" : "cliques"}</span>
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
