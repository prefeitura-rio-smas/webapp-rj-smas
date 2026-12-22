"use client"

import { getBreadcrumbs } from "@/lib/navigation"
import { PageHeader } from "@/components/ui-kit/page-header"
import { SectionHeading } from "@/components/ui-kit/section-heading"
import { PartitionedLinks } from "@/components/ui-kit/partitioned-links"
import { CardGrid } from "@/components/ui-kit/card-grid"
import { LinkCard } from "@/components/ui-kit/link-card"
import { useConfiguredPage } from "@/components/site-config-provider"
import { getIcon } from "@/lib/icon-map"

export function CartaoProtegePage() {
  const page = useConfiguredPage(
    "/psb/cartao",
    "Cartão Protege SUAS",
    "Formulários, painéis de monitoramento, consulta de cartões e legislação de referência.",
  )

  const hasCustomPartitions = (page.partitions?.length ?? 0) > 1

  return (
    <div>
      <PageHeader
        breadcrumbs={getBreadcrumbs("/psb/cartao")}
        eyebrow="Proteção Social Básica"
        title={page.title}
        description={page.description}
      />

      {hasCustomPartitions ? (
        <PartitionedLinks
          partitions={page.partitions}
          items={page.items}
          defaultCols={2}
        />
      ) : (
        <>
          <SectionHeading title="Ferramentas" />
          <CardGrid cols={page.partitions?.[0]?.gridColumns ?? 2}>
            {page.items.slice(0, 4).map((tool) => (
              <LinkCard
                key={tool.id}
                title={tool.title}
                description={tool.description}
                href={tool.href}
                external={tool.external !== false}
                icon={getIcon(tool.icon)}
              />
            ))}
          </CardGrid>

          {page.items.length > 4 && (
            <>
              <SectionHeading title="Documentação" />
              <CardGrid cols={3}>
                {page.items.slice(4).map((doc) => (
                  <LinkCard
                    key={doc.id}
                    title={doc.title}
                    description={doc.description}
                    href={doc.href}
                    external={doc.external !== false}
                    icon={getIcon(doc.icon)}
                  />
                ))}
              </CardGrid>
            </>
          )}
        </>
      )}
    </div>
  )
}
