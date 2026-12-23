"use client"

import { useState } from "react"
import { ArrowDown, ArrowUp, ChevronDown, ChevronRight, Eye, EyeOff, RotateCcw } from "lucide-react"
import type { SiteConfig } from "@/lib/site-config"
import { getOrderedSidebarSections } from "@/lib/sidebar-order"

interface SidebarOrderEditorProps {
  config: SiteConfig
  onChange: (next: SiteConfig) => void
}

function moveInArray(list: string[], index: number, delta: -1 | 1): string[] {
  const target = index + delta
  if (target < 0 || target >= list.length) return list
  const next = [...list]
  const [moved] = next.splice(index, 1)
  next.splice(target, 0, moved)
  return next
}

export function SidebarOrderEditor({ config, onChange }: SidebarOrderEditorProps) {
  const [expandedSectionId, setExpandedSectionId] = useState<string | null>(null)
  const orderedSections = getOrderedSidebarSections(config.sections, config.sidebar, { includeHidden: true })
  const hiddenSectionIds = new Set(config.sidebar?.hiddenSectionIds ?? [])
  const hiddenItemIds = new Set(config.sidebar?.hiddenItemIds ?? [])
  const hasCustomSidebar = Boolean(
    config.sidebar &&
      ((config.sidebar.sectionOrder?.length ?? 0) > 0 ||
        (config.sidebar.hiddenSectionIds?.length ?? 0) > 0 ||
        Object.keys(config.sidebar.itemOrderBySection ?? {}).length > 0 ||
        (config.sidebar.hiddenItemIds?.length ?? 0) > 0),
  )

  const currentSectionOrder = orderedSections.map((s) => s.id)

  const moveSection = (index: number, delta: -1 | 1) => {
    const nextOrder = moveInArray(currentSectionOrder, index, delta)
    onChange({
      ...config,
      sidebar: {
        ...config.sidebar,
        sectionOrder: nextOrder,
      },
    })
  }

  const toggleSectionVisibility = (sectionId: string) => {
    const nextHidden = new Set(config.sidebar?.hiddenSectionIds ?? [])
    if (nextHidden.has(sectionId)) {
      nextHidden.delete(sectionId)
    } else {
      nextHidden.add(sectionId)
    }
    onChange({
      ...config,
      sidebar: {
        ...config.sidebar,
        hiddenSectionIds: Array.from(nextHidden),
      },
    })
  }

  const moveItem = (sectionId: string, itemIds: string[], index: number, delta: -1 | 1) => {
    const nextOrder = moveInArray(itemIds, index, delta)
    onChange({
      ...config,
      sidebar: {
        ...config.sidebar,
        itemOrderBySection: {
          ...(config.sidebar?.itemOrderBySection ?? {}),
          [sectionId]: nextOrder,
        },
      },
    })
  }

  const toggleItemVisibility = (sectionId: string, itemId: string) => {
    const key = `${sectionId}:${itemId}`
    const nextHidden = new Set(config.sidebar?.hiddenItemIds ?? [])
    if (nextHidden.has(key) || nextHidden.has(itemId)) {
      nextHidden.delete(key)
      nextHidden.delete(itemId)
    } else {
      nextHidden.add(key)
    }
    onChange({
      ...config,
      sidebar: {
        ...config.sidebar,
        hiddenItemIds: Array.from(nextHidden),
      },
    })
  }

  return (
    <details className="group mb-4 rounded-xl border border-slate-200 dark:border-slate-700">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-2 px-3 py-3 [&::-webkit-details-marker]:hidden">
        <span>
          <span className="text-sm font-bold text-slate-800 dark:text-slate-100">Ordem do menu lateral (Sidebar)</span>
          <span className="mt-0.5 block text-xs text-slate-500 dark:text-slate-400">
            Reordene ou oculte seções e itens exibidos na barra lateral.
          </span>
        </span>
        <ChevronDown className="size-4 shrink-0 text-slate-400 transition-transform duration-200 group-open:rotate-180" aria-hidden="true" />
      </summary>

      <div className="space-y-2 border-t border-slate-100 p-3 dark:border-slate-800">
        {orderedSections.map((section, idx) => {
          const isHidden = hiddenSectionIds.has(section.id)
          const isExpanded = expandedSectionId === section.id
          const itemIds = section.items.map((i) => i.id)

          return (
            <div key={section.id} className="rounded-lg border border-slate-200 bg-slate-50/70 p-2 dark:border-slate-700 dark:bg-slate-900/60">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setExpandedSectionId(isExpanded ? null : section.id)}
                  aria-label={`Expandir subitens de ${section.title}`}
                  className="inline-flex size-6 shrink-0 items-center justify-center rounded text-slate-500 hover:bg-white dark:hover:bg-slate-800"
                >
                  {isExpanded ? <ChevronDown className="size-3.5" /> : <ChevronRight className="size-3.5" />}
                </button>

                <span className={`min-w-0 flex-1 truncate text-xs font-bold ${isHidden ? "text-slate-400 line-through" : "text-slate-800 dark:text-slate-100"}`}>
                  {section.title}
                </span>

                <button
                  type="button"
                  onClick={() => moveSection(idx, -1)}
                  disabled={idx === 0}
                  title="Mover para cima"
                  aria-label={`Mover ${section.title} para cima`}
                  className="inline-flex size-6 items-center justify-center rounded border border-slate-200 bg-white text-slate-600 hover:bg-slate-100 disabled:opacity-30 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
                >
                  <ArrowUp className="size-3" />
                </button>
                <button
                  type="button"
                  onClick={() => moveSection(idx, 1)}
                  disabled={idx === orderedSections.length - 1}
                  title="Mover para baixo"
                  aria-label={`Mover ${section.title} para baixo`}
                  className="inline-flex size-6 items-center justify-center rounded border border-slate-200 bg-white text-slate-600 hover:bg-slate-100 disabled:opacity-30 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
                >
                  <ArrowDown className="size-3" />
                </button>
                <button
                  type="button"
                  onClick={() => toggleSectionVisibility(section.id)}
                  title={isHidden ? "Mostrar na sidebar" : "Ocultar na sidebar"}
                  aria-label={isHidden ? `Mostrar ${section.title} na sidebar` : `Ocultar ${section.title} na sidebar`}
                  className={`inline-flex size-6 items-center justify-center rounded border ${
                    isHidden
                      ? "border-amber-300 bg-amber-50 text-amber-700 dark:border-amber-700 dark:bg-amber-950/40 dark:text-amber-300"
                      : "border-slate-200 bg-white text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
                  }`}
                >
                  {isHidden ? <EyeOff className="size-3" /> : <Eye className="size-3" />}
                </button>
              </div>

              {isExpanded && (
                <div className="mt-2 space-y-1 border-t border-slate-200/80 pl-6 pt-2 dark:border-slate-700/80">
                  {section.items.length === 0 ? (
                    <p className="text-[11px] text-slate-400">Nenhum subitem nesta seção.</p>
                  ) : (
                    section.items.map((item, itemIdx) => {
                      const itemHidden = hiddenItemIds.has(`${section.id}:${item.id}`) || hiddenItemIds.has(item.id)
                      return (
                        <div key={item.id} className="flex items-center gap-1.5 rounded bg-white px-2 py-1 dark:bg-slate-800/80">
                          <span className={`min-w-0 flex-1 truncate text-[11px] font-medium ${itemHidden ? "text-slate-400 line-through" : "text-slate-700 dark:text-slate-200"}`}>
                            {item.title}
                          </span>
                          <button
                            type="button"
                            onClick={() => moveItem(section.id, itemIds, itemIdx, -1)}
                            disabled={itemIdx === 0}
                            title="Subir item"
                            className="inline-flex size-5 items-center justify-center rounded text-slate-500 hover:bg-slate-100 disabled:opacity-30 dark:hover:bg-slate-700"
                          >
                            <ArrowUp className="size-2.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => moveItem(section.id, itemIds, itemIdx, 1)}
                            disabled={itemIdx === section.items.length - 1}
                            title="Descer item"
                            className="inline-flex size-5 items-center justify-center rounded text-slate-500 hover:bg-slate-100 disabled:opacity-30 dark:hover:bg-slate-700"
                          >
                            <ArrowDown className="size-2.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => toggleItemVisibility(section.id, item.id)}
                            title={itemHidden ? "Mostrar item" : "Ocultar item"}
                            className={`inline-flex size-5 items-center justify-center rounded ${
                              itemHidden ? "text-amber-600 dark:text-amber-400" : "text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-700"
                            }`}
                          >
                            {itemHidden ? <EyeOff className="size-2.5" /> : <Eye className="size-2.5" />}
                          </button>
                        </div>
                      )
                    })
                  )}
                </div>
              )}
            </div>
          )
        })}

        {hasCustomSidebar && (
          <button
            type="button"
            onClick={() => onChange({ ...config, sidebar: undefined })}
            className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
          >
            <RotateCcw className="size-3" />
            Restaurar ordem padrão
          </button>
        )}
      </div>
    </details>
  )
}
