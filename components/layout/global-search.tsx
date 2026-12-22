"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import { createPortal } from "react-dom"
import { useRouter } from "next/navigation"
import { AnimatePresence, motion } from "framer-motion"
import { ArrowRight, ExternalLink, Search, X } from "lucide-react"
import { useSiteConfig } from "@/components/site-config-provider"
import { getIcon } from "@/lib/icon-map"
import { trackPanelClick } from "@/lib/track-click"
import type { IconName } from "@/lib/site-config"

type SearchEntry = {
  id: string
  title: string
  description: string
  context: string
  href: string
  external: boolean
  comingSoon?: boolean
  badge?: string
  filterValue?: string
  icon: IconName
}

export function GlobalSearch() {
  const { config } = useSiteConfig()
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [mounted, setMounted] = useState(false)
  const [query, setQuery] = useState("")
  const [activeIndex, setActiveIndex] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    setMounted(true)
  }, [])

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault()
        setOpen((prev) => !prev)
      } else if (e.key === "Escape") {
        setOpen(false)
      }
    }
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [])

  useEffect(() => {
    if (open) {
      setQuery("")
      setActiveIndex(0)
      window.setTimeout(() => inputRef.current?.focus(), 30)
    }
  }, [open])

  const entries = useMemo(() => {
    const list: SearchEntry[] = []
    const seen = new Set<string>()

    const push = (entry: SearchEntry) => {
      const key = `${entry.title}|${entry.href}|${entry.context}|${entry.filterValue ?? ""}`
      if (seen.has(key)) return
      seen.add(key)
      list.push(entry)
    }

    for (const sec of config.sections) {
      push({
        id: `sec:${sec.id}`,
        title: sec.title,
        description: sec.description,
        context: "Área de atuação",
        href: sec.href,
        external: false,
        icon: sec.icon,
      })

      for (const item of sec.items) {
        const isPage = (item.targetType ?? (item.external ? "link" : "page")) === "page"
        push({
          id: `sec-item:${sec.id}:${item.id}`,
          title: item.title,
          description: item.description,
          context: sec.shortTitle || sec.title,
          href: item.href,
          external: !isPage,
          comingSoon: item.comingSoon || !item.href?.trim(),
          badge: item.badge,
          filterValue: item.filterValue,
          icon: item.icon,
        })
      }
    }

    for (const page of config.pages ?? []) {
      const parentSec = config.sections.find((s) =>
        s.items.some((it) => it.href === page.route || it.pageSlug === page.route),
      )
      const pageContext = parentSec ? `${parentSec.shortTitle || parentSec.title} › ${page.title}` : page.title

      push({
        id: `page:${page.route}`,
        title: page.title,
        description: page.description,
        context: parentSec ? parentSec.shortTitle || parentSec.title : "Página",
        href: page.route,
        external: false,
        icon: "FileText",
      })

      for (const item of page.items) {
        if (item.subLinks && item.subLinks.length > 0) {
          for (const sub of item.subLinks) {
            push({
              id: `sub:${page.route}:${item.id}:${sub.id}`,
              title: `${item.title} — ${sub.label}`,
              description: item.description,
              context: pageContext,
              href: sub.href,
              external: true,
              comingSoon: sub.comingSoon || !sub.href?.trim(),
              filterValue: item.filterValue,
              icon: item.icon,
            })
          }
        } else {
          const isPage = (item.targetType ?? (item.external ? "link" : "page")) === "page"
          push({
            id: `pitem:${page.route}:${item.id}`,
            title: item.title,
            description: item.description,
            context: pageContext,
            href: item.href,
            external: !isPage,
            comingSoon: item.comingSoon || !item.href?.trim(),
            badge: item.badge,
            filterValue: item.filterValue,
            icon: item.icon,
          })
        }
      }
    }

    for (const shared of config.sharedItems ?? []) {
      push({
        id: `shared:${shared.id}`,
        title: shared.title,
        description: shared.description,
        context: "Recurso global",
        href: shared.href,
        external: Boolean(shared.external),
        comingSoon: shared.comingSoon || !shared.href?.trim(),
        badge: shared.badge,
        icon: shared.icon,
      })
    }

    return list
  }, [config])

  const results = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return entries.slice(0, 8)
    return entries
      .filter(
        (e) =>
          e.title.toLowerCase().includes(q) ||
          e.description.toLowerCase().includes(q) ||
          e.context.toLowerCase().includes(q) ||
          (e.filterValue ?? "").toLowerCase().includes(q),
      )
      .slice(0, 12)
  }, [entries, query])

  const navigateTo = (entry: SearchEntry) => {
    if (entry.comingSoon || !entry.href) return
    trackPanelClick({ title: entry.title, href: entry.href, external: entry.external })
    setOpen(false)
    if (entry.external) {
      window.open(entry.href, "_blank", "noopener,noreferrer")
    } else {
      router.push(entry.href)
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Buscar painéis, formulários e páginas"
        title="Buscar painéis"
        className="inline-flex h-11 items-center gap-2.5 rounded-xl border border-border bg-card px-3.5 text-sm text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground hc:border-2"
      >
        <Search className="size-4 shrink-0 text-foreground" aria-hidden="true" />
        <span className="hidden sm:inline">Buscar painéis...</span>
      </button>

      {mounted &&
        createPortal(
          <AnimatePresence>
            {open && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.14 }}
                className="fixed inset-0 z-[120] flex items-start justify-center bg-slate-950/50 p-4 pt-16 backdrop-blur-sm sm:pt-24"
                role="dialog"
                aria-modal="true"
                aria-label="Busca global do sistema"
              >
                <button type="button" className="absolute inset-0 cursor-default" aria-label="Fechar busca" onClick={() => setOpen(false)} />

                <motion.div
                  initial={{ opacity: 0, scale: 0.96, y: -8 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.96, y: -8 }}
                  transition={{ duration: 0.16 }}
                  className="relative z-10 flex max-h-[75vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-2xl hc:border-2"
                >
                  <div className="flex items-center gap-3 border-b border-border px-4 py-3">
                    <Search className="size-5 shrink-0 text-muted-foreground" aria-hidden="true" />
                    <input
                      ref={inputRef}
                      type="text"
                      value={query}
                      onChange={(e) => {
                        setQuery(e.target.value)
                        setActiveIndex(0)
                      }}
                      onKeyDown={(e) => {
                        if (e.key === "ArrowDown") {
                          e.preventDefault()
                          setActiveIndex((i) => Math.min(results.length - 1, i + 1))
                        } else if (e.key === "ArrowUp") {
                          e.preventDefault()
                          setActiveIndex((i) => Math.max(0, i - 1))
                        } else if (e.key === "Enter" && results[activeIndex]) {
                          e.preventDefault()
                          navigateTo(results[activeIndex])
                        }
                      }}
                      placeholder="Digite o nome do painel, formulário, área ou ano..."
                      className="h-9 flex-1 bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground"
                    />
                    <button
                      type="button"
                      onClick={() => setOpen(false)}
                      aria-label="Fechar busca"
                      className="flex size-8 items-center justify-center rounded-lg text-muted-foreground hover:bg-accent hover:text-accent-foreground"
                    >
                      <X className="size-4" />
                    </button>
                  </div>

                  <div className="flex-1 overflow-y-auto p-2">
                    {results.length === 0 ? (
                      <p className="py-10 text-center text-sm text-muted-foreground">
                        Nenhum resultado encontrado para &ldquo;{query}&rdquo;.
                      </p>
                    ) : (
                      <ul role="listbox" className="space-y-1">
                        {results.map((entry, idx) => {
                          const Icon = getIcon(entry.icon)
                          const isActive = idx === activeIndex
                          const disabled = Boolean(entry.comingSoon || !entry.href)
                          return (
                            <li key={entry.id}>
                              <button
                                type="button"
                                disabled={disabled}
                                onMouseEnter={() => setActiveIndex(idx)}
                                onClick={() => navigateTo(entry)}
                                className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors ${
                                  disabled
                                    ? "cursor-not-allowed opacity-60"
                                    : isActive
                                      ? "bg-accent text-accent-foreground"
                                      : "hover:bg-accent/60"
                                }`}
                              >
                                <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-muted text-foreground">
                                  <Icon className="size-4" />
                                </span>
                                <span className="min-w-0 flex-1">
                                  <span className="flex flex-wrap items-center gap-1.5">
                                    <span className="truncate text-sm font-semibold text-foreground">{entry.title}</span>
                                    {entry.filterValue && (
                                      <span className="rounded-full bg-muted px-2 py-0.5 text-[10px] font-semibold text-muted-foreground">
                                        {entry.filterValue}
                                      </span>
                                    )}
                                    {disabled ? (
                                      <span className="rounded-full bg-muted px-2 py-0.5 text-[10px] font-semibold text-muted-foreground">
                                        Em breve
                                      </span>
                                    ) : entry.badge ? (
                                      <span className="rounded-full bg-accent px-2 py-0.5 text-[10px] font-semibold text-accent-foreground">
                                        {entry.badge}
                                      </span>
                                    ) : null}
                                  </span>
                                  <span className="block truncate text-xs text-muted-foreground">{entry.context}</span>
                                </span>
                                {!disabled && (
                                  entry.external ? (
                                    <ExternalLink className="size-4 shrink-0 text-muted-foreground" />
                                  ) : (
                                    <ArrowRight className="size-4 shrink-0 text-muted-foreground" />
                                  )
                                )}
                              </button>
                            </li>
                          )
                        })}
                      </ul>
                    )}
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body,
        )}
    </>
  )
}
