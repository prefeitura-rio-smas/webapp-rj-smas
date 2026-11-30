import {
  ClipboardCheck,
  CloudDownload,
  Edit3,
  Gavel,
  GitBranch,
  Monitor,
  Scale,
} from "lucide-react"
import { getBreadcrumbs } from "@/lib/navigation"
import { PageHeader } from "@/components/ui-kit/page-header"
import { SectionHeading } from "@/components/ui-kit/section-heading"
import { CardGrid } from "@/components/ui-kit/card-grid"
import { LinkCard } from "@/components/ui-kit/link-card"

const TOOLS = [
  {
    id: "declaracao",
    href: "https://survey123.arcgis.com/share/63405d2901e146fc9a59a4936686b6be?portalUrl=https://siurb.rio/portal",
    icon: ClipboardCheck,
    title: "Declaração Recebimento Cartão Protege SUAS",
  },
  {
    id: "monitoramento",
    href: "https://siurb.rio/portal/apps/experiencebuilder/experience/?id=d10c7f1251e143b58a4c5de1d1813369&page=Dados-Gerais---Protege-SUAS",
    icon: Monitor,
    title: "Painel de Monitoramento",
  },
  {
    id: "edicao-grr",
    href: "https://siurb.rio/portal/apps/experiencebuilder/experience/?id=d10c7f1251e143b58a4c5de1d1813369&page=Edição---Protege-SUAS",
    icon: Edit3,
    title: "Edição de Dados GRR",
  },
  {
    id: "consulta-download",
    href: "https://siurb.rio/portal/apps/experiencebuilder/experience/?id=d10c7f1251e143b58a4c5de1d1813369&page=Download---Protege-SUAS",
    icon: CloudDownload,
    title: "Consulta de Cartões e Download",
  },
]

const DOCS = [
  {
    id: "decreto",
    href: "https://doweb.rio.rj.gov.br/apifront/portal/edicoes/imprimir_materia/829045/5333",
    icon: Gavel,
    title: "Decreto",
    description: "Nº 50.743 DE 05 DE MAIO 2022",
  },
  {
    id: "resolucao",
    href: "https://doweb.rio.rj.gov.br/portal/visualizacoes/pdf/5462#/p:38/e:5462?find=RESOLUÇÃO%20SMAS",
    icon: Scale,
    title: "Resolução",
    description: "Nº 134 DE 21 DE SET. 2022",
  },
  {
    id: "procedimento",
    href: "https://docs.google.com/document/d/1zxdd58AESnsakk46Ji7KSEEBLrdQ8mxG/edit?tab=t.0",
    icon: GitBranch,
    title: "Procedimento Operacional",
  },
]

export function CartaoProtegePage() {
  return (
    <div>
      <PageHeader
        breadcrumbs={getBreadcrumbs("/psb/cartao")}
        eyebrow="Proteção Social Básica"
        title="Cartão Protege SUAS"
        description="Formulários, painéis de monitoramento, consulta de cartões e legislação de referência."
      />

      <SectionHeading title="Ferramentas" />
      <CardGrid cols={2}>
        {TOOLS.map((tool) => (
          <LinkCard
            key={tool.id}
            title={tool.title}
            href={tool.href}
            external
            icon={tool.icon}
          />
        ))}
      </CardGrid>

      <SectionHeading title="Documentação" />
      <CardGrid cols={3}>
        {DOCS.map((doc) => (
          <LinkCard
            key={doc.id}
            title={doc.title}
            description={doc.description}
            href={doc.href}
            external
            icon={doc.icon}
          />
        ))}
      </CardGrid>
    </div>
  )
}
