"use client"

import { getBreadcrumbs } from "@/lib/navigation"
import { PageHeader } from "@/components/ui-kit/page-header"
import { SectionHeading } from "@/components/ui-kit/section-heading"
import { PartitionedLinks } from "@/components/ui-kit/partitioned-links"
import { useConfiguredPage } from "@/components/site-config-provider"

export function EmergenciaPage() {
  const page = useConfiguredPage(
    "/psb/emergencia",
    "Emergência Socioassistencial",
    "Painéis de monitoramento, mapa de gestão territorial, edição e consulta de famílias.",
  )

  return (
    <div>
      <PageHeader
        breadcrumbs={getBreadcrumbs("/psb/emergencia")}
        eyebrow="Proteção Social Básica"
        title={page.title}
        description={page.description}
      />

      <SectionHeading title="Ferramentas e Painéis" />
      <PartitionedLinks
        partitions={page.partitions}
        items={page.items}
        defaultCols={3}
      />
    </div>
  )
}
