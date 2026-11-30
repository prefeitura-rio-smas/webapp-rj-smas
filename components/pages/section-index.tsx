import { getBreadcrumbs, getSectionById, type NavSection } from "@/lib/navigation"
import { PageHeader } from "@/components/ui-kit/page-header"
import { CardGrid } from "@/components/ui-kit/card-grid"
import { LinkCard } from "@/components/ui-kit/link-card"

interface SectionIndexProps {
  sectionId: NavSection["id"]
}

export function SectionIndex({ sectionId }: SectionIndexProps) {
  const section = getSectionById(sectionId)
  const cols = section.items.length === 2 || section.items.length === 4 ? 2 : 3

  return (
    <div>
      <PageHeader
        breadcrumbs={getBreadcrumbs(section.href)}
        eyebrow="Área de atuação"
        title={section.title}
        description={section.description}
      />

      <CardGrid cols={cols}>
        {section.items.map((item) => (
          <LinkCard
            key={item.id}
            title={item.title}
            description={item.description}
            href={item.href}
            external={item.external}
            icon={item.icon}
          />
        ))}
      </CardGrid>
    </div>
  )
}
