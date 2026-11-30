import { ClipboardCheck, CloudDownload, Edit3, Map, Monitor } from "lucide-react"
import { getBreadcrumbs } from "@/lib/navigation"
import { PageHeader } from "@/components/ui-kit/page-header"
import { CardGrid } from "@/components/ui-kit/card-grid"
import { LinkCard } from "@/components/ui-kit/link-card"
import { SectionHeading } from "@/components/ui-kit/section-heading"

// TODO: links reais pendentes de disponibilização
const EMERGENCY_TOOLS = [
  {
    id: "paineis-2025",
    title: "Painéis de Monitoramento 2025",
    description: "Acompanhamento dos atendimentos de emergência socioassistencial.",
    href: "",
    icon: Monitor,
  },
  {
    id: "mapa-territorial",
    title: "Mapa de Gestão Territorial",
    description: "Visualização territorial das demandas e unidades de atendimento.",
    href: "",
    icon: Map,
  },
  {
    id: "edicao-dados",
    title: "Edição de Dados",
    description: "Atualização e revisão dos registros operacionais.",
    href: "",
    icon: Edit3,
  },
  {
    id: "consulta-familias",
    title: "Consulta de Famílias e Download",
    description: "Pesquisa e exportação de dados de famílias atendidas.",
    href: "",
    icon: CloudDownload,
  },
  {
    id: "dados-historicos",
    title: "Painéis de Monitoramento - Dados Históricos",
    description: "Série histórica dos painéis de emergência socioassistencial.",
    href: "",
    icon: ClipboardCheck,
  },
]

export function EmergenciaPage() {
  return (
    <div>
      <PageHeader
        breadcrumbs={getBreadcrumbs("/psb/emergencia")}
        eyebrow="Proteção Social Básica"
        title="Emergência Socioassistencial"
        description="Painéis de monitoramento, mapa de gestão territorial, edição e consulta de famílias."
      />

      <SectionHeading title="Ferramentas e Painéis" />
      <CardGrid cols={3}>
        {EMERGENCY_TOOLS.map((tool) => (
          <LinkCard
            key={tool.id}
            title={tool.title}
            description={tool.description}
            href={tool.href}
            external
            icon={tool.icon}
          />
        ))}
      </CardGrid>
    </div>
  )
}
