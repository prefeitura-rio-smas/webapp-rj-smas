"use client"

import { useState } from "react"
import {
  BarChart,
  BookOpen,
  ClipboardList,
  CloudDownload,
  Download,
  FileText,
  Home,
  Users2,
} from "lucide-react"
import { getBreadcrumbs } from "@/lib/navigation"
import { PageHeader } from "@/components/ui-kit/page-header"
import { SectionHeading } from "@/components/ui-kit/section-heading"
import { CardGrid } from "@/components/ui-kit/card-grid"
import { LinkCard } from "@/components/ui-kit/link-card"
import { ActionGroupCard } from "@/components/ui-kit/action-group-card"
import { SegmentedControl } from "@/components/ui-kit/segmented-control"
import { useConfiguredPage } from "@/components/site-config-provider"
import { getIcon } from "@/lib/icon-map"

const urls = {
  dadosGerais2025: "https://siurb.rio/portal/apps/dashboards/74c18901ba6642f9ab90324ba5a0da3c",
  dadosGerais2024: "",
  painelVagas: "https://siurb.rio/portal/apps/dashboards/1c2cfa2d92d54abf8d0c3878ee053930",
  painelUsuarios: "https://siurb.rio/portal/apps/dashboards/be8b0ae7fda64b59a76add7e1ba3f984#view=mobile",
  painelConfirmacao: "https://siurb.rio/portal/apps/dashboards/dbb3a0990b3c4b2e91d17c97855c36d8",
  monitoramento: "https://siurb.rio/portal/apps/dashboards/dac8bb78571e400cbefd21e87219d03e",
  downloadBase: "https://siurb.rio/portal/apps/webappviewer/index.html?id=feb32b24734e498e83c6d80a29e5fb13",
  instrucoes: "",
  instalacao: "https://drive.google.com/file/d/1NL0X0tb-mD3umiRV9HM3kGzhGZtcvcr4/view?usp=sharing",
}

// TODO: link real pendente
const urlsCriancaAdolescente = {
  botao1A: "",
  botao1B: "",
  botao2A: "",
  botao2B: "",
  botao3A: "",
  botao3B: "",
  botao4A: "",
  botao4B: "",
  botao5A: "",
  botao5B: "",
  botao6A: "",
  botao6B: "",
}

const childAdolescentGroups = [
  {
    id: "botao1",
    title: "Relação de Usuários",
    description: "Vagas nas U.A",
    actions: [
      { label: "Relação de Usuários", href: urlsCriancaAdolescente.botao1A },
      { label: "Vagas nas U.A", href: urlsCriancaAdolescente.botao1B },
    ],
  },
  {
    id: "botao2",
    title: "Taxa de Ocupação nas U.A",
    description: "Acolhimento Atual",
    actions: [
      { label: "Taxa de Ocupação", href: urlsCriancaAdolescente.botao2A },
      { label: "Acolhimento Atual", href: urlsCriancaAdolescente.botao2B },
    ],
  },
  {
    id: "botao3",
    title: "Perfil Geral",
    description: "Naturalidade e Moradia",
    actions: [
      { label: "Perfil Geral", href: urlsCriancaAdolescente.botao3A },
      { label: "Naturalidade e Moradia", href: urlsCriancaAdolescente.botao3B },
    ],
  },
  {
    id: "botao4",
    title: "Documentos e Escolaridade",
    description: "Saúde",
    actions: [
      { label: "Documentos e Escolaridade", href: urlsCriancaAdolescente.botao4A },
      { label: "Saúde", href: urlsCriancaAdolescente.botao4B },
    ],
  },
  {
    id: "botao5",
    title: "Renda",
    description: "Procedimentos Mensais",
    actions: [
      { label: "Renda", href: urlsCriancaAdolescente.botao5A },
      { label: "Procedimentos Mensais", href: urlsCriancaAdolescente.botao5B },
    ],
  },
  {
    id: "botao6",
    title: "Resultados e Avanços",
    description: "Entradas e Saídas",
    actions: [
      { label: "Resultados e Avanços", href: urlsCriancaAdolescente.botao6A },
      { label: "Entradas e Saídas", href: urlsCriancaAdolescente.botao6B },
    ],
  },
]

export function GestaoVagasPage() {
  const page = useConfiguredPage(
    "/pse/gestao",
    "Gestão de Vagas",
    "Monitoramento de vagas, ocupação nas unidades de acolhimento e base de dados.",
  )
  const [selectedAgeGroup, setSelectedAgeGroup] = useState("Adultos")

  return (
    <div>
      <PageHeader
        breadcrumbs={getBreadcrumbs("/pse/gestao")}
        eyebrow="Proteção Social Especial"
        title={page.title}
        description={page.description}
      />

      <SectionHeading title="Dados Gerais" />
      <CardGrid cols={2}>
        <LinkCard
          title="Dados Gerais Acolhimento 2025"
          href={urls.dadosGerais2025}
          external
          icon={BarChart}
        />
        <LinkCard
          title="Dados Gerais Acolhimento 2024"
          href={urls.dadosGerais2024}
          external
          icon={BarChart}
        />
      </CardGrid>

      <div className="mt-12 mb-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-semibold text-foreground sm:text-2xl">
            Painéis por Público
          </h2>
          <p className="mt-1 text-base text-muted-foreground">
            Alterne entre os painéis para Adultos ou Crianças e Adolescentes.
          </p>
        </div>
        <SegmentedControl
          label="Público"
          options={["Adultos", "Crianças e Adolescentes"]}
          value={selectedAgeGroup}
          onChange={setSelectedAgeGroup}
        />
      </div>

      {selectedAgeGroup === "Adultos" ? (
        <CardGrid cols={3}>
          <ActionGroupCard
            title="Abordagem Social"
            description="Painéis de Vagas e Usuários"
            icon={Users2}
            actions={[
              { label: "Painel de Vagas", href: urls.painelVagas },
              { label: "Painel Geral de Usuários", href: urls.painelUsuarios },
            ]}
          />
          <ActionGroupCard
            title="Unidades de Acolhimento"
            description="Painéis de Confirmação e Monitoramento"
            icon={Home}
            actions={[
              { label: "Painel de Confirmação", href: urls.painelConfirmacao },
              { label: "Monitoramento de Ocupação", href: urls.monitoramento },
            ]}
          />
          <LinkCard
            title="Painel Geral de Vagas"
            description="Visualização Completa"
            href={urls.painelVagas}
            external
            icon={ClipboardList}
          />
        </CardGrid>
      ) : (
        <CardGrid cols={3}>
          {childAdolescentGroups.map((group) => (
            <ActionGroupCard
              key={group.id}
              title={group.title}
              description={group.description}
              icon={FileText}
              actions={group.actions}
            />
          ))}
        </CardGrid>
      )}

      <SectionHeading title="Ferramentas / Documentação" />
      <CardGrid cols={3}>
        {(page.items.length ? page.items.slice(-3) : [
          { id: "download", title: "Download da Base de Dados", href: urls.downloadBase, description: "", external: true, targetType: "link" as const, icon: "Download" as const },
          { id: "instrucoes", title: "Instruções de Uso", href: urls.instrucoes, description: "", external: true, targetType: "link" as const, icon: "BookText" as const },
          { id: "instalacao", title: "Instalação do Aplicativo Survey 123", href: urls.instalacao, description: "", external: true, targetType: "link" as const, icon: "Download" as const },
        ]).map((item) => (
          <LinkCard
            key={item.id}
            title={item.title}
            description={item.description}
            href={item.href}
            external={item.external !== false}
            icon={typeof item.icon === "string" ? getIcon(item.icon) : item.icon}
          />
        ))}
      </CardGrid>
    </div>
  )
}
