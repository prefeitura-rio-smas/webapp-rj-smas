"use client"

import Link from "next/link"
import { ArrowRight, ExternalLink } from "lucide-react"
import { NAV_SECTIONS } from "@/lib/navigation"
import { SectionHeading } from "@/components/ui-kit/section-heading"
import { useSiteConfig } from "@/components/site-config-provider"
import { getIcon } from "@/lib/icon-map"

export function HomePage() {
  const { config } = useSiteConfig()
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

  return (
    <div>
      <section className="relative overflow-hidden rounded-3xl bg-primary p-8 text-primary-foreground shadow-sm sm:p-10 hc:border-2 hc:border-border">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-12 -top-12 size-56 rounded-full bg-brand/20 blur-2xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute right-8 bottom-6 hidden size-28 rounded-full border-4 border-brand/35 sm:block hc:hidden"
        />

        <div className="relative max-w-3xl">
          <p className="text-sm font-semibold uppercase tracking-wider text-primary-foreground/85">
            Secretaria Municipal de Assistência Social
          </p>
          <h1 className="mt-2 text-3xl font-bold text-primary-foreground sm:text-4xl">
            Bem-vindo(a) ao Sistema Integrado SMAS-Rio
          </h1>
          <p className="mt-3 text-lg text-primary-foreground/90">
            Acesso centralizado a painéis de monitoramento, formulários, bases de dados e documentação técnica.
          </p>
        </div>
      </section>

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
        if (partitionSections.length === 0) return null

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
        const showHeader = homePartitions.length > 1 && partition.showTitle !== false

        return (
          <div
            key={partition.id}
            className={partitionIndex === 0 ? "" : showHeader ? "mt-10" : "mt-6"}
          >
            {showHeader && <SectionHeading title={partition.title} className="mb-5" />}
            <div className={`grid gap-6 ${gridClass}`}>
              {partitionSections.map((section) => {
          const SectionIcon = "icon" in section && typeof section.icon === "string" ? getIcon(section.icon) : section.icon
          return (
            <section
              key={section.id}
              aria-labelledby={`home-section-${section.id}`}
              className={`flex flex-col justify-between ${radiusClass} border border-border bg-card ${layoutClass} shadow-sm hc:border-2`}
            >
              <div>
                <div className="flex items-start gap-4">
                  <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-accent text-accent-foreground hc:border hc:border-border">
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
            </section>
          )
        })}
            </div>
          </div>
        )
      })}
    </div>
  )
}
