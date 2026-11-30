import { BookOpen, CloudLightning, GitBranch, User } from "lucide-react"
import { getBreadcrumbs } from "@/lib/navigation"
import { PageHeader } from "@/components/ui-kit/page-header"
import { CardGrid } from "@/components/ui-kit/card-grid"
import { LinkCard } from "@/components/ui-kit/link-card"

const DOCS = [
  {
    id: "bibliografia",
    title: "Bibliografia Básica",
    href: "https://drive.google.com/drive/folders/1Ei-4Og3RWg1RIfxV_NF7kLo2h4nhdgi-",
    icon: BookOpen,
  },
  {
    id: "procedimento",
    title: "Procedimento Operacional",
    href: "https://drive.google.com/drive/folders/18RX_AKcesMUrtVVHgxKEAOtClH8RQLl9",
    icon: GitBranch,
  },
  {
    id: "matriz",
    title: "Matriz de Responsabilidade",
    href: "https://drive.google.com/drive/folders/15Q5l52k1YfC7Xl2OSueVTqP_JHMJUncM",
    icon: User,
  },
  {
    id: "plano-verao",
    title: "Plano Verão",
    href: "https://drive.google.com/drive/folders/17nrBf-QpugvHgUjXitE0vqY2Bo-6N9IB",
    icon: CloudLightning,
  },
]

export function DocumentacaoPage() {
  return (
    <div>
      <PageHeader
        breadcrumbs={getBreadcrumbs("/psb/docs")}
        eyebrow="Proteção Social Básica"
        title="Documentação"
        description="Acervo técnico, procedimentos operacionais, matriz de responsabilidade e planos de ação."
      />

      <CardGrid cols={2}>
        {DOCS.map((doc) => (
          <LinkCard
            key={doc.id}
            title={doc.title}
            href={doc.href}
            external
            icon={doc.icon}
          />
        ))}
      </CardGrid>
    </div>
  )
}
