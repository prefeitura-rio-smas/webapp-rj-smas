import {
  BarChart2,
  BookText,
  ClipboardList,
  CreditCard,
  Download,
  Edit3,
  FileText,
  HeartPulse,
  Home,
  IdCard,
  LayoutDashboard,
  LineChart,
  Shield,
  ShieldCheck,
  Users,
  type LucideIcon,
} from "lucide-react"

export type NavLink = {
  id: string
  title: string
  description?: string
  href: string
  external?: boolean
  icon: LucideIcon
}

export type NavSection = {
  id: "psb" | "pse" | "cad" | "vigilancia"
  title: string
  shortTitle: string
  description: string
  href: string
  icon: LucideIcon
  items: NavLink[]
}

export type BreadcrumbItem = {
  title: string
  href: string
}

export const HOME: BreadcrumbItem = {
  title: "Início",
  href: "/",
}

export const NAV_SECTIONS: NavSection[] = [
  {
    id: "psb",
    title: "Proteção Social Básica",
    shortTitle: "PSB",
    description:
      "Acesso a Emergência Socioassistencial, Cartão Protege SUAS, Acompanhamento Familiar, Demandas Habitacionais e Documentação.",
    href: "/psb",
    icon: ShieldCheck,
    items: [
      {
        id: "emergencia",
        title: "Emergência Socioassistencial",
        description: "Painéis de monitoramento, mapa territorial e consulta de famílias.",
        href: "/psb/emergencia",
        icon: HeartPulse,
      },
      {
        id: "cartao",
        title: "Cartão Protege SUAS",
        description: "Formulários, monitoramento, consulta de cartões e legislação.",
        href: "/psb/cartao",
        icon: CreditCard,
      },
      {
        id: "demandas",
        title: "Demandas Habitacionais",
        description: "Portal do Ministério do Desenvolvimento e Assistência Social.",
        href: "https://www.gov.br/mds/pt-br/acoes-e-programas/assistencia-social",
        external: true,
        icon: Home,
      },
      {
        id: "documentacao",
        title: "Documentação",
        description: "Bibliografia básica, procedimentos operacionais e matriz de responsabilidade.",
        href: "/psb/docs",
        icon: BookText,
      },
    ],
  },
  {
    id: "pse",
    title: "Proteção Social Especial",
    shortTitle: "PSE",
    description: "Acesso a Abordagem Social, Censo Poprua e Gestão de Vagas.",
    href: "/pse",
    icon: Shield,
    items: [
      {
        id: "abordagem",
        title: "Abordagem Social",
        description: "Preenchimento de fichas, painéis de atendimentos e bases de dados.",
        href: "/pse/abordagem",
        icon: Users,
      },
      {
        id: "gestao",
        title: "Gestão de Vagas",
        description: "Monitoramento de acolhimento, vagas nas unidades e instruções.",
        href: "/pse/gestao",
        icon: ClipboardList,
      },
      {
        id: "censo",
        title: "Censo Poprua",
        description: "Painel territorial e indicadores do Censo da População em Situação de Rua.",
        href: "https://censorua-pcrj.hub.arcgis.com",
        external: true,
        icon: BarChart2,
      },
    ],
  },
  {
    id: "cad",
    title: "Cadastro Único",
    shortTitle: "CadÚnico",
    description:
      "Acesso aos Painéis de Monitoramento, Edição de Dados CTR, Formulários e Download de Base de Dados.",
    href: "/cad",
    icon: IdCard,
    items: [
      {
        id: "paineis",
        title: "Painéis de Monitoramento",
        description: "Acompanhamento de indicadores e profissionais no SIURB.",
        href: "https://siurb.rio/portal/apps/experiencebuilder/experience/?id=46630a95c6cf44e2b228311efabc1aad&page=Monitoramento-2025&views=PROFISSIONAIS-%28RH%29",
        external: true,
        icon: LayoutDashboard,
      },
      {
        id: "edicao",
        title: "Edição de dados CTR",
        description: "Painel de edição e atualização cadastral CTR.",
        href: "https://siurb.rio/portal/apps/dashboards/c710bb4dd3a54508ba338284d4b81816",
        external: true,
        icon: Edit3,
      },
      {
        id: "formularios",
        title: "Formulários",
        description: "Formulários de profissionais, Cadastro Único, ações e entrevistas.",
        href: "/cad/forms",
        icon: FileText,
      },
      {
        id: "download",
        title: "Download Base de dados",
        description: "Consulta e extração da base de dados georreferenciada.",
        href: "https://siurb.rio/portal/apps/webappviewer/index.html?id=7055563587a2431ab4d23d342274d189",
        external: true,
        icon: Download,
      },
    ],
  },
  {
    id: "vigilancia",
    title: "Vigilância Socioassistencial",
    shortTitle: "Vigilância",
    description: "Boletins Técnicos da Vigilância Socioassistencial.",
    href: "/vigilancia",
    icon: LineChart,
    items: [
      {
        id: "edicao1",
        title: "1ª Edição Boletim Técnico",
        description: "Publicação técnica da Vigilância Socioassistencial.",
        href: "https://drive.google.com/file/d/1jpae1Az5tLwIdVXZoTR_o3ydF1PVYggr/view",
        external: true,
        icon: FileText,
      },
      {
        id: "edicao2",
        title: "2ª Edição Boletim Técnico",
        description: "Segunda edição do Boletim Técnico da Vigilância Socioassistencial.",
        href: "https://drive.google.com/file/d/1ED0DnH9g_Kc7r0tUREbYHHeXUmlSMEVC/view",
        external: true,
        icon: FileText,
      },
    ],
  },
]

export function normalizePathname(pathname: string | null | undefined): string {
  if (!pathname) return "/"
  const clean = pathname.length > 1 && pathname.endsWith("/") ? pathname.slice(0, -1) : pathname
  return clean === "/homepage" ? "/" : clean
}

export function isActive(pathname: string | null | undefined, href: string): boolean {
  const current = normalizePathname(pathname)
  const target = normalizePathname(href)
  if (target === "/") return current === "/"
  return current === target || current.startsWith(`${target}/`)
}

export function getSectionById(id: NavSection["id"]): NavSection {
  const section = NAV_SECTIONS.find((s) => s.id === id)
  if (!section) {
    throw new Error(`Unknown section: ${id}`)
  }
  return section
}

export function getBreadcrumbs(pathname: string | null | undefined): BreadcrumbItem[] {
  const current = normalizePathname(pathname)
  if (current === "/") return [HOME]

  const crumbs: BreadcrumbItem[] = [HOME]
  const section = NAV_SECTIONS.find(
    (s) => current === s.href || current.startsWith(`${s.href}/`),
  )

  if (!section) return crumbs

  crumbs.push({ title: section.title, href: section.href })

  if (current !== section.href) {
    const subItem = section.items.find((item) => !item.external && item.href === current)
    if (subItem) {
      crumbs.push({ title: subItem.title, href: subItem.href })
    }
  }

  return crumbs
}
