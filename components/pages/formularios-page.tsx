import { ClipboardList } from "lucide-react"
import { getBreadcrumbs } from "@/lib/navigation"
import { PageHeader } from "@/components/ui-kit/page-header"
import { CardGrid } from "@/components/ui-kit/card-grid"
import { LinkCard } from "@/components/ui-kit/link-card"

const FORMS = [
  {
    id: "profissionais",
    title: "Profissionais",
    href: "https://survey123.arcgis.com/share/84560c13ce5d43098ed093054f62bfe1?portalUrl=https://siurb.rio/portal&version=3.21",
  },
  {
    id: "cadastro-unico",
    title: "Cadastro Único",
    href: "https://survey123.arcgis.com/share/a62ca2b5133d41afb3668507b3808911?portalUrl=https://siurb.rio/portal",
  },
  {
    id: "acoes",
    title: "Ações",
    href: "https://survey123.arcgis.com/share/9336d682e3ed4602a7288a14330c4065?portalUrl=https://siurb.rio/portal",
  },
  {
    id: "entrevistas",
    title: "Entrevistas em Domicílio",
    href: "https://survey123.arcgis.com/share/dfefac75699a4479974612b5453af890?portalUrl=https://siurb.rio/portal",
  },
]

export function FormulariosPage() {
  return (
    <div>
      <PageHeader
        breadcrumbs={getBreadcrumbs("/cad/forms")}
        eyebrow="Cadastro Único"
        title="Formulários"
        description="Formulários eletrônicos do Survey123 para registro de profissionais, ações e entrevistas."
      />

      <CardGrid cols={2}>
        {FORMS.map((form) => (
          <LinkCard
            key={form.id}
            title={form.title}
            href={form.href}
            external
            icon={ClipboardList}
          />
        ))}
      </CardGrid>
    </div>
  )
}
