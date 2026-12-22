"use client"

import { getBreadcrumbs } from "@/lib/navigation"
import { PageHeader } from "@/components/ui-kit/page-header"
import { PartitionedLinks } from "@/components/ui-kit/partitioned-links"
import { useConfiguredPage } from "@/components/site-config-provider"

export function FormulariosPage() {
  const page = useConfiguredPage(
    "/cad/forms",
    "Formulários",
    "Formulários eletrônicos do Survey123 para registro de profissionais, ações e entrevistas.",
  )

  return (
    <div>
      <PageHeader
        breadcrumbs={getBreadcrumbs("/cad/forms")}
        eyebrow="Cadastro Único"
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
