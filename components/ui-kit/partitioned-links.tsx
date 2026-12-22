import type { ConfigLink, Partition } from "@/lib/site-config"
import { getIcon } from "@/lib/icon-map"
import { CardGrid } from "@/components/ui-kit/card-grid"
import { LinkCard } from "@/components/ui-kit/link-card"
import { SectionHeading } from "@/components/ui-kit/section-heading"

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

        if (partitionItems.length === 0) return null

        const showHeader = activePartitions.length > 1 && partition.showTitle !== false
        const cols = partition.gridColumns ?? defaultCols

        return (
          <div
            key={partition.id}
            className={index === 0 ? "" : showHeader ? "mt-10" : "mt-4 sm:mt-6"}
          >
            {showHeader && <SectionHeading title={partition.title} className="mb-5" />}
            <CardGrid cols={cols}>
              {partitionItems.map((item) => (
                <LinkCard
                  key={item.id}
                  title={item.title}
                  description={partition.layout === "compact" ? undefined : item.description}
                  href={item.href}
                  external={item.external}
                  icon={getIcon(item.icon)}
                />
              ))}
            </CardGrid>
          </div>
        )
      })}
    </div>
  )
}
