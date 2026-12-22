"use client"

import { useState } from "react"
import type { ConfigLink, Partition } from "@/lib/site-config"
import { getIcon } from "@/lib/icon-map"
import { CardGrid } from "@/components/ui-kit/card-grid"
import { LinkCard } from "@/components/ui-kit/link-card"
import { ActionGroupCard } from "@/components/ui-kit/action-group-card"
import { SectionHeading } from "@/components/ui-kit/section-heading"
import { SegmentedControl } from "@/components/ui-kit/segmented-control"

interface PartitionedLinksProps {
  partitions?: Partition[]
  items: ConfigLink[]
  defaultCols?: 1 | 2 | 3 | 4
}

export function PartitionedLinks({
  partitions,
  items,
  defaultCols = 2,
}: PartitionedLinksProps) {
  const [selectedFilters, setSelectedFilters] = useState<Record<string, string>>({})

  const activePartitions: Partition[] =
    partitions && partitions.length > 0
      ? partitions
      : [{ id: "geral", title: "Geral", showTitle: false, layout: "cards", gridColumns: defaultCols }]

  const knownIds = new Set(activePartitions.map((p) => p.id))

  return (
    <div>
      {activePartitions.map((partition, index) => {
        const partitionItems = items.filter((item) => {
          const pid = item.partitionId ?? "geral"
          if (pid === partition.id) return true
          return index === 0 && !knownIds.has(pid)
        })

        const filterOptions = partition.filterOptions?.filter((opt) => opt.trim().length > 0) ?? []
        const hasFilter = filterOptions.length > 0
        const activeFilter = hasFilter
          ? (selectedFilters[partition.id] && filterOptions.includes(selectedFilters[partition.id])
              ? selectedFilters[partition.id]
              : filterOptions[0])
          : ""

        const visibleItems = hasFilter
          ? partitionItems.filter((item) => !item.filterValue || item.filterValue === activeFilter)
          : partitionItems

        if (partitionItems.length === 0 && !hasFilter) return null

        const showHeader = partition.showTitle !== false
        const cols = partition.gridColumns ?? defaultCols

        return (
          <div
            key={partition.id}
            className={index === 0 ? "" : showHeader ? "mt-10" : "mt-4 sm:mt-6"}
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
            {visibleItems.length > 0 ? (
              <CardGrid cols={cols}>
                {visibleItems.map((item) =>
                  item.subLinks && item.subLinks.length > 0 ? (
                    <ActionGroupCard
                      key={item.id}
                      title={item.title}
                      description={partition.layout === "compact" ? undefined : item.description}
                      icon={getIcon(item.icon)}
                      actions={item.subLinks.map((sub) => ({
                        label: sub.label,
                        href: sub.comingSoon ? "" : sub.href,
                      }))}
                    />
                  ) : (
                    <LinkCard
                      key={item.id}
                      title={item.title}
                      description={partition.layout === "compact" ? undefined : item.description}
                      href={item.href}
                      external={item.external}
                      comingSoon={item.comingSoon}
                      highlighted={item.highlighted}
                      badge={item.badge}
                      icon={getIcon(item.icon)}
                    />
                  ),
                )}
              </CardGrid>
            ) : (
              <p className="rounded-xl border border-dashed border-border px-4 py-6 text-center text-sm text-muted-foreground">
                Nenhum item configurado para &ldquo;{activeFilter}&rdquo;.
              </p>
            )}
          </div>
        )
      })}
    </div>
  )
}
