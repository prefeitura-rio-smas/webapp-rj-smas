"use client"

import { useState } from "react"
import Link from "next/link"
import { motion } from "framer-motion"
import { ArrowRight, ExternalLink, Info, AlertTriangle } from "lucide-react"
import { NAV_SECTIONS } from "@/lib/navigation"
import { SNAPPY_SPRING } from "@/components/motion/primitives"
import { SectionHeading } from "@/components/ui-kit/section-heading"
import { SegmentedControl } from "@/components/ui-kit/segmented-control"
import { LinkCard } from "@/components/ui-kit/link-card"
import { CardGrid } from "@/components/ui-kit/card-grid"
import { useSiteConfig } from "@/components/site-config-provider"
import { useFavorites } from "@/lib/use-favorites"
import { trackPanelClick } from "@/lib/track-click"
import { getIcon } from "@/lib/icon-map"

export function HomePage() {
  const { config } = useSiteConfig()
  const { favorites } = useFavorites()
  const [selectedFilters, setSelectedFilters] = useState<Record<string, string>>({})
  const sections = config.sections.length > 0
    ? config.sections
    : NAV_SECTIONS
  const homePartitions = config.partitions?.length
    ? config.partitions
    : [{ id: "geral", title: "Geral", showTitle: false, layout: config.layout, gridColumns: config.gridColumns }]
  const knownPartitionIds = new Set(homePartitions.map((p) => p.id))
  const radiusClass = config.cornerRadius === "small"
    ? "rounded-lg"
    : config.cornerRadius === "medium"
      ? "rounded-xl"
      : "rounded-2xl"

  const banner = {
    eyebrow: config.homeBanner?.eyebrow?.trim() || "Secretaria Municipal de Assistência Social",
    title: config.homeBanner?.title?.trim() || "Bem-vindo(a) ao Sistema Integrado SMAS-Rio",
    description:
      config.homeBanner?.description?.trim() ||
      "Acesso centralizado a painéis de monitoramento, formulários, bases de dados e documentação técnica.",
    notice: config.homeBanner?.notice?.trim() || "",
    noticeTone: config.homeBanner?.noticeTone ?? "info",
  }

  return (
    <div>
      {banner.notice && (
        <div
          role="status"
          className={`mb-5 flex items-center justify-center gap-2.5 rounded-2xl border px-4 py-3 text-center text-sm font-medium ${
            banner.noticeTone === "warning"
              ? "border-amber-300 bg-amber-50 text-amber-950 dark:border-amber-700/70 dark:bg-amber-950/40 dark:text-amber-200"
              : "border-sky-200 bg-sky-50 text-sky-950 dark:border-sky-800/70 dark:bg-sky-950/40 dark:text-sky-200"
          }`}
        >
          {banner.noticeTone === "warning" ? (
            <AlertTriangle className="size-4 shrink-0 text-amber-600 dark:text-amber-400" aria-hidden="true" />
          ) : (
            <Info className="size-4 shrink-0 text-[#006B99] dark:text-sky-400" aria-hidden="true" />
          )}
          <p className="leading-relaxed">{banner.notice}</p>
        </div>
      )}
      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={SNAPPY_SPRING}
        className="relative overflow-hidden rounded-3xl border border-white/15 bg-gradient-to-br from-[#0E2444] via-[#13335F] to-[#0B4F78] p-8 text-white shadow-[0_20px_50px_-18px_rgba(19,51,95,0.45)] sm:p-10 hc:border-2 hc:border-border hc:bg-primary hc:bg-none hc:text-primary-foreground"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-25 [background-image:radial-gradient(rgba(255,255,255,0.35)_1px,transparent_1px)] [background-size:22px_22px] hc:hidden"
        />
        <motion.div
          aria-hidden="true"
          animate={{ x: [0, 14, 0], y: [0, -10, 0] }}
          transition={{ duration: 9, repeat: Infinity, ease: "easeInOut" }}
          className="pointer-events-none absolute -right-12 -top-12 size-64 rounded-full bg-cyan-400/25 blur-3xl hc:hidden"
        />
        <motion.div
          aria-hidden="true"
          animate={{ scale: [1, 1.06, 1], opacity: [0.35, 0.55, 0.35] }}
          transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
          className="pointer-events-none absolute right-8 bottom-6 hidden size-28 rounded-full border-2 border-cyan-300/40 bg-cyan-400/10 backdrop-blur-sm sm:block hc:hidden"
        />

        <div className="relative max-w-3xl">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-white/95 backdrop-blur-md hc:border-border hc:bg-transparent hc:px-0 hc:text-primary-foreground">
            <span className="size-1.5 rounded-full bg-cyan-300 hc:hidden" aria-hidden="true" />
            {banner.eyebrow}
          </span>
          <h1 className="mt-4 text-3xl font-bold tracking-tight text-white sm:text-4xl hc:text-primary-foreground">
            {banner.title}
          </h1>
          <p className="mt-3 text-lg text-white/85 hc:text-primary-foreground/90">
            {banner.description}
          </p>
          <div className="mt-6 flex flex-wrap gap-2 hc:hidden">
            {sections.map((section) => (
              <Link
                key={section.id}
                href={section.href}
                className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3.5 py-1.5 text-xs font-semibold text-white/95 backdrop-blur-md transition-all hover:border-white/35 hover:bg-white/20"
              >
                <span>{section.shortTitle}</span>
                <ArrowRight className="size-3.5" aria-hidden="true" />
              </Link>
            ))}
          </div>
        </div>
      </motion.section>

      {favorites.length > 0 && (
        <section aria-label="Meus favoritos" className="mt-12">
          <SectionHeading
            title="Meus favoritos"
            description="Painéis e links fixados por você neste navegador."
          />
          <CardGrid cols={favorites.length === 1 ? 1 : favorites.length === 2 ? 2 : 3}>
            {favorites.map((fav) => (
              <LinkCard
                key={`${fav.title}-${fav.href}`}
                title={fav.title}
                href={fav.href}
                external={fav.external}
                icon={getIcon((fav.iconName as Parameters<typeof getIcon>[0]) || "Star")}
                iconName={fav.iconName}
              />
            ))}
          </CardGrid>
        </section>
      )}

      <SectionHeading
        title="Áreas de atuação"
        description="Escolha uma área para acessar seus sistemas, painéis e documentos."
      />

      {homePartitions.map((partition, partitionIndex) => {
        const partitionSections = sections.filter((section) => {
          const pid = "partitionId" in section && section.partitionId ? section.partitionId : "geral"
          if (pid === partition.id) return true
          return partitionIndex === 0 && !knownPartitionIds.has(pid)
        })
        const filterOptions = partition.filterOptions?.filter((opt) => opt.trim().length > 0) ?? []
        const hasFilter = filterOptions.length > 0
        const activeFilter = hasFilter
          ? (selectedFilters[partition.id] && filterOptions.includes(selectedFilters[partition.id])
              ? selectedFilters[partition.id]
              : filterOptions[0])
          : ""
        const visibleSections = hasFilter
          ? partitionSections.filter((section) => {
              const fv = "filterValue" in section ? section.filterValue : undefined
              return !fv || fv === activeFilter
            })
          : partitionSections

        if (partitionSections.length === 0 && !hasFilter) return null

        const cols = partition.gridColumns ?? config.gridColumns
        const gridClass = cols === 1
          ? "lg:grid-cols-1"
          : cols === 3
            ? "lg:grid-cols-3"
            : cols === 4
              ? "lg:grid-cols-4"
              : "lg:grid-cols-2"
        const pLayout = partition.layout ?? config.layout
        const layoutClass = pLayout === "compact"
          ? "p-4"
          : pLayout === "wide"
            ? "p-8"
            : "p-6"
        const cardClass = pLayout === "compact"
          ? "divide-y divide-border"
          : ""
        const showHeader = partition.showTitle !== false

        return (
          <div
            key={partition.id}
            className={partitionIndex === 0 ? "" : showHeader ? "mt-10" : "mt-6"}
          >
            {(showHeader || hasFilter) && (
              <div className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                {showHeader ? (
                  <SectionHeading title={partition.title} className="mb-0 mt-0 flex-1" />
                ) : (
                  <div />
                )}
                {hasFilter && (
                  <SegmentedControl
                    label={partition.filterLabel?.trim() || "Filtro"}
                    options={filterOptions}
                    value={activeFilter}
                    onChange={(nextValue) =>
                      setSelectedFilters((prev) => ({ ...prev, [partition.id]: nextValue }))
                    }
                  />
                )}
              </div>
            )}
            <div className={`grid gap-6 ${gridClass}`}>
              {visibleSections.map((section, sectionIdx) => {
          const SectionIcon = "icon" in section && typeof section.icon === "string" ? getIcon(section.icon) : section.icon
          return (
            <motion.section
              key={section.id}
              aria-labelledby={`home-section-${section.id}`}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ ...SNAPPY_SPRING, delay: sectionIdx * 0.04 }}
              whileHover={{ y: -4 }}
              className={`group flex flex-col justify-between ${radiusClass} border border-border/90 bg-card/95 ${layoutClass} shadow-[0_4px_20px_-8px_rgba(15,28,46,0.08)] ring-1 ring-black/[0.02] transition-all duration-200 hover:border-primary/40 hover:shadow-[0_16px_36px_-12px_rgba(0,107,153,0.18)] dark:ring-white/[0.04] hc:border-2 hc:bg-card hc:shadow-none`}
            >
              <div>
                <div className="flex items-start gap-4">
                  <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-accent to-accent/60 text-accent-foreground shadow-sm transition-transform duration-200 group-hover:scale-105 hc:border hc:border-border hc:bg-none">
                    <SectionIcon className="size-6" aria-hidden="true" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3
                      id={`home-section-${section.id}`}
                      className="text-xl font-semibold text-foreground"
                    >
                      {section.title}
                    </h3>
                    <p className="mt-1 text-base text-muted-foreground">
                      {section.description}
                    </p>
                  </div>
                </div>

                <ul role="list" className={`mt-5 divide-y divide-border border-y border-border ${cardClass}`}>
                  {section.items.map((item) => {
                    const ItemIcon = typeof item.icon === "string" ? getIcon(item.icon) : item.icon
                    if (!item.href) {
                      return (
                        <li key={item.id}>
                          <div
                            aria-disabled="true"
                            className="flex min-h-11 items-center justify-between gap-3 py-2.5 text-[0.95rem] font-medium text-muted-foreground opacity-70 cursor-not-allowed"
                          >
                            <span className="flex min-w-0 items-center gap-3">
                              <ItemIcon className="size-4 shrink-0" aria-hidden="true" />
                              <span className="truncate">{item.title}</span>
                            </span>
                            <span className="shrink-0 rounded-full bg-muted px-2.5 py-0.5 text-xs font-semibold text-muted-foreground">
                              Em breve
                            </span>
                          </div>
                        </li>
                      )
                    }

                    if (item.external) {
                      return (
                        <li key={item.id}>
                          <a
                            href={item.href}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={() => trackPanelClick({ title: item.title, href: item.href, external: true })}
                            className="group flex min-h-11 items-center justify-between gap-3 rounded-lg px-2 py-2.5 text-[0.95rem] font-medium text-foreground transition-colors hover:bg-accent hover:text-accent-foreground"
                          >
                            <span className="flex min-w-0 items-center gap-3">
                              <ItemIcon
                                className="size-4 shrink-0 text-accent-foreground"
                                aria-hidden="true"
                              />
                              <span className="truncate">{item.title}</span>
                            </span>
                            <ExternalLink
                              className="size-4 shrink-0 text-muted-foreground group-hover:text-accent-foreground"
                              aria-hidden="true"
                            />
                            <span className="sr-only">(abre em nova aba)</span>
                          </a>
                        </li>
                      )
                    }

                    return (
                      <li key={item.id}>
                        <Link
                          href={item.href}
                          className="group flex min-h-11 items-center justify-between gap-3 rounded-lg px-2 py-2.5 text-[0.95rem] font-medium text-foreground transition-colors hover:bg-accent hover:text-accent-foreground"
                        >
                          <span className="flex min-w-0 items-center gap-3">
                            <ItemIcon
                              className="size-4 shrink-0 text-accent-foreground"
                              aria-hidden="true"
                            />
                            <span className="truncate">{item.title}</span>
                          </span>
                          <ArrowRight
                            className="size-4 shrink-0 text-muted-foreground group-hover:text-accent-foreground"
                            aria-hidden="true"
                          />
                        </Link>
                      </li>
                    )
                  })}
                </ul>
              </div>

              <div className="mt-5 pt-1">
                <Link
                  href={section.href}
                  className="inline-flex min-h-11 items-center gap-2 rounded-xl px-3 py-2 text-[0.95rem] font-semibold text-accent-foreground transition-colors hover:bg-accent"
                >
                  <span>Acessar {section.shortTitle}</span>
                  <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
              </div>
            </motion.section>
          )
        })}
            </div>
          </div>
        )
      })}
    </div>
  )
}
