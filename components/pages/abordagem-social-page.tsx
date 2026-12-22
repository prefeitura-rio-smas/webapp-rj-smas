"use client"

import { useState } from "react"
import { BarChart, BarChart2, ClipboardList, CloudDownload, FileText } from "lucide-react"
import { getBreadcrumbs } from "@/lib/navigation"
import { PageHeader } from "@/components/ui-kit/page-header"
import { SectionHeading } from "@/components/ui-kit/section-heading"
import { CardGrid } from "@/components/ui-kit/card-grid"
import { LinkCard } from "@/components/ui-kit/link-card"
import { PartitionedLinks } from "@/components/ui-kit/partitioned-links"
import { SegmentedControl } from "@/components/ui-kit/segmented-control"
import { useConfiguredPage } from "@/components/site-config-provider"
import { getIcon } from "@/lib/icon-map"

const URLS_BY_YEAR: Record<
  string,
  {
    abordagemSocial: string
    painelGeral: string
    coordenadoria: string
    creas: string
    centroPop: string
  }
> = {
  "2025": {
    abordagemSocial:
      "https://siurb.rio/portal/apps/experiencebuilder/experience/?id=8b5372c3bcc64cdb8658ed3f994b41cc&page=2025-Painel-Geral",
    painelGeral:
      "https://siurb.rio/portal/apps/experiencebuilder/experience/?id=8b5372c3bcc64cdb8658ed3f994b41cc&page=2025-Painel-Geral-de-Atendimentos",
    coordenadoria:
      "https://siurb.rio/portal/apps/experiencebuilder/experience/?id=8b5372c3bcc64cdb8658ed3f994b41cc&page=2025-Painel-CTPR",
    creas:
      "https://siurb.rio/portal/apps/experiencebuilder/experience/?id=8b5372c3bcc64cdb8658ed3f994b41cc&page=2025-Painel-CREAS",
    centroPop:
      "https://siurb.rio/portal/apps/experiencebuilder/experience/?id=8b5372c3bcc64cdb8658ed3f994b41cc&page=2025-Painel-Centro-POP",
  },
  "2024": {
    // TODO: links reais de 2024 pendentes
    abordagemSocial: "",
    painelGeral: "",
    coordenadoria: "",
    creas: "",
    centroPop: "",
  },
}

export function AbordagemSocialPage() {
  const [selectedYear, setSelectedYear] = useState("2025")
  const page = useConfiguredPage(
    "/pse/abordagem",
    "Abordagem Social",
    "Registro de fichas de abordagem, painéis de atendimentos por unidade e download da base.",
  )
  const urls = URLS_BY_YEAR[selectedYear] ?? URLS_BY_YEAR["2025"]

  const panels = [
    {
      id: "abordagem-ano",
      title: `Abordagem Social ${selectedYear}`,
      href: urls.abordagemSocial,
      icon: BarChart,
    },
    {
      id: "painel-geral",
      title: "Painel Geral de Atendimentos",
      href: urls.painelGeral,
      icon: BarChart2,
    },
    {
      id: "coordenadoria",
      title: "Coordenadoria",
      href: urls.coordenadoria,
      icon: BarChart,
    },
    {
      id: "creas",
      title: "CREAS",
      href: urls.creas,
      icon: BarChart,
    },
    {
      id: "centro-pop",
      title: "Centro Pop",
      href: urls.centroPop,
      icon: BarChart,
    },
  ]

  return (
    <div>
      <PageHeader
        breadcrumbs={getBreadcrumbs("/pse/abordagem")}
        eyebrow="Proteção Social Especial"
        title={page.title}
        description={page.description}
      />

      <div className="mb-10">
        <LinkCard
          title="Preenchimento Abordagem Social 2025"
          description="Formulário de preenchimento da ficha de abordagem social no SIURB."
          href="https://siurb.rio/portal/apps/experiencebuilder/experience/?id=8b5372c3bcc64cdb8658ed3f994b41cc&page=Preenchimento-ficha-de-abordagem"
          external
          icon={ClipboardList}
          badge="Formulário ativo"
          highlighted
        />
      </div>

      <div className="mt-12 mb-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-semibold text-foreground sm:text-2xl">
            Painéis de Monitoramento
          </h2>
          <p className="mt-1 text-base text-muted-foreground">
            Selecione o ano de referência para consultar os painéis.
          </p>
        </div>
        <SegmentedControl
          label="Ano dos painéis"
          options={["2025", "2024"]}
          value={selectedYear}
          onChange={setSelectedYear}
        />
      </div>

      {(page.partitions?.length ?? 0) > 1 ? (
        <PartitionedLinks
          partitions={page.partitions}
          items={page.items}
          defaultCols={3}
        />
      ) : (
        <CardGrid cols={page.partitions?.[0]?.gridColumns ?? 3}>
          {(page.items.length ? page.items : panels).map((panel) => (
            <LinkCard
              key={panel.id}
              title={panel.title}
              href={panel.href}
              external={("external" in panel ? panel.external !== false : true)}
              icon={typeof panel.icon === "string" ? getIcon(panel.icon) : getIcon("BarChart2")}
            />
          ))}
        </CardGrid>
      )}

      <SectionHeading title="Ferramentas" />
      <CardGrid cols={2}>
        <LinkCard
          title="Documentação"
          description="Orientações operacionais da Abordagem Social."
          href=""
          external
          icon={FileText}
        />
        <LinkCard
          title="Download da Base de Dados"
          description="Consulta e exportação da base de abordagem social."
          href="https://siurb.rio/portal/apps/webappviewer/index.html?id=a1029ef4c12340f38c2bae1021cbbffb"
          external
          icon={CloudDownload}
        />
      </CardGrid>
    </div>
  )
}
