"use client"

import { useMemo, useState } from "react"
import { ArrowRight, Check, ChevronDown, ChevronLeft, ChevronRight, Clock, Minus, Pencil, Plus, RotateCcw, Search, X } from "lucide-react"
import type { ConfigLink, ConfigPage, ConfigSection, Partition, SiteConfig } from "@/lib/site-config"

export type AuditRow = {
  id: number
  actor_email: string
  action: string
  before_json: string | null
  after_json: string
  created_at: number
  restored_at?: number | null
  restored_by?: string | null
}

type DiffChange = {
  id: string
  kind: "added" | "removed" | "modified"
  scope: string
  field: string
  before?: string
  after?: string
}

const FIELD_LABELS: Record<string, string> = {
  layout: "Modelo",
  gridColumns: "Colunas",
  primaryColor: "Cor principal",
  accentColor: "Cor de destaque",
  surfaceColor: "Cor de superfície",
  cornerRadius: "Arredondamento",
  title: "Título",
  shortTitle: "Nome curto",
  description: "Descrição",
  eyebrow: "Categoria",
  href: "Destino / Rota",
  route: "Rota",
  external: "Abrir externamente",
  targetType: "Tipo de destino",
  pageSlug: "Rota da página interna",
  pageTitle: "Título da página interna",
  pageDescription: "Descrição da página interna",
  icon: "Ícone",
  partitionId: "Partição",
  filterValue: "Aba vinculada",
  comingSoon: "Em breve",
  highlighted: "Destaque",
  badge: "Texto do selo",
  sharedId: "Recurso global",
  showTitle: "Exibir título e separador",
  filterLabel: "Rótulo do seletor",
  filterOptions: "Opções do seletor",
  subLinks: "Sub-botões agrupados",
}

function cleanText(text: string): string {
  if (!text.includes("\uFFFD")) return text
  return text
    .replace(/Pain\uFFFDis/g, "Painéis")
    .replace(/Opera\uFFFD\uFFFDo/g, "Operação")
    .replace(/Emerg\uFFFDncia/g, "Emergência")
    .replace(/Prote\uFFFD\uFFFDo/g, "Proteção")
    .replace(/Documenta\uFFFD\uFFFDo/g, "Documentação")
    .replace(/In\uFFFDcio/g, "Início")
    .replace(/Gest\uFFFDo/g, "Gestão")
    .replace(/Cart\uFFFDo/g, "Cartão")
    .replace(/Fam\uFFFDlias/g, "Famílias")
    .replace(/Hist\uFFFDricos/g, "Históricos")
    .replace(/Edi\uFFFD\uFFFDo/g, "Edição")
    .replace(/P\uFFFDginas/g, "Páginas")
    .replace(/P\uFFFDgina/g, "Página")
    .replace(/Parti\uFFFD\uFFFDo/g, "Partição")
    .replace(/Se\uFFFD\uFFFDo/g, "Seção")
    .replace(/B\uFFFDsica/g, "Básica")
    .replace(/\uFFFD+/g, "?")
}

function formatValue(val: unknown): string {
  if (val === undefined || val === null || val === "") return "—"
  if (typeof val === "boolean") return val ? "Sim" : "Não"
  if (Array.isArray(val)) {
    if (val.length === 0) return "—"
    if (typeof val[0] === "string") return cleanText(val.join(", "))
    return `${val.length} item(ns)`
  }
  if (typeof val === "object") return cleanText(JSON.stringify(val))
  return cleanText(String(val))
}

function diffPartitions(
  scopePrefix: string,
  beforeParts: Partition[] = [],
  afterParts: Partition[] = [],
  out: DiffChange[],
) {
  const beforeMap = new Map(beforeParts.map((p) => [p.id, p]))
  const afterMap = new Map(afterParts.map((p) => [p.id, p]))

  for (const [id, p] of afterMap) {
    const prev = beforeMap.get(id)
    if (!prev) {
      out.push({
        id: `${scopePrefix}:part:add:${id}`,
        kind: "added",
        scope: `${scopePrefix} › Partição "${p.title}"`,
        field: "Partição criada",
        after: `${p.title} (${p.gridColumns} col)`,
      })
      continue
    }
    const keys: (keyof Partition)[] = ["title", "showTitle", "layout", "gridColumns", "filterLabel", "filterOptions"]
    for (const k of keys) {
      const bVal = formatValue(prev[k])
      const aVal = formatValue(p[k])
      if (bVal !== aVal) {
        out.push({
          id: `${scopePrefix}:part:${id}:${k}`,
          kind: "modified",
          scope: `${scopePrefix} › Partição "${p.title}"`,
          field: FIELD_LABELS[k] ?? k,
          before: bVal,
          after: aVal,
        })
      }
    }
  }

  for (const [id, p] of beforeMap) {
    if (!afterMap.has(id)) {
      out.push({
        id: `${scopePrefix}:part:del:${id}`,
        kind: "removed",
        scope: `${scopePrefix} › Partição "${p.title}"`,
        field: "Partição removida",
        before: p.title,
      })
    }
  }
}

function diffLinks(
  scopePrefix: string,
  beforeItems: ConfigLink[] = [],
  afterItems: ConfigLink[] = [],
  out: DiffChange[],
) {
  const beforeMap = new Map(beforeItems.map((it) => [it.id, it]))
  const afterMap = new Map(afterItems.map((it) => [it.id, it]))

  for (const [id, item] of afterMap) {
    const prev = beforeMap.get(id)
    if (!prev) {
      out.push({
        id: `${scopePrefix}:item:add:${id}`,
        kind: "added",
        scope: `${scopePrefix} › "${item.title}"`,
        field: "Botão/link adicionado",
        after: item.href || (item.comingSoon ? "Em breve" : item.title),
      })
      continue
    }
    const keys: (keyof ConfigLink)[] = [
      "title",
      "description",
      "href",
      "external",
      "targetType",
      "pageSlug",
      "pageTitle",
      "pageDescription",
      "icon",
      "partitionId",
      "filterValue",
      "comingSoon",
      "highlighted",
      "badge",
      "sharedId",
    ]
    for (const k of keys) {
      const bVal = formatValue(prev[k])
      const aVal = formatValue(item[k])
      if (bVal !== aVal) {
        out.push({
          id: `${scopePrefix}:item:${id}:${k}`,
          kind: "modified",
          scope: `${scopePrefix} › "${item.title}"`,
          field: FIELD_LABELS[k] ?? k,
          before: bVal,
          after: aVal,
        })
      }
    }
    const bSub = JSON.stringify(prev.subLinks ?? [])
    const aSub = JSON.stringify(item.subLinks ?? [])
    if (bSub !== aSub) {
      out.push({
        id: `${scopePrefix}:item:${id}:subLinks`,
        kind: "modified",
        scope: `${scopePrefix} › "${item.title}"`,
        field: FIELD_LABELS.subLinks,
        before: (prev.subLinks ?? []).map((s) => s.label).join(", ") || "—",
        after: (item.subLinks ?? []).map((s) => s.label).join(", ") || "—",
      })
    }
  }

  for (const [id, item] of beforeMap) {
    if (!afterMap.has(id)) {
      out.push({
        id: `${scopePrefix}:item:del:${id}`,
        kind: "removed",
        scope: `${scopePrefix} › "${item.title}"`,
        field: "Botão/link removido",
        before: item.title,
      })
    }
  }
}

export function computeSiteConfigDiff(beforeRaw: string | null, afterRaw: string): DiffChange[] {
  let before: Partial<SiteConfig> | null = null
  let after: Partial<SiteConfig> | null = null
  try {
    before = beforeRaw ? (JSON.parse(beforeRaw) as Partial<SiteConfig>) : null
    after = JSON.parse(afterRaw) as Partial<SiteConfig>
  } catch {
    return []
  }
  if (!after) return []

  if (!before) {
    return [
      {
        id: "initial",
        kind: "added",
        scope: "Sistema",
        field: "Configuração inicial gravada",
        after: `${after.sections?.length ?? 0} seções e ${after.pages?.length ?? 0} páginas`,
      },
    ]
  }

  const changes: DiffChange[] = []

  // Global appearance fields
  const globalKeys: (keyof SiteConfig)[] = ["layout", "gridColumns", "primaryColor", "accentColor", "surfaceColor", "cornerRadius"]
  for (const k of globalKeys) {
    const bVal = formatValue(before[k])
    const aVal = formatValue(after[k])
    if (bVal !== aVal) {
      changes.push({
        id: `global:${k}`,
        kind: "modified",
        scope: "Aparência global",
        field: FIELD_LABELS[k] ?? k,
        before: bVal,
        after: aVal,
      })
    }
  }

  diffPartitions("Início", before.partitions, after.partitions, changes)
  diffLinks("Recursos globais", before.sharedItems, after.sharedItems, changes)

  // Home banner & global notice
  const hbKeys = [
    ["eyebrow", "Subtítulo do banner"],
    ["title", "Título do banner"],
    ["description", "Descrição do banner"],
    ["notice", "Aviso global"],
    ["noticeTone", "Estilo do aviso"],
  ] as const
  for (const [k, label] of hbKeys) {
    const bVal = formatValue(before.homeBanner?.[k])
    const aVal = formatValue(after.homeBanner?.[k])
    if (bVal !== aVal) {
      changes.push({
        id: `homeBanner:${k}`,
        kind: !before.homeBanner?.[k] ? "added" : !after.homeBanner?.[k] ? "removed" : "modified",
        scope: "Banner e aviso do Início",
        field: label,
        before: bVal === "—" ? undefined : bVal,
        after: aVal === "—" ? undefined : aVal,
      })
    }
  }

  // Sidebar order & visibility
  const bSidebar = JSON.stringify(before.sidebar ?? {})
  const aSidebar = JSON.stringify(after.sidebar ?? {})
  if (bSidebar !== aSidebar) {
    changes.push({
      id: "sidebar:config",
      kind: !before.sidebar ? "added" : !after.sidebar ? "removed" : "modified",
      scope: "Menu lateral (Sidebar)",
      field: "Ordem e visibilidade",
      before: before.sidebar ? `${before.sidebar.sectionOrder?.length ?? 0} seções ordenadas, ${before.sidebar.hiddenSectionIds?.length ?? 0} ocultas` : undefined,
      after: after.sidebar ? `${after.sidebar.sectionOrder?.length ?? 0} seções ordenadas, ${after.sidebar.hiddenSectionIds?.length ?? 0} ocultas` : undefined,
    })
  }

  // Sections
  const beforeSecs = new Map((before.sections ?? []).map((s) => [s.id, s]))
  const afterSecs = new Map((after.sections ?? []).map((s) => [s.id, s]))

  for (const [id, sec] of afterSecs) {
    const prev = beforeSecs.get(id)
    if (!prev) {
      changes.push({
        id: `sec:add:${id}`,
        kind: "added",
        scope: `Seção "${sec.title}"`,
        field: "Seção criada",
        after: sec.href,
      })
      continue
    }
    const secKeys: (keyof ConfigSection)[] = ["title", "shortTitle", "description", "href", "icon", "partitionId", "filterValue"]
    for (const k of secKeys) {
      const bVal = formatValue(prev[k])
      const aVal = formatValue(sec[k])
      if (bVal !== aVal) {
        changes.push({
          id: `sec:${id}:${k}`,
          kind: "modified",
          scope: `Seção "${sec.title}"`,
          field: FIELD_LABELS[k] ?? k,
          before: bVal,
          after: aVal,
        })
      }
    }
    diffPartitions(`Seção "${sec.title}"`, prev.partitions, sec.partitions, changes)
    diffLinks(`Seção "${sec.title}"`, prev.items, sec.items, changes)
  }

  for (const [id, sec] of beforeSecs) {
    if (!afterSecs.has(id)) {
      changes.push({
        id: `sec:del:${id}`,
        kind: "removed",
        scope: `Seção "${sec.title}"`,
        field: "Seção removida",
        before: `${sec.title} (${sec.href})`,
      })
    }
  }

  // Pages
  const beforePages = new Map((before.pages ?? []).map((p) => [p.route, p]))
  const afterPages = new Map((after.pages ?? []).map((p) => [p.route, p]))

  for (const [route, pg] of afterPages) {
    const prev = beforePages.get(route)
    if (!prev) {
      changes.push({
        id: `page:add:${route}`,
        kind: "added",
        scope: `Página ${route}`,
        field: "Página criada",
        after: pg.title,
      })
      continue
    }
    const pageKeys: (keyof ConfigPage)[] = ["title", "description", "eyebrow", "route"]
    for (const k of pageKeys) {
      const bVal = formatValue(prev[k])
      const aVal = formatValue(pg[k])
      if (bVal !== aVal) {
        changes.push({
          id: `page:${route}:${k}`,
          kind: "modified",
          scope: `Página "${pg.title}"`,
          field: FIELD_LABELS[k] ?? k,
          before: bVal,
          after: aVal,
        })
      }
    }
    diffPartitions(`Página "${pg.title}"`, prev.partitions, pg.partitions, changes)
    diffLinks(`Página "${pg.title}"`, prev.items, pg.items, changes)
  }

  for (const [route, pg] of beforePages) {
    if (!afterPages.has(route)) {
      changes.push({
        id: `page:del:${route}`,
        kind: "removed",
        scope: `Página ${route}`,
        field: "Página removida",
        before: pg.title,
      })
    }
  }

  return changes.map((c) => ({
    ...c,
    scope: cleanText(c.scope),
    field: cleanText(c.field),
    before: c.before !== undefined ? cleanText(c.before) : undefined,
    after: c.after !== undefined ? cleanText(c.after) : undefined,
  }))
}

type KindFilter = "all" | "added" | "modified" | "removed"

const ROWS_PER_PAGE = 6
const CHANGES_PER_PAGE = 8

export function AuditDiffList({
  rows,
  onRestore,
}: {
  rows: AuditRow[]
  onRestore?: (row: AuditRow) => void
}) {
  const [expandedId, setExpandedId] = useState<number | null>(rows[0]?.id ?? null)
  const [searchQuery, setSearchQuery] = useState("")
  const [kindFilter, setKindFilter] = useState<KindFilter>("all")
  const [dateFilter, setDateFilter] = useState("")
  const [page, setPage] = useState(1)

  const parsedRows = useMemo(
    () =>
      rows.map((row) => ({
        row,
        changes: computeSiteConfigDiff(row.before_json, row.after_json),
      })),
    [rows],
  )

  const filteredRows = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return parsedRows
      .map(({ row, changes }) => {
        if (dateFilter) {
          const d = new Date(row.created_at * 1000)
          const yyyy = d.getFullYear()
          const mm = String(d.getMonth() + 1).padStart(2, "0")
          const dd = String(d.getDate()).padStart(2, "0")
          if (`${yyyy}-${mm}-${dd}` !== dateFilter) {
            return { row, allChanges: changes, matchingChanges: [], keep: false }
          }
        }
        const matchingChanges = changes.filter((ch) => {
          if (kindFilter !== "all" && ch.kind !== kindFilter) return false
          if (!q) return true
          return (
            ch.scope.toLowerCase().includes(q) ||
            ch.field.toLowerCase().includes(q) ||
            (ch.before ?? "").toLowerCase().includes(q) ||
            (ch.after ?? "").toLowerCase().includes(q)
          )
        })
        const matchesActor = q ? row.actor_email.toLowerCase().includes(q) : false
        const keep =
          kindFilter === "all"
            ? !q || matchesActor || matchingChanges.length > 0
            : matchingChanges.length > 0
        return { row, allChanges: changes, matchingChanges, keep }
      })
      .filter((entry) => entry.keep)
  }, [parsedRows, searchQuery, kindFilter, dateFilter])

  const totalPages = Math.max(1, Math.ceil(filteredRows.length / ROWS_PER_PAGE))
  const currentPage = Math.min(page, totalPages)
  const pagedRows = filteredRows.slice((currentPage - 1) * ROWS_PER_PAGE, currentPage * ROWS_PER_PAGE)

  if (rows.length === 0) {
    return (
      <div className="mt-5 rounded-xl border border-slate-200 bg-white p-6">
        <p className="text-sm text-slate-500">Nenhuma alteração registrada.</p>
      </div>
    )
  }

  return (
    <div className="mt-5 space-y-4">
      <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-3.5 shadow-sm sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value)
              setPage(1)
            }}
            placeholder="Buscar por usuário, página, seção, campo ou valor..."
            className="h-9 w-full rounded-lg border border-slate-200 pl-9 pr-8 text-xs text-slate-800 placeholder:text-slate-400"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => {
                setSearchQuery("")
                setPage(1)
              }}
              aria-label="Limpar busca"
              className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
            >
              <X className="size-3.5" />
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative flex items-center">
            <input
              type="date"
              value={dateFilter}
              onChange={(e) => {
                setDateFilter(e.target.value)
                setPage(1)
              }}
              aria-label="Filtrar por data"
              title="Filtrar por data"
              className="h-9 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-700"
            />
            {dateFilter && (
              <button
                type="button"
                onClick={() => {
                  setDateFilter("")
                  setPage(1)
                }}
                title="Limpar filtro de data"
                aria-label="Limpar filtro de data"
                className="ml-1 flex size-7 items-center justify-center rounded-md border border-slate-200 text-slate-400 hover:bg-slate-50 hover:text-slate-700"
              >
                <X className="size-3.5" />
              </button>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 p-1">
          {(
            [
              ["all", "Todos"],
              ["added", "Adicionados"],
              ["modified", "Alterados"],
              ["removed", "Removidos"],
            ] as const
          ).map(([value, label]) => (
            <button
              key={value}
              type="button"
              onClick={() => {
                setKindFilter(value)
                setPage(1)
              }}
              className={`rounded-md px-2.5 py-1 text-xs font-bold transition-colors ${
                kindFilter === value
                  ? "bg-white text-[#13335F] shadow-sm"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              {label}
            </button>
          ))}
          </div>
        </div>
      </div>

      {filteredRows.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-6 text-center">
          <p className="text-sm text-slate-500">Nenhuma alteração encontrada para os filtros aplicados.</p>
        </div>
      ) : (
        <>
          <div className="space-y-3">
            {pagedRows.map(({ row, allChanges, matchingChanges }) => (
              <AuditRowCard
                key={row.id}
                row={row}
                allChanges={allChanges}
                visibleChanges={searchQuery || kindFilter !== "all" ? matchingChanges : allChanges}
                expanded={expandedId === row.id}
                onToggle={() => setExpandedId((prev) => (prev === row.id ? null : row.id))}
                onRestore={onRestore}
              />
            ))}
          </div>

          {totalPages > 1 && (
            <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs">
              <span className="text-slate-500">
                Mostrando {(currentPage - 1) * ROWS_PER_PAGE + 1}–{Math.min(currentPage * ROWS_PER_PAGE, filteredRows.length)} de {filteredRows.length} registros
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={currentPage <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="inline-flex h-8 items-center gap-1 rounded-lg border border-slate-200 px-2.5 font-semibold text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronLeft className="size-3.5" />
                  Anterior
                </button>
                <span className="px-2 font-bold text-slate-700">
                  {currentPage} / {totalPages}
                </span>
                <button
                  type="button"
                  disabled={currentPage >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  className="inline-flex h-8 items-center gap-1 rounded-lg border border-slate-200 px-2.5 font-semibold text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Próxima
                  <ChevronRight className="size-3.5" />
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  )
}

function AuditRowCard({
  row,
  allChanges,
  visibleChanges,
  expanded,
  onToggle,
  onRestore,
}: {
  row: AuditRow
  allChanges: DiffChange[]
  visibleChanges: DiffChange[]
  expanded: boolean
  onToggle: () => void
  onRestore?: (row: AuditRow) => void
}) {
  const [innerPage, setInnerPage] = useState(1)
  const addedCount = allChanges.filter((c) => c.kind === "added").length
  const removedCount = allChanges.filter((c) => c.kind === "removed").length
  const modifiedCount = allChanges.filter((c) => c.kind === "modified").length

  const totalInnerPages = Math.max(1, Math.ceil(visibleChanges.length / CHANGES_PER_PAGE))
  const currentInnerPage = Math.min(innerPage, totalInnerPages)
  const pagedChanges = visibleChanges.slice(
    (currentInnerPage - 1) * CHANGES_PER_PAGE,
    currentInnerPage * CHANGES_PER_PAGE,
  )

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
      <button
        type="button"
        onClick={onToggle}
        className="flex w-full items-center justify-between gap-3 px-5 py-4 text-left hover:bg-slate-50"
      >
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-sm font-bold text-slate-900">{row.actor_email}</p>
            {addedCount > 0 && (
              <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">
                +{addedCount} adicionado{addedCount > 1 ? "s" : ""}
              </span>
            )}
            {modifiedCount > 0 && (
              <span className="rounded-full bg-sky-50 px-2 py-0.5 text-[11px] font-semibold text-[#006B99]">
                {modifiedCount} alterado{modifiedCount > 1 ? "s" : ""}
              </span>
            )}
            {removedCount > 0 && (
              <span className="rounded-full bg-red-50 px-2 py-0.5 text-[11px] font-semibold text-red-700 dark:bg-red-950/50 dark:text-red-300">
                −{removedCount} removido{removedCount > 1 ? "s" : ""}
              </span>
            )}
            {allChanges.length === 0 && (
              <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-500">
                Reordenação ou sem diferenças de campo
              </span>
            )}
          </div>
          <p className="mt-1 inline-flex items-center gap-1.5 text-xs text-slate-500">
            <Clock className="size-3.5 text-slate-400" />
            <span>Registrado em: <strong className="font-semibold text-slate-700">{new Date(row.created_at * 1000).toLocaleString("pt-BR")}</strong></span>
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          {row.restored_at ? (
            <span
              title={row.restored_by ? `Restaurado por ${row.restored_by}` : "Versão restaurada"}
              className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 text-[11px] font-bold text-emerald-700 dark:border-emerald-800 dark:text-emerald-300"
            >
              <Check className="size-3.5" />
              <span>Restaurado em {new Date(row.restored_at * 1000).toLocaleString("pt-BR")}</span>
            </span>
          ) : (
            onRestore && (
              <span
                role="button"
                tabIndex={0}
                onClick={(e) => {
                  e.stopPropagation()
                  onRestore(row)
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault()
                    e.stopPropagation()
                    onRestore(row)
                  }
                }}
                title={row.before_json ? "Restaurar para o estado anterior a esta alteração" : "Restaurar esta versão inicial"}
                className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 text-[11px] font-bold text-slate-700 hover:border-[#006B99] hover:bg-sky-50 hover:text-[#006B99]"
              >
                <RotateCcw className="size-3.5" />
                <span className="hidden sm:inline">Restaurar</span>
              </span>
            )
          )}
          <ChevronDown
            className={`size-4 shrink-0 text-slate-400 transition-transform duration-200 ${expanded ? "rotate-180" : ""}`}
          />
        </div>
      </button>

      {expanded && (
        <div className="border-t border-slate-100 bg-slate-50/50 px-5 py-4">
          {visibleChanges.length === 0 ? (
            <p className="text-xs text-slate-500">Nenhuma diferença de campo detectada (ex.: apenas reordenação de itens).</p>
          ) : (
            <>
              <ul className="space-y-2">
                {pagedChanges.map((ch) => (
                  <li
                    key={ch.id}
                    className="rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-xs"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        {ch.kind === "added" ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                            <Plus className="size-3" /> Adicionado
                          </span>
                        ) : ch.kind === "removed" ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-red-50 px-2 py-0.5 text-[10px] font-bold text-red-700 dark:bg-red-950/50 dark:text-red-300">
                            <Minus className="size-3" /> Removido
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 rounded-full bg-sky-50 px-2 py-0.5 text-[10px] font-bold text-[#006B99]">
                            <Pencil className="size-3" /> Alterado
                          </span>
                        )}
                        <span className="font-bold text-slate-800">{ch.scope}</span>
                        <span className="text-slate-400">•</span>
                        <span className="font-semibold text-slate-600">{ch.field}</span>
                      </div>
                      <span className="text-[10px] text-slate-400">
                        {new Date(row.created_at * 1000).toLocaleString("pt-BR")}
                      </span>
                    </div>
                    <div className="mt-2.5 flex flex-wrap items-center gap-2 border-l-2 border-slate-200 pl-3 text-[11px]">
                      {ch.kind === "modified" ? (
                        <>
                          <span className="font-semibold text-slate-500">Antes:</span>
                          <span className="max-w-full break-all rounded bg-red-50/80 px-2 py-0.5 text-red-700 line-through dark:bg-red-950/40 dark:text-red-300">
                            {ch.before}
                          </span>
                          <ArrowRight className="size-3 shrink-0 text-slate-400" />
                          <span className="font-semibold text-slate-500">Depois:</span>
                          <span className="max-w-full break-all rounded bg-emerald-50 px-2 py-0.5 font-medium text-emerald-800 dark:text-emerald-300">
                            {ch.after}
                          </span>
                        </>
                      ) : ch.kind === "added" ? (
                        <>
                          <span className="font-semibold text-slate-500">Novo valor:</span>
                          <span className="max-w-full break-all rounded bg-emerald-50 px-2 py-0.5 font-medium text-emerald-800 dark:text-emerald-300">
                            {ch.after}
                          </span>
                        </>
                      ) : (
                        <>
                          <span className="font-semibold text-slate-500">Valor removido:</span>
                          <span className="max-w-full break-all rounded bg-red-50/80 px-2 py-0.5 text-red-700 line-through dark:bg-red-950/40 dark:text-red-300">
                            {ch.before}
                          </span>
                        </>
                      )}
                    </div>
                  </li>
                ))}
              </ul>

              {totalInnerPages > 1 && (
                <div className="mt-3 flex items-center justify-between text-[11px] text-slate-500">
                  <span>
                    Campos {(currentInnerPage - 1) * CHANGES_PER_PAGE + 1}–{Math.min(currentInnerPage * CHANGES_PER_PAGE, visibleChanges.length)} de {visibleChanges.length}
                  </span>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      disabled={currentInnerPage <= 1}
                      onClick={() => setInnerPage((p) => Math.max(1, p - 1))}
                      className="inline-flex h-7 items-center gap-1 rounded-md border border-slate-200 bg-white px-2 font-semibold text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <ChevronLeft className="size-3" /> Anterior
                    </button>
                    <span className="px-1.5 font-bold text-slate-700">
                      {currentInnerPage} / {totalInnerPages}
                    </span>
                    <button
                      type="button"
                      disabled={currentInnerPage >= totalInnerPages}
                      onClick={() => setInnerPage((p) => Math.min(totalInnerPages, p + 1))}
                      className="inline-flex h-7 items-center gap-1 rounded-md border border-slate-200 bg-white px-2 font-semibold text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      Próxima <ChevronRight className="size-3" />
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      )}
    </div>
  )
}
