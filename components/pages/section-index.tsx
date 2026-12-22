"use client"

import { getBreadcrumbs, getSectionById, type NavSection } from "@/lib/navigation"
import { PageHeader } from "@/components/ui-kit/page-header"
import { PartitionedLinks } from "@/components/ui-kit/partitioned-links"
import { useSiteConfig } from "@/components/site-config-provider"
import type { ConfigLink } from "@/lib/site-config"

interface SectionIndexProps {
  sectionId: NavSection["id"]
}

export function SectionIndex({ sectionId }: SectionIndexProps) {
  const { config } = useSiteConfig()
  const baseSection = getSectionById(sectionId)
  const configured = config.sections.find((item) => item.id === sectionId)
  const section = configured ?? baseSection
  const defaultCols = section.items.length === 2 || section.items.length === 4 ? 2 : 3

  const items: ConfigLink[] = section.items.map((item) => ({
    id: item.id,
    title: item.title,
    description: item.description ?? "",
    href: item.href,
    external: Boolean(item.external),
    targetType: item.external ? "link" : "page",
    icon: "icon" in item && typeof item.icon === "string" ? item.icon : "Home",
    partitionId: "partitionId" in item ? item.partitionId : "geral",
  }))

  return (
    <div>
      <PageHeader
        breadcrumbs={getBreadcrumbs(section.href)}
        eyebrow="Área de atuação"
        title={section.title}
        description={section.description}
      />

      <PartitionedLinks
        partitions={configured?.partitions}
        items={items}
        defaultCols={defaultCols}
      />
    </div>
  )
}
