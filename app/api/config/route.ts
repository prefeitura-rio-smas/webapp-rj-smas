import { cookies } from "next/headers"
import { NextRequest, NextResponse } from "next/server"
import { getAuthDb, getSessionUser, isConfigAdmin, SESSION_COOKIE } from "@/lib/auth-db"
import { NAV_SECTIONS } from "@/lib/navigation"

export const dynamic = "force-dynamic"

function defaultJson() {
  const iconNames: Record<string, string> = {
    psb: "ShieldCheck",
    pse: "Shield",
    cad: "IdCard",
    vigilancia: "LineChart",
  }
  const itemIconNames: Record<string, string> = {
    emergencia: "HeartPulse",
    cartao: "CreditCard",
    demandas: "Home",
    documentacao: "BookText",
    abordagem: "Users",
    gestao: "ClipboardList",
    censo: "BarChart2",
    paineis: "LayoutDashboard",
    edicao: "Edit3",
    formularios: "FileText",
    download: "Download",
    edicao1: "FileText",
    edicao2: "FileText",
  }
  const pages = [
    {
      id: "psb-emergencia", route: "/psb/emergencia", title: "Emergência Socioassistencial",
      description: "Painéis de monitoramento, mapa de gestão territorial, edição e consulta de famílias.",
      eyebrow: "Proteção Social Básica", partitions: [{ id: "geral", title: "Geral", showTitle: false, layout: "cards" as const, gridColumns: 2 as const }],
      items: [
        { id: "paineis-2025", title: "Painéis de Monitoramento 2025", description: "Acompanhamento dos atendimentos de emergência socioassistencial.", href: "", external: false, targetType: "link", icon: "Monitor", partitionId: "geral" },
        { id: "mapa-territorial", title: "Mapa de Gestão Territorial", description: "Visualização territorial das demandas e unidades de atendimento.", href: "", external: false, targetType: "link", icon: "Map", partitionId: "geral" },
        { id: "edicao-dados", title: "Edição de Dados", description: "Atualização e revisão dos registros operacionais.", href: "", external: false, targetType: "link", icon: "Edit3", partitionId: "geral" },
        { id: "consulta-familias", title: "Consulta de Famílias e Download", description: "Pesquisa e exportação de dados de famílias atendidas.", href: "", external: false, targetType: "link", icon: "Download", partitionId: "geral" },
        { id: "dados-historicos", title: "Painéis de Monitoramento - Dados Históricos", description: "Série histórica dos painéis de emergência socioassistencial.", href: "", external: false, targetType: "link", icon: "ClipboardList", partitionId: "geral" },
      ],
    },
    {
      id: "psb-cartao", route: "/psb/cartao", title: "Cartão Protege SUAS",
      description: "Formulários, painéis de monitoramento, consulta de cartões e legislação de referência.",
      eyebrow: "Proteção Social Básica", partitions: [{ id: "geral", title: "Geral", showTitle: false, layout: "cards" as const, gridColumns: 2 as const }],
      items: [
        { id: "declaracao", title: "Declaração Recebimento Cartão Protege SUAS", description: "", href: "https://survey123.arcgis.com/share/63405d2901e146fc9a59a4936686b6be?portalUrl=https://siurb.rio/portal", external: true, targetType: "link", icon: "ClipboardList", partitionId: "geral" },
        { id: "monitoramento", title: "Painel de Monitoramento", description: "", href: "https://siurb.rio/portal/apps/experiencebuilder/experience/?id=d10c7f1251e143b58a4c5de1d1813369&page=Dados-Gerais---Protege-SUAS", external: true, targetType: "link", icon: "LayoutDashboard", partitionId: "geral" },
        { id: "edicao-grr", title: "Edição de Dados GRR", description: "", href: "https://siurb.rio/portal/apps/experiencebuilder/experience/?id=d10c7f1251e143b58a4c5de1d1813369&page=Edição---Protege-SUAS", external: true, targetType: "link", icon: "Edit3", partitionId: "geral" },
        { id: "consulta-download", title: "Consulta de Cartões e Download", description: "", href: "https://siurb.rio/portal/apps/experiencebuilder/experience/?id=d10c7f1251e143b58a4c5de1d1813369&page=Download---Protege-SUAS", external: true, targetType: "link", icon: "Download", partitionId: "geral" },
        { id: "decreto", title: "Decreto", description: "Nº 50.743 DE 05 DE MAIO 2022", href: "https://doweb.rio.rj.gov.br/apifront/portal/edicoes/imprimir_materia/829045/5333", external: true, targetType: "link", icon: "FileText", partitionId: "geral" },
        { id: "resolucao", title: "Resolução", description: "Nº 134 DE 21 DE SET. 2022", href: "https://doweb.rio.rj.gov.br/portal/visualizacoes/pdf/5462#/p:38/e:5462?find=RESOLUÇÃO%20SMAS", external: true, targetType: "link", icon: "FileText", partitionId: "geral" },
        { id: "procedimento", title: "Procedimento Operacional", description: "", href: "https://docs.google.com/document/d/1zxdd58AESnsakk46Ji7KSEEBLrdQ8mxG/edit?tab=t.0", external: true, targetType: "link", icon: "BookText", partitionId: "geral" },
      ],
    },
    {
      id: "psb-docs", route: "/psb/docs", title: "Documentação",
      description: "Acervo técnico, procedimentos operacionais, matriz de responsabilidade e planos de ação.",
      eyebrow: "Proteção Social Básica", partitions: [{ id: "geral", title: "Geral", showTitle: false, layout: "cards" as const, gridColumns: 2 as const }],
      items: [
        { id: "bibliografia", title: "Bibliografia Básica", description: "", href: "https://drive.google.com/drive/folders/1Ei-4Og3RWg1RIfxV_NF7kLo2h4nhdgi-", external: true, targetType: "link", icon: "BookText", partitionId: "geral" },
        { id: "procedimento", title: "Procedimento Operacional", description: "", href: "https://drive.google.com/drive/folders/18RX_AKcesMUrtVVHgxKEAOtClH8RQLl9", external: true, targetType: "link", icon: "Edit3", partitionId: "geral" },
        { id: "matriz", title: "Matriz de Responsabilidade", description: "", href: "https://drive.google.com/drive/folders/15Q5l52k1YfC7Xl2OSueVTqP_JHMJUncM", external: true, targetType: "link", icon: "Users", partitionId: "geral" },
        { id: "plano-verao", title: "Plano Verão", description: "", href: "https://drive.google.com/drive/folders/17nrBf-QpugvHgUjXitE0vqY2Bo-6N9IB", external: true, targetType: "link", icon: "BarChart2", partitionId: "geral" },
      ],
    },
    {
      id: "pse-abordagem", route: "/pse/abordagem", title: "Abordagem Social",
      description: "Registro de fichas de abordagem, painéis de atendimentos por unidade e download da base.",
      eyebrow: "Proteção Social Especial", partitions: [{ id: "geral", title: "Geral", showTitle: false, layout: "cards" as const, gridColumns: 2 as const }],
      items: [
        { id: "preenchimento", title: "Preenchimento Abordagem Social 2025", description: "Formulário de preenchimento da ficha de abordagem social no SIURB.", href: "https://siurb.rio/portal/apps/experiencebuilder/experience/?id=8b5372c3bcc64cdb8658ed3f994b41cc&page=Preenchimento-ficha-de-abordagem", external: true, targetType: "link", icon: "ClipboardList", partitionId: "geral" },
        { id: "abordagem-ano", title: "Abordagem Social 2025", description: "", href: "https://siurb.rio/portal/apps/experiencebuilder/experience/?id=8b5372c3bcc64cdb8658ed3f994b41cc&page=2025-Painel-Geral", external: true, targetType: "link", icon: "BarChart2", partitionId: "geral" },
        { id: "painel-geral", title: "Painel Geral de Atendimentos", description: "", href: "https://siurb.rio/portal/apps/experiencebuilder/experience/?id=8b5372c3bcc64cdb8658ed3f994b41cc&page=2025-Painel-Geral-de-Atendimentos", external: true, targetType: "link", icon: "LayoutDashboard", partitionId: "geral" },
        { id: "coordenadoria", title: "Coordenadoria", description: "", href: "https://siurb.rio/portal/apps/experiencebuilder/experience/?id=8b5372c3bcc64cdb8658ed3f994b41cc&page=2025-Painel-CTPR", external: true, targetType: "link", icon: "BarChart2", partitionId: "geral" },
        { id: "creas", title: "CREAS", description: "", href: "https://siurb.rio/portal/apps/experiencebuilder/experience/?id=8b5372c3bcc64cdb8658ed3f994b41cc&page=2025-Painel-CREAS", external: true, targetType: "link", icon: "BarChart2", partitionId: "geral" },
        { id: "centro-pop", title: "Centro Pop", description: "", href: "https://siurb.rio/portal/apps/experiencebuilder/experience/?id=8b5372c3bcc64cdb8658ed3f994b41cc&page=2025-Painel-Centro-POP", external: true, targetType: "link", icon: "BarChart2", partitionId: "geral" },
        { id: "download", title: "Download da Base de Dados", description: "Consulta e exportação da base de abordagem social.", href: "https://siurb.rio/portal/apps/webappviewer/index.html?id=a1029ef4c12340f38c2bae1021cbbffb", external: true, targetType: "link", icon: "Download", partitionId: "geral" },
      ],
    },
    {
      id: "pse-gestao", route: "/pse/gestao", title: "Gestão de Vagas",
      description: "Monitoramento de vagas, ocupação nas unidades de acolhimento e base de dados.",
      eyebrow: "Proteção Social Especial", partitions: [{ id: "geral", title: "Geral", showTitle: false, layout: "cards" as const, gridColumns: 2 as const }],
      items: [
        { id: "dados-2025", title: "Dados Gerais Acolhimento 2025", description: "", href: "https://siurb.rio/portal/apps/dashboards/74c18901ba6642f9ab90324ba5a0da3c", external: true, targetType: "link", icon: "BarChart2", partitionId: "geral" },
        { id: "dados-2024", title: "Dados Gerais Acolhimento 2024", description: "", href: "", external: false, targetType: "link", icon: "BarChart2", partitionId: "geral" },
        { id: "painel-vagas", title: "Painel de Vagas", description: "", href: "https://siurb.rio/portal/apps/dashboards/1c2cfa2d92d54abf8d0c3878ee053930", external: true, targetType: "link", icon: "Users", partitionId: "geral" },
        { id: "painel-usuarios", title: "Painel Geral de Usuários", description: "", href: "https://siurb.rio/portal/apps/dashboards/be8b0ae7fda64b59a76add7e1ba3f984#view=mobile", external: true, targetType: "link", icon: "Users", partitionId: "geral" },
        { id: "download", title: "Download da Base de Dados", description: "", href: "https://siurb.rio/portal/apps/webappviewer/index.html?id=feb32b24734e498e83c6d80a29e5fb13", external: true, targetType: "link", icon: "Download", partitionId: "geral" },
        { id: "survey-install", title: "Instalação do Aplicativo Survey 123", description: "", href: "https://drive.google.com/file/d/1NL0X0tb-mD3umiRV9HM3kGzhGZtcvcr4/view?usp=sharing", external: true, targetType: "link", icon: "Download", partitionId: "geral" },
      ],
    },
    {
      id: "cad-forms", route: "/cad/forms", title: "Formulários",
      description: "Formulários eletrônicos do Survey123 para registro de profissionais, ações e entrevistas.",
      eyebrow: "Cadastro Único", partitions: [{ id: "geral", title: "Geral", showTitle: false, layout: "cards" as const, gridColumns: 2 as const }],
      items: [
        { id: "profissionais", title: "Profissionais", description: "", href: "https://survey123.arcgis.com/share/84560c13ce5d43098ed093054f62bfe1?portalUrl=https://siurb.rio/portal&version=3.21", external: true, targetType: "link", icon: "ClipboardList", partitionId: "geral" },
        { id: "cadastro-unico", title: "Cadastro Único", description: "", href: "https://survey123.arcgis.com/share/a62ca2b5133d41afb3668507b3808911?portalUrl=https://siurb.rio/portal", external: true, targetType: "link", icon: "FileText", partitionId: "geral" },
        { id: "acoes", title: "Ações", description: "", href: "https://survey123.arcgis.com/share/9336d682e3ed4602a7288a14330c4065?portalUrl=https://siurb.rio/portal", external: true, targetType: "link", icon: "Edit3", partitionId: "geral" },
        { id: "entrevistas", title: "Entrevistas em Domicílio", description: "", href: "https://survey123.arcgis.com/share/dfefac75699a4479974612b5453af890?portalUrl=https://siurb.rio/portal", external: true, targetType: "link", icon: "Users", partitionId: "geral" },
      ],
    },
  ]
  return JSON.stringify({
    layout: "cards",
    gridColumns: 2,
    primaryColor: "#13335F",
    accentColor: "#006B99",
    surfaceColor: "#FFFFFF",
    cornerRadius: "large",
    partitions: [
      { id: "geral", title: "Geral", showTitle: false, layout: "cards", gridColumns: 2 },
    ],
    pages,
    sections: NAV_SECTIONS.map((section) => ({
      id: section.id,
      title: section.title,
      shortTitle: section.shortTitle,
      description: section.description,
      href: section.href,
      icon: iconNames[section.id] ?? "Home",
      partitions: [{ id: "geral", title: "Geral", showTitle: false, layout: "cards" as const, gridColumns: 2 as const }],
      partitionId: "geral",
      items: section.items.map((item) => ({
        id: item.id,
        title: item.title,
        description: item.description ?? "",
        href: item.href,
        external: Boolean(item.external),
        targetType: item.external ? "link" : "page",
        pageSlug: item.external ? item.id : item.href,
        pageTitle: item.title,
        pageDescription: item.description ?? "",
        icon: itemIconNames[item.id] ?? "Home",
        partitionId: "geral",
      })),
    })),
  })
}

function normalizeConfig(raw: unknown) {
  if (!raw || typeof raw !== "object") return JSON.parse(defaultJson())
  const value = raw as {
    sections?: Array<{
      id: string
      title: string
      shortTitle: string
      description: string
      href: string
      icon: string
      partitions?: Array<{ id: string; title: string }>
      partitionId?: string
      items: Array<{
        id: string
        title: string
        description?: string
        href: string
        external?: boolean
        targetType?: "link" | "page"
        pageSlug?: string
        pageTitle?: string
        pageDescription?: string
        icon: string
        partitionId?: string
      }>
    }>
    pages?: Array<{
      id: string
      route: string
      title: string
      description: string
      eyebrow: string
      partitions: Array<{ id: string; title: string; showTitle?: boolean; layout?: "cards" | "compact" | "wide"; gridColumns?: 1 | 2 | 3 | 4 }>
      items: Array<{
        id: string
        title: string
        description?: string
        href: string
        external?: boolean
        targetType?: "link" | "page"
        pageSlug?: string
        pageTitle?: string
        pageDescription?: string
        icon: string
        partitionId?: string
      }>
    }>
  }
  if (!Array.isArray(value.sections)) return JSON.parse(defaultJson())

  const catalogPages = JSON.parse(defaultJson()).pages as Array<{
    id: string
    route: string
    title: string
    description: string
    eyebrow: string
    partitions: Array<{ id: string; title: string; showTitle?: boolean; layout?: "cards" | "compact" | "wide"; gridColumns?: 1 | 2 | 3 | 4 }>
    items: Array<{
      id: string
      title: string
      description?: string
      href: string
      external?: boolean
      targetType?: "link" | "page"
      pageSlug?: string
      pageTitle?: string
      pageDescription?: string
      icon: string
      partitionId?: string
    }>
  }>
  const hasExplicitPages = Array.isArray(value.pages)
  const pages = hasExplicitPages
    ? (value.pages ?? []).map((savedPage) => ({
        ...savedPage,
        partitions: Array.isArray(savedPage.partitions)
          ? savedPage.partitions.map((partition) => {
              const p = partition as {
                id: string
                title: string
                showTitle?: boolean
                layout?: "cards" | "compact" | "wide"
                gridColumns?: 1 | 2 | 3 | 4
                filterLabel?: string
                filterOptions?: string[]
              }
              return {
                id: p.id,
                title: p.title,
                showTitle: p.showTitle ?? (p.id !== "geral"),
                layout: p.layout ?? "cards",
                gridColumns: p.gridColumns ?? 2,
                ...(p.filterLabel ? { filterLabel: p.filterLabel } : {}),
                ...(Array.isArray(p.filterOptions) && p.filterOptions.length > 0 ? { filterOptions: p.filterOptions } : {}),
              }
            })
          : [{ id: "geral", title: "Geral", showTitle: false, layout: "cards" as const, gridColumns: 2 as const }],
        items: Array.isArray(savedPage.items)
          ? savedPage.items.map((item) => ({
              ...item,
              description: item.description ?? "",
              external: Boolean(item.external),
              targetType: item.targetType ?? (item.external ? "link" : "page"),
              partitionId: item.partitionId ?? "geral",
            }))
          : [],
      }))
    : catalogPages

  return {
    layout: (raw as { layout?: unknown }).layout ?? "cards",
    gridColumns: (raw as { gridColumns?: unknown }).gridColumns ?? 2,
    primaryColor: (raw as { primaryColor?: unknown }).primaryColor ?? "#13335F",
    accentColor: (raw as { accentColor?: unknown }).accentColor ?? "#006B99",
    surfaceColor: (raw as { surfaceColor?: unknown }).surfaceColor ?? "#FFFFFF",
    cornerRadius: (raw as { cornerRadius?: unknown }).cornerRadius ?? "large",
    homeBanner: (raw as { homeBanner?: unknown }).homeBanner && typeof (raw as { homeBanner?: unknown }).homeBanner === "object"
      ? (raw as { homeBanner: Record<string, unknown> }).homeBanner
      : undefined,
    sidebar: (raw as { sidebar?: unknown }).sidebar && typeof (raw as { sidebar?: unknown }).sidebar === "object"
      ? (raw as { sidebar: Record<string, unknown> }).sidebar
      : undefined,
    sharedItems: Array.isArray((raw as { sharedItems?: unknown }).sharedItems)
      ? (raw as { sharedItems: unknown[] }).sharedItems
      : [],
    partitions: Array.isArray((raw as { partitions?: unknown }).partitions)
      ? (raw as { partitions: Array<{ id: string; title: string; showTitle?: boolean; layout?: "cards" | "compact" | "wide"; gridColumns?: 1 | 2 | 3 | 4; filterLabel?: string; filterOptions?: string[] }> }).partitions.map((partition) => ({
          id: partition.id,
          title: partition.title,
          showTitle: partition.showTitle ?? (partition.id !== "geral"),
          layout: partition.layout ?? "cards",
          gridColumns: partition.gridColumns ?? 2,
          ...(partition.filterLabel ? { filterLabel: partition.filterLabel } : {}),
          ...(Array.isArray(partition.filterOptions) && partition.filterOptions.length > 0 ? { filterOptions: partition.filterOptions } : {}),
        }))
      : [{ id: "geral", title: "Geral", showTitle: false, layout: "cards" as const, gridColumns: 2 as const }],
    sections: value.sections.map((section) => ({
      ...section,
      partitions: Array.isArray(section.partitions)
        ? section.partitions.map((partition) => {
            const p = partition as {
              id: string
              title: string
              showTitle?: boolean
              layout?: "cards" | "compact" | "wide"
              gridColumns?: 1 | 2 | 3 | 4
              filterLabel?: string
              filterOptions?: string[]
            }
            return {
              id: p.id,
              title: p.title,
              showTitle: p.showTitle ?? (p.id !== "geral"),
              layout: p.layout ?? "cards",
              gridColumns: p.gridColumns ?? 2,
              ...(p.filterLabel ? { filterLabel: p.filterLabel } : {}),
              ...(Array.isArray(p.filterOptions) && p.filterOptions.length > 0 ? { filterOptions: p.filterOptions } : {}),
            }
          })
        : [{ id: "geral", title: "Geral", showTitle: false, layout: "cards" as const, gridColumns: 2 as const }],
      partitionId: section.partitionId ?? "geral",
      items: section.items.map((item) => {
        const external = Boolean(item.external)
        const targetType = item.targetType ?? (external ? "link" : "page")
        const pageSlug = targetType === "page"
          ? (item.pageSlug?.startsWith("/") ? item.pageSlug : item.href.startsWith("/") ? item.href : item.pageSlug ?? item.id)
          : (item.pageSlug ?? item.id)
        return {
          ...item,
          description: item.description ?? "",
          targetType,
          external,
          pageSlug,
          pageTitle: item.pageTitle ?? item.title,
          pageDescription: item.pageDescription ?? item.description ?? "",
          partitionId: item.partitionId ?? "geral",
          href: targetType === "page" && !item.href.startsWith("/pagina/")
            ? item.href
            : item.href,
        }
      }),
    })),
    pages,
  }
}

export async function GET() {
  try {
    const db = getAuthDb()
    const row = db.prepare("SELECT value FROM site_config WHERE key = 'site'").get() as { value: string } | undefined
    let parsed: unknown
    try {
      parsed = JSON.parse(row?.value ?? defaultJson())
    } catch {
      parsed = JSON.parse(defaultJson())
    }
    const normalized = normalizeConfig(parsed)
    return NextResponse.json(normalized)
  } catch {
    return NextResponse.json({ error: "Não foi possível carregar a configuração." }, { status: 500 })
  }
}

export async function PUT(request: NextRequest) {
  const cookieStore = await cookies()
  const user = getSessionUser(cookieStore.get(SESSION_COOKIE)?.value)
  if (!user) return NextResponse.json({ error: "Não autenticado." }, { status: 401 })
  if (!isConfigAdmin(user)) {
    return NextResponse.json({ error: "Sem acesso à configuração." }, { status: 403 })
  }

  const value = await request.json().catch(() => null)
  if (!value || typeof value !== "object" || !Array.isArray(value.sections)) {
    return NextResponse.json({ error: "Configuração inválida." }, { status: 400 })
  }

  const db = getAuthDb()
  const normalizedValue = normalizeConfig(value)
  const before = db.prepare("SELECT value FROM site_config WHERE key = 'site'").get() as { value: string } | undefined
  const afterJson = JSON.stringify(normalizedValue)
  const now = Math.floor(Date.now() / 1000)
  db.exec("BEGIN")
  try {
    db.prepare(`
      INSERT INTO site_config (key, value, updated_by, updated_at)
      VALUES ('site', ?, ?, ?)
      ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_by = excluded.updated_by, updated_at = excluded.updated_at
    `).run(afterJson, user.email, now)
    if ((before?.value ?? null) !== afterJson) {
      db.prepare(`
        INSERT INTO audit_log (action, entity, entity_id, actor_email, before_json, after_json, created_at)
        VALUES ('update', 'site_config', 'site', ?, ?, ?, ?)
      `).run(user.email, before?.value ?? null, afterJson, now)
    }
    db.exec("COMMIT")
  } catch {
    try {
      db.exec("ROLLBACK")
    } catch {}
    return NextResponse.json({ error: "Erro ao salvar configuração no banco." }, { status: 500 })
  }

  return NextResponse.json(normalizedValue)
}
