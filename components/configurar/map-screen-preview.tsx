"use client"

import { useState } from "react"
import { motion } from "framer-motion"
import { AlertTriangle, ArrowRight, ExternalLink, Info, Monitor, Pencil, Smartphone, X } from "lucide-react"
import { getIcon } from "@/lib/icon-map"
import type { ConfigLink, ConfigPage, ConfigSection, Partition, SiteConfig } from "@/lib/site-config"

export interface MapPreviewTarget {
  kind: "root" | "section" | "page"
  route: string
  title: string
  sectionIndex?: number
}

interface MapScreenPreviewProps {
  target: MapPreviewTarget
  config: SiteConfig
  onClose: () => void
  onEdit?: () => void
}

function PreviewSegmentedTabs({
  label,
  options,
  value,
  onChange,
}: {
  label: string
  options: string[]
  value: string
  onChange: (next: string) => void
}) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">{label}</span>
      <div className="inline-flex flex-wrap rounded-lg border border-slate-200 bg-slate-100 p-0.5 dark:border-slate-700 dark:bg-slate-800">
        {options.map((opt) => (
          <button
            key={opt}
            type="button"
            onClick={() => onChange(opt)}
            className={`rounded-md px-2.5 py-1 text-xs font-bold transition-colors ${
              value === opt
                ? "bg-white text-slate-900 shadow-sm dark:bg-slate-900 dark:text-white"
                : "text-slate-600 hover:text-slate-900 dark:text-slate-300"
            }`}
          >
            {opt}
          </button>
        ))}
      </div>
    </div>
  )
}

function PreviewItemCard({ item }: { item: ConfigLink }) {
  const Icon = getIcon(item.icon)
  const isComingSoon = Boolean(item.comingSoon) || (!item.href?.trim() && item.targetType !== "page")
  const hasSubLinks = Boolean(item.subLinks && item.subLinks.length > 0)

  return (
    <div
      className={`rounded-xl border p-4 transition-colors ${
        isComingSoon
          ? "border-slate-200/80 bg-slate-50/70 opacity-70 dark:border-slate-800 dark:bg-slate-900/40"
          : item.highlighted
            ? "border-[#006B99]/40 bg-sky-50/60 dark:border-sky-500/40 dark:bg-sky-950/30"
            : "border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900"
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-start gap-3">
          <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-sky-50 text-[#006B99] dark:bg-sky-950/60 dark:text-sky-300">
            <Icon className="size-4" />
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-1.5">
              <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100">{item.title}</h4>
              {isComingSoon ? (
                <span className="rounded-full bg-slate-200 px-2 py-0.5 text-[10px] font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-400">
                  Em breve
                </span>
              ) : (
                item.badge && (
                  <span className="rounded-full bg-sky-100 px-2 py-0.5 text-[10px] font-semibold text-[#006B99] dark:bg-sky-900/60 dark:text-sky-300">
                    {item.badge}
                  </span>
                )
              )}
            </div>
            {item.description && (
              <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">{item.description}</p>
            )}
          </div>
        </div>
        {!isComingSoon && (
          <span className="shrink-0 text-slate-400">
            {item.external ? <ExternalLink className="size-4" /> : <ArrowRight className="size-4" />}
          </span>
        )}
      </div>

      {hasSubLinks && (
        <div className="mt-3 flex flex-wrap gap-1.5 border-t border-slate-100 pt-2.5 dark:border-slate-800">
          {item.subLinks!.map((sub) => {
            const subSoon = Boolean(sub.comingSoon) || !sub.href?.trim()
            return (
              <span
                key={sub.id}
                className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-[11px] font-semibold ${
                  subSoon
                    ? "border-slate-200 bg-slate-100 text-slate-400 dark:border-slate-800 dark:bg-slate-800"
                    : "border-slate-200 bg-slate-50 text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                }`}
              >
                <span>{sub.label}</span>
                {subSoon ? (
                  <span className="text-[9px] uppercase">Em breve</span>
                ) : (
                  <ExternalLink className="size-2.5" />
                )}
              </span>
            )
          })}
        </div>
      )}
    </div>
  )
}

function gridClassForCols(cols: number | undefined): string {
  if (cols === 1) return "grid-cols-1"
  if (cols === 3) return "grid-cols-1 sm:grid-cols-3"
  if (cols === 4) return "grid-cols-1 sm:grid-cols-2 lg:grid-cols-4"
  return "grid-cols-1 sm:grid-cols-2"
}

export function MapScreenPreview({ target, config, onClose, onEdit }: MapScreenPreviewProps) {
  const [viewport, setViewport] = useState<"desktop" | "mobile">("desktop")
  const [tabValues, setTabValues] = useState<Record<string, string>>({})

  const section: ConfigSection | undefined =
    target.kind === "section"
      ? config.sections[target.sectionIndex ?? -1] ?? config.sections.find((s) => s.href === target.route)
      : undefined

  const page: ConfigPage | undefined =
    target.kind === "page" ? config.pages?.find((p) => p.route === target.route) : undefined

  const banner = {
    eyebrow: config.homeBanner?.eyebrow?.trim() || "Secretaria Municipal de Assistência Social",
    title: config.homeBanner?.title?.trim() || "Bem-vindo(a) ao Sistema Integrado SMAS-Rio",
    description:
      config.homeBanner?.description?.trim() ||
      "Acesso centralizado a painéis de monitoramento, formulários, bases de dados e documentação técnica.",
    notice: config.homeBanner?.notice?.trim() || "",
    noticeTone: config.homeBanner?.noticeTone ?? "info",
  }

  const renderPartitions = (
    partitions: Partition[],
    items: ConfigLink[],
    defaultCols: number,
  ) => {
    const list = partitions.length > 0 ? partitions : [{ id: "geral", title: "Geral", showTitle: false, layout: config.layout, gridColumns: config.gridColumns }]
    const knownIds = new Set(list.map((p) => p.id))

    return list.map((pt, idx) => {
      const ptItems = items.filter((it) => {
        const pid = it.partitionId || "geral"
        if (pid === pt.id) return true
        return idx === 0 && !knownIds.has(pid)
      })
      const filterOpts = pt.filterOptions?.filter((o) => o.trim().length > 0) ?? []
      const activeOpt = filterOpts.length > 0
        ? (tabValues[pt.id] && filterOpts.includes(tabValues[pt.id]) ? tabValues[pt.id] : filterOpts[0])
        : ""
      const visibleItems = filterOpts.length > 0
        ? ptItems.filter((it) => !it.filterValue || it.filterValue === activeOpt)
        : ptItems

      if (ptItems.length === 0 && filterOpts.length === 0) return null

      const cols = viewport === "mobile" ? 1 : (pt.gridColumns ?? defaultCols)
      return (
        <div key={pt.id} className={idx === 0 ? "mt-5" : "mt-7"}>
          {(pt.showTitle !== false || filterOpts.length > 0) && (
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              {pt.showTitle !== false ? (
                <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">{pt.title}</h3>
              ) : (
                <div />
              )}
              {filterOpts.length > 0 && (
                <PreviewSegmentedTabs
                  label={pt.filterLabel?.trim() || "Filtro"}
                  options={filterOpts}
                  value={activeOpt}
                  onChange={(next) => setTabValues((prev) => ({ ...prev, [pt.id]: next }))}
                />
              )}
            </div>
          )}
          <div className={`grid gap-3 ${gridClassForCols(cols)}`}>
            {visibleItems.map((it) => (
              <PreviewItemCard key={it.id} item={it} />
            ))}
          </div>
        </div>
      )
    })
  }

  return (
    <div
      className="fixed inset-0 z-[98] flex items-center justify-center bg-slate-950/55 p-4 backdrop-blur-sm"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 10 }}
        transition={{ duration: 0.18 }}
        role="dialog"
        aria-modal="true"
        aria-label={`Pré-visualização de ${target.title}`}
        className={`flex max-h-[88vh] flex-col overflow-hidden rounded-2xl border border-slate-200 bg-[#f4f7fb] shadow-2xl dark:border-slate-700 dark:bg-[#0B1524] ${
          viewport === "mobile" ? "w-full max-w-[400px]" : "w-full max-w-4xl"
        }`}
      >
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-white px-4 py-3 dark:border-slate-800 dark:bg-[#0F1E34]">
          <div className="flex min-w-0 items-center gap-2.5">
            <div className="hidden items-center gap-1 sm:flex">
              <span className="size-2.5 rounded-full bg-red-400" />
              <span className="size-2.5 rounded-full bg-amber-400" />
              <span className="size-2.5 rounded-full bg-emerald-400" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="truncate text-sm font-bold text-slate-900 dark:text-slate-100">
                  Prévia: {target.title}
                </span>
                <span className="rounded-md bg-slate-100 px-2 py-0.5 font-mono text-[11px] text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                  {target.route}
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5 dark:border-slate-700 dark:bg-slate-900">
              <button
                type="button"
                onClick={() => setViewport("desktop")}
                title="Visualização Desktop"
                className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-bold ${
                  viewport === "desktop" ? "bg-white text-slate-900 shadow-sm dark:bg-slate-800 dark:text-white" : "text-slate-500"
                }`}
              >
                <Monitor className="size-3.5" />
                <span className="hidden sm:inline">Desktop</span>
              </button>
              <button
                type="button"
                onClick={() => setViewport("mobile")}
                title="Visualização Mobile"
                className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-bold ${
                  viewport === "mobile" ? "bg-white text-slate-900 shadow-sm dark:bg-slate-800 dark:text-white" : "text-slate-500"
                }`}
              >
                <Smartphone className="size-3.5" />
                <span className="hidden sm:inline">Mobile</span>
              </button>
            </div>

            {onEdit && (
              <button
                type="button"
                onClick={onEdit}
                className="inline-flex min-h-8 items-center gap-1.5 rounded-lg bg-[#13335F] px-3 text-xs font-bold text-white hover:opacity-90"
              >
                <Pencil className="size-3" />
                Editar tela
              </button>
            )}

            <button
              type="button"
              onClick={onClose}
              aria-label="Fechar pré-visualização"
              className="inline-flex size-8 items-center justify-center rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              <X className="size-4" />
            </button>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-5 sm:p-6">
          {target.kind === "root" && (
            <>
              {banner.notice && (
                <div
                  className={`mb-4 flex items-center justify-center gap-2 rounded-xl border px-3.5 py-2 text-center text-xs font-medium ${
                    banner.noticeTone === "warning"
                      ? "border-amber-300 bg-amber-50 text-amber-900 dark:border-amber-700/70 dark:bg-amber-950/40 dark:text-amber-200"
                      : "border-sky-200 bg-sky-50 text-sky-900 dark:border-sky-800/70 dark:bg-sky-950/40 dark:text-sky-200"
                  }`}
                >
                  {banner.noticeTone === "warning" ? (
                    <AlertTriangle className="size-3.5 shrink-0 text-amber-600 dark:text-amber-400" />
                  ) : (
                    <Info className="size-3.5 shrink-0 text-[#006B99] dark:text-sky-400" />
                  )}
                  <span>{banner.notice}</span>
                </div>
              )}

              <div className="rounded-2xl bg-gradient-to-br from-[#0E2444] via-[#13335F] to-[#0B4F78] p-6 text-white shadow-md">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-white/80">{banner.eyebrow}</p>
                <h2 className="mt-2 text-xl font-bold sm:text-2xl">{banner.title}</h2>
                <p className="mt-1.5 text-sm text-white/85">{banner.description}</p>
              </div>

              {(config.partitions?.length ? config.partitions : [{ id: "geral", title: "Geral", showTitle: false, layout: config.layout, gridColumns: config.gridColumns }]).map((pt, ptIdx) => {
                const knownIds = new Set((config.partitions ?? []).map((p) => p.id))
                const ptSections = config.sections.filter((sec) => {
                  const pid = sec.partitionId || "geral"
                  if (pid === pt.id) return true
                  return ptIdx === 0 && !knownIds.has(pid)
                })
                const filterOpts = pt.filterOptions?.filter((o) => o.trim().length > 0) ?? []
                const activeOpt = filterOpts.length > 0
                  ? (tabValues[pt.id] && filterOpts.includes(tabValues[pt.id]) ? tabValues[pt.id] : filterOpts[0])
                  : ""
                const visibleSections = filterOpts.length > 0
                  ? ptSections.filter((sec) => !sec.filterValue || sec.filterValue === activeOpt)
                  : ptSections
                if (ptSections.length === 0 && filterOpts.length === 0) return null
                const cols = viewport === "mobile" ? 1 : (pt.gridColumns ?? config.gridColumns)
                return (
                  <div key={pt.id} className="mt-6">
                    {(pt.showTitle !== false || filterOpts.length > 0) && (
                      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                        {pt.showTitle !== false ? (
                          <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">{pt.title}</h3>
                        ) : (
                          <div />
                        )}
                        {filterOpts.length > 0 && (
                          <PreviewSegmentedTabs
                            label={pt.filterLabel?.trim() || "Filtro"}
                            options={filterOpts}
                            value={activeOpt}
                            onChange={(next) => setTabValues((prev) => ({ ...prev, [pt.id]: next }))}
                          />
                        )}
                      </div>
                    )}
                    <div className={`grid gap-3 ${gridClassForCols(cols)}`}>
                      {visibleSections.map((sec) => {
                        const SecIcon = getIcon(sec.icon)
                        return (
                          <div key={sec.id} className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
                            <div className="flex items-start gap-3">
                              <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-sky-50 text-[#006B99] dark:bg-sky-950/60 dark:text-sky-300">
                                <SecIcon className="size-4" />
                              </div>
                              <div className="min-w-0">
                                <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100">{sec.title}</h4>
                                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{sec.description}</p>
                              </div>
                            </div>
                            {sec.items.length > 0 && (
                              <ul className="mt-3 space-y-1 border-t border-slate-100 pt-2 text-xs text-slate-700 dark:border-slate-800 dark:text-slate-300">
                                {sec.items.map((it) => (
                                  <li key={it.id} className="flex items-center justify-between gap-2 py-1">
                                    <span className="truncate">{it.title}</span>
                                    {it.external ? <ExternalLink className="size-3 shrink-0 text-slate-400" /> : <ArrowRight className="size-3 shrink-0 text-slate-400" />}
                                  </li>
                                ))}
                              </ul>
                            )}
                          </div>
                        )
                      })}
                    </div>
                  </div>
                )
              })}
            </>
          )}

          {target.kind === "section" && section && (
            <>
              <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
                <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">{section.title}</h2>
                {section.description && (
                  <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{section.description}</p>
                )}
              </div>
              {renderPartitions(section.partitions ?? [], section.items, config.gridColumns)}
            </>
          )}

          {target.kind === "page" && page && (
            <>
              <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
                <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">{page.title}</h2>
                {page.description && (
                  <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{page.description}</p>
                )}
              </div>
              {renderPartitions(page.partitions ?? [], page.items, config.gridColumns)}
            </>
          )}
        </div>
      </motion.div>
    </div>
  )
}
