"use client"

import { getBreadcrumbs } from "@/lib/navigation"
import { PageHeader } from "@/components/ui-kit/page-header"
import { PartitionedLinks } from "@/components/ui-kit/partitioned-links"
import { useConfiguredPage } from "@/components/site-config-provider"

export function DocumentacaoPage() {
  const page = useConfiguredPage(
    "/psb/docs",
    "Documentação",
    "Acervo técnico, procedimentos operacionais, matriz de responsabilidade e planos de ação.",
  )

  return (
    <div>
      <PageHeader
        breadcrumbs={getBreadcrumbs("/psb/docs")}
        eyebrow="Proteção Social Básica"
        title={page.title}
        description={page.description}
      />

      <PartitionedLinks
        partitions={page.partitions}
        items={page.items}
        defaultCols={2}
      />
    </div>
  )
}
