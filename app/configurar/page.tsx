"use client"

import {
  AlertTriangle,
  ArrowLeft,
  BarChart3,
  Check,
  ChevronDown,
  ChevronRight,
  Copy,
  Download,
  Edit3,
  ExternalLink,
  GitBranch,
  GripVertical,
  HelpCircle,
  History,
  Info,
  LayoutGrid,
  Link2,
  Monitor,
  Moon,
  Palette,
  PanelLeftClose,
  PanelLeftOpen,
  Plus,
  Redo2,
  RotateCcw,
  Save,
  Search,
  SlidersHorizontal,
  Sun,
  Trash2,
  Undo2,
  Upload,
  X,
} from "lucide-react"
import Link from "next/link"
import { useCallback, useEffect, useMemo, useRef, useState, type PointerEvent as ReactPointerEvent } from "react"
import { AnimatePresence, LayoutGroup, motion } from "framer-motion"
import { getIcon } from "@/lib/icon-map"
import { LIQUID_EASE, LIQUID_SPRING } from "@/components/motion/primitives"
import { ICON_OPTIONS, ORIGINAL_THEME, type ConfigPage, type ConfigSection, type Partition, type SiteConfig } from "@/lib/site-config"
import { useSiteConfig } from "@/components/site-config-provider"
import { usePreferences } from "@/components/preferences-provider"
import { RouteFlowMap } from "@/components/configurar/route-flow-map"
import { TrainingManualModal } from "@/components/configurar/training-manual"
import { AuditDiffList, type AuditRow } from "@/components/configurar/audit-diff-viewer"
import { AnalyticsPanel } from "@/components/configurar/analytics-panel"
import { SidebarOrderEditor } from "@/components/configurar/sidebar-order-editor"
import { validateSiteConfig } from "@/components/configurar/config-validator"
import { SegmentedControl } from "@/components/ui-kit/segmented-control"

const DRAFT_STORAGE_KEY = "smas-config-draft"

type Tab = "editor" | "pages" | "audit" | "analytics"

const PROJECT_PAGES = [
  { title: "Inicio", route: "/", kind: "publico" },
  { title: "Protecao Social Basica", route: "/psb", kind: "area" },
  { title: "Emergencia Socioassistencial", route: "/psb/emergencia", kind: "pagina" },
  { title: "Cartao Protege SUAS", route: "/psb/cartao", kind: "pagina" },
  { title: "Documentacao PSB", route: "/psb/docs", kind: "pagina" },
  { title: "Demandas Habitacionais", route: "https://www.gov.br/mds/pt-br/acoes-e-programas/assistencia-social", kind: "externo" },
  { title: "Protecao Social Especial", route: "/pse", kind: "area" },
  { title: "Abordagem Social", route: "/pse/abordagem", kind: "pagina" },
  { title: "Gestao de Vagas", route: "/pse/gestao", kind: "pagina" },
  { title: "Censo Poprua", route: "https://censorua-pcrj.hub.arcgis.com", kind: "externo" },
  { title: "Cadastro Unico", route: "/cad", kind: "area" },
  { title: "Formularios", route: "/cad/forms", kind: "pagina" },
  { title: "Paineis de Monitoramento", route: "https://siurb.rio/portal/apps/experiencebuilder/experience/?id=46630a95c6cf44e2b228311efabc1aad&page=Monitoramento-2025&views=PROFISSIONAIS-%28RH%29", kind: "externo" },
  { title: "Edicao de dados CTR", route: "https://siurb.rio/portal/apps/dashboards/c710bb4dd3a54508ba338284d4b81816", kind: "externo" },
  { title: "Download Base de dados", route: "https://siurb.rio/portal/apps/webappviewer/index.html?id=7055563587a2431ab4d23d342274d189", kind: "externo" },
  { title: "Vigilancia Socioassistencial", route: "/vigilancia", kind: "area" },
  { title: "1a Edicao Boletim Tecnico", route: "https://drive.google.com/file/d/1jpae1Az5tLwIdVXZoTR_o3ydF1PVYggr/view", kind: "externo" },
  { title: "2a Edicao Boletim Tecnico", route: "https://drive.google.com/file/d/1ED0DnH9g_Kc7r0tUREbYHHeXUmlSMEVC/view", kind: "externo" },
  { title: "Login", route: "/login", kind: "privado" },
  { title: "Configurações", route: "/configurar", kind: "privado" },
]

export default function ConfigurarPage() {
  const { syncConfig } = useSiteConfig()
  const { theme, toggleTheme } = usePreferences()
  const [authorized, setAuthorized] = useState(false)
  const [config, setRawConfig] = useState<SiteConfig | null>(null)
  const [pastConfigs, setPastConfigs] = useState<SiteConfig[]>([])
  const [futureConfigs, setFutureConfigs] = useState<SiteConfig[]>([])
  const configRef = useRef<SiteConfig | null>(null)
  const lastSnapshotAtRef = useRef<number>(0)
  configRef.current = config

  const setConfig = useCallback((next: SiteConfig) => {
    const prev = configRef.current
    const now = Date.now()
    if (prev && now - lastSnapshotAtRef.current > 600) {
      setPastConfigs((history) => [...history.slice(-24), JSON.parse(JSON.stringify(prev)) as SiteConfig])
      setFutureConfigs([])
      lastSnapshotAtRef.current = now
    }
    setRawConfig(next)
  }, [])

  const undoStep = useCallback(() => {
    const current = configRef.current
    if (!current || pastConfigs.length === 0) return
    const previous = pastConfigs[pastConfigs.length - 1]
    setPastConfigs((history) => history.slice(0, -1))
    setFutureConfigs((future) => [JSON.parse(JSON.stringify(current)) as SiteConfig, ...future.slice(0, 24)])
    lastSnapshotAtRef.current = 0
    setRawConfig(previous)
    setMessage("Última ação desfeita.")
  }, [pastConfigs])

  const redoStep = useCallback(() => {
    const current = configRef.current
    if (!current || futureConfigs.length === 0) return
    const next = futureConfigs[0]
    setFutureConfigs((future) => future.slice(1))
    setPastConfigs((history) => [...history.slice(-24), JSON.parse(JSON.stringify(current)) as SiteConfig])
    lastSnapshotAtRef.current = 0
    setRawConfig(next)
    setMessage("Ação refeita.")
  }, [futureConfigs])

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (!(event.ctrlKey || event.metaKey)) return
      const active = document.activeElement as HTMLElement | null
      const tag = active?.tagName
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || active?.isContentEditable) {
        return
      }
      const key = event.key.toLowerCase()
      if (key === "z" && !event.shiftKey) {
        if (pastConfigs.length > 0) {
          event.preventDefault()
          undoStep()
        }
      } else if (key === "y" || (key === "z" && event.shiftKey)) {
        if (futureConfigs.length > 0) {
          event.preventDefault()
          redoStep()
        }
      }
    }
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [pastConfigs.length, futureConfigs.length, undoStep, redoStep])
  const [baseline, setBaseline] = useState<SiteConfig | null>(null)
  const [audit, setAudit] = useState<AuditRow[]>([])
  const [tab, setTab] = useState<Tab>("editor")
  const [selectedSection, setSelectedSection] = useState(0)
  const [homeBlockSelected, setHomeBlockSelected] = useState(false)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState("")

  useEffect(() => {
    if (!message) return
    const timer = window.setTimeout(() => setMessage(""), 4000)
    return () => window.clearTimeout(timer)
  }, [message])
  const [draggedSection, setDraggedSection] = useState<number | null>(null)
  const [device, setDevice] = useState<"desktop" | "tablet" | "mobile">("desktop")
  const [selectedPage, setSelectedPage] = useState("/")
  const [appearanceCollapsed, setAppearanceCollapsed] = useState(false)
  const [previewScale, setPreviewScale] = useState(100)
  const [activeModal, setActiveModal] = useState<"appearance" | "section" | "item" | null>(null)
  const [selectedLinkIndex, setSelectedLinkIndex] = useState(0)
  const [propertiesExpanded, setPropertiesExpanded] = useState(true)
  const [selectedPartitionId, setSelectedPartitionId] = useState("geral")
  const [draggedItem, setDraggedItem] = useState<{ sectionIndex?: number; itemIndex?: number } | null>(null)
  const [draggedPageItemIndex, setDraggedPageItemIndex] = useState<number | null>(null)
  const [editingPageRoute, setEditingPageRoute] = useState<string | null>(null)
  const [manualOpen, setManualOpen] = useState(false)
  const [issuesModal, setIssuesModal] = useState<"inspect" | "confirm-save" | null>(null)
  const [previewFilters, setPreviewFilters] = useState<Record<string, string>>({})
  const [pendingDraft, setPendingDraft] = useState<{ savedAt: number; config: SiteConfig } | null>(null)
  const [pendingDelete, setPendingDelete] = useState<{
    title: string
    description: string
    onConfirm: () => void
  } | null>(null)

  useEffect(() => {
    let active = true

    fetch("/api/auth/me", { cache: "no-store" })
      .then(async (response) => {
        if (!active) return
        if (!response.ok) {
          window.location.assign("/login?next=/configurar")
          return
        }
        const user = await response.json() as { email?: string }
        if (user.email !== "gdados.smas@prefeitura.rio") {
          await fetch("/api/auth/logout", { method: "POST" })
          window.location.assign("/login?next=/configurar")
          return
        }
        setAuthorized(true)
        const [configResponse, auditResponse] = await Promise.all([
          fetch("/api/config", { cache: "no-store" }),
          fetch("/api/config/audit", { cache: "no-store" }),
        ])
        if (configResponse.ok) {
          const value = await configResponse.json() as SiteConfig
          setRawConfig(value)
          setPastConfigs([])
          setFutureConfigs([])
          setBaseline(JSON.parse(JSON.stringify(value)))
          try {
            const rawDraft = window.localStorage.getItem(DRAFT_STORAGE_KEY)
            if (rawDraft) {
              const parsed = JSON.parse(rawDraft) as { savedAt?: number; config?: SiteConfig }
              if (parsed?.config && Array.isArray(parsed.config.sections)) {
                if (JSON.stringify(parsed.config) !== JSON.stringify(value)) {
                  setPendingDraft({ savedAt: parsed.savedAt ?? Date.now(), config: parsed.config })
                } else {
                  window.localStorage.removeItem(DRAFT_STORAGE_KEY)
                }
              }
            }
          } catch {
            // Ignore malformed local draft
          }
        }
        if (auditResponse.ok) setAudit(await auditResponse.json())
      })
      .catch(() => {
        if (active) window.location.assign("/login?next=/configurar")
      })

    return () => {
      active = false
    }
  }, [])

  const save = async () => {
    if (!config) return
    setSaving(true)
    setMessage("")
    const response = await fetch("/api/config", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(config),
    })
    if (!response.ok) {
      setMessage("Não foi possível salvar a configuração.")
    } else {
      const savedConfig = await response.json() as SiteConfig
      setRawConfig(savedConfig)
      setPastConfigs([])
      setFutureConfigs([])
      setBaseline(JSON.parse(JSON.stringify(savedConfig)))
      syncConfig(savedConfig)
      try {
        window.localStorage.removeItem(DRAFT_STORAGE_KEY)
      } catch {}
      setPendingDraft(null)
      setMessage("Configuração salva e registrada no histórico.")
      const auditResponse = await fetch("/api/config/audit", { cache: "no-store" })
      if (auditResponse.ok) setAudit(await auditResponse.json())
    }
    setSaving(false)
  }

  const resetTheme = () => {
    if (!config) return
    setConfig({
      ...config,
      ...ORIGINAL_THEME,
    })
  }

  const resetAll = () => {
    if (baseline) setRawConfig(JSON.parse(JSON.stringify(baseline)))
    setPastConfigs([])
    setFutureConfigs([])
    try {
      window.localStorage.removeItem(DRAFT_STORAGE_KEY)
    } catch {}
    setPendingDraft(null)
  }

  const reorderSection = (targetIndex: number, targetPartitionId?: string) => {
    if (!config || draggedSection === null) return
    const current = config.sections[draggedSection]
    if (!current) return
    if (draggedSection === targetIndex && (!targetPartitionId || current.partitionId === targetPartitionId)) return
    const sections = [...config.sections]
    const [moved] = sections.splice(draggedSection, 1)
    const updatedMoved = targetPartitionId ? { ...moved, partitionId: targetPartitionId } : moved
    sections.splice(targetIndex, 0, updatedMoved)
    setConfig({ ...config, sections })
    setSelectedSection(targetIndex)
    setDraggedSection(targetIndex)
    setDraggedItem({ sectionIndex: targetIndex })
  }

  const updateSection = (index: number, patch: Partial<ConfigSection>) => {
    if (!config) return
    const sections = [...config.sections]
    sections[index] = { ...sections[index], ...patch }
    setConfig({ ...config, sections })
  }

  const createSection = () => {
    if (!config) return
    const counter = Date.now()
    const section: ConfigSection = {
      id: `bloco-${counter}`,
      title: "Novo bloco",
      shortTitle: "Novo",
      description: "Descrição do novo bloco.",
      href: `/bloco-${counter}`,
      icon: "Home",
      items: [],
      partitions: [{ id: "geral", title: "Geral", showTitle: false, layout: "cards", gridColumns: 2 }],
      partitionId: selectedPartitionId,
    }
    setConfig({ ...config, sections: [...config.sections, section] })
    setSelectedSection(config.sections.length)
    setHomeBlockSelected(true)
    setSelectedPartitionId("geral")
    setActiveModal("section")
  }

  const requestDeletePage = (route: string, label?: string) => {
    if (!config || route === "/") return
    setPendingDelete({
      title: `Excluir "${label ?? route}"?`,
      description: "Esta ação removerá a página e seus vínculos da configuração atual.",
      onConfirm: () => deletePage(route),
    })
  }

  const deletePage = (route: string) => {
    if (!config || route === "/") return
    const nextSections = config.sections
      .filter((section) => section.href !== route)
      .map((section) => ({
        ...section,
        items: section.items.filter(
          (item) => item.href !== route && item.pageSlug !== route,
        ),
      }))
    const removedSection = config.sections.find((section) => section.href === route)
    const removedSectionRoutes = new Set(
      removedSection ? removedSection.items.map((item) => item.href) : [],
    )
    const nextPages = (config.pages ?? []).filter(
      (page) => page.route !== route && !removedSectionRoutes.has(page.route),
    )
    setConfig({ ...config, sections: nextSections, pages: nextPages })
    if (selectedPage === route || removedSectionRoutes.has(selectedPage)) {
      setSelectedPage("/")
      setSelectedSection(0)
      setHomeBlockSelected(false)
      setSelectedLinkIndex(0)
      setSelectedPartitionId("geral")
    } else if (removedSection) {
      setSelectedSection(0)
      setHomeBlockSelected(false)
      setSelectedLinkIndex(0)
    }
    setActiveModal(null)
  }

  const requestDeleteItem = (itemIndex: number) => {
    if (!config) return
    const editingPage = selectedPage !== "/" ? config.pages?.find((p) => p.route === selectedPage) : undefined
    const targetItem = editingPage ? editingPage.items[itemIndex] : config.sections[selectedSection]?.items[itemIndex]
    if (!targetItem) return
    setPendingDelete({
      title: `Excluir botão "${targetItem.title}"?`,
      description:
        (targetItem.targetType ?? (targetItem.external ? "link" : "page")) === "page"
          ? "O botão e a página vinculada a ele serão removidos da configuração atual."
          : "O botão/link será removido da configuração atual.",
      onConfirm: () => deleteItem(itemIndex),
    })
  }

  const deleteItem = (itemIndex: number) => {
    if (!config) return
    const editingPage = selectedPage !== "/" ? config.pages?.find((p) => p.route === selectedPage) : undefined
    if (editingPage) {
      const removed = editingPage.items[itemIndex]
      const nextPages = (config.pages ?? []).map((p) =>
        p.route === editingPage.route
          ? { ...p, items: p.items.filter((_, idx) => idx !== itemIndex) }
          : p,
      )
      setConfig({ ...config, pages: nextPages })
      if (selectedLinkIndex >= editingPage.items.length - 1) setSelectedLinkIndex(0)
      if (removed && activeModal === "item") setActiveModal(null)
      return
    }
    const section = config.sections[selectedSection]
    if (!section) return
    const removed = section.items[itemIndex]
    const nextSections = [...config.sections]
    nextSections[selectedSection] = {
      ...section,
      items: section.items.filter((_, idx) => idx !== itemIndex),
    }
    const nextPages =
      removed && !removed.external && removed.href
        ? (config.pages ?? []).filter((p) => p.route !== removed.href && p.route !== removed.pageSlug)
        : config.pages
    setConfig({ ...config, sections: nextSections, pages: nextPages })
    if (selectedLinkIndex >= section.items.length - 1) setSelectedLinkIndex(0)
    if (activeModal === "item") setActiveModal(null)
  }

  const createItem = () => {
    if (!config) return
    const counter = Date.now()
    const newItem = {
      id: `item-${counter}`,
      title: "Novo item",
      description: "Descricao do novo botao.",
      href: "",
      external: false,
      targetType: "link" as const,
      icon: "Home" as const,
      partitionId: selectedPartitionId,
    }

    const configuredPage = config.pages?.find((page) => page.route === selectedPage)
    if (configuredPage) {
      const pages = (config.pages ?? []).map((page) =>
        page.route === selectedPage
          ? { ...page, items: [...page.items, newItem] }
          : page,
      )
      setConfig({ ...config, pages })
      setSelectedLinkIndex(configuredPage.items.length)
      setEditingPageRoute(selectedPage)
      setActiveModal("item")
      return
    }

    const sections = [...config.sections]
    const section = sections[selectedSection]
    if (section) {
      sections[selectedSection] = {
        ...section,
        items: [...section.items, newItem],
      }
      setConfig({ ...config, sections })
      setSelectedLinkIndex(section.items.length)
      setEditingPageRoute(selectedPage)
      setActiveModal("item")
    }
  }

  const duplicateItem = (itemIndex: number) => {
    if (!config) return
    const counter = Date.now()
    const configuredPage = config.pages?.find((page) => page.route === selectedPage)
    if (configuredPage) {
      const source = configuredPage.items[itemIndex]
      if (!source) return
      const cloned = {
        ...source,
        id: `item-${counter}`,
        title: `${source.title} (cópia)`,
      }
      const nextItems = [...configuredPage.items]
      nextItems.splice(itemIndex + 1, 0, cloned)
      const pages = (config.pages ?? []).map((page) =>
        page.route === selectedPage ? { ...page, items: nextItems } : page,
      )
      setConfig({ ...config, pages })
      setSelectedLinkIndex(itemIndex + 1)
      setEditingPageRoute(selectedPage)
      setActiveModal("item")
      return
    }

    const sections = [...config.sections]
    const section = sections[selectedSection]
    if (!section) return
    const source = section.items[itemIndex]
    if (!source) return
    const cloned = {
      ...source,
      id: `item-${counter}`,
      title: `${source.title} (cópia)`,
    }
    const nextItems = [...section.items]
    nextItems.splice(itemIndex + 1, 0, cloned)
    sections[selectedSection] = { ...section, items: nextItems }
    setConfig({ ...config, sections })
    setSelectedLinkIndex(itemIndex + 1)
    setEditingPageRoute(selectedPage)
    setActiveModal("item")
  }

  useEffect(() => {
    setHomeBlockSelected(false)
  }, [selectedPage, tab, selectedPartitionId, previewFilters])

  const dirty = useMemo(() => {
    return Boolean(config && baseline && JSON.stringify(config) !== JSON.stringify(baseline))
  }, [config, baseline])

  useEffect(() => {
    if (!config || !dirty) return
    const timer = window.setTimeout(() => {
      try {
        window.localStorage.setItem(
          DRAFT_STORAGE_KEY,
          JSON.stringify({ savedAt: Date.now(), config }),
        )
        setPendingDraft(null)
      } catch {
        // Ignore storage quota errors
      }
    }, 500)
    return () => window.clearTimeout(timer)
  }, [config, dirty])

  useEffect(() => {
    if (!dirty) return
    const handleBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault()
      event.returnValue = ""
    }
    window.addEventListener("beforeunload", handleBeforeUnload)
    return () => window.removeEventListener("beforeunload", handleBeforeUnload)
  }, [dirty])

  const configIssues = useMemo(() => (config ? validateSiteConfig(config) : []), [config])

  if (!authorized || !config) {
    return (
      <main className="configurar-shell flex min-h-screen items-center justify-center bg-[#f4f7fb]">
        <p role="status" className="text-sm text-slate-500">Verificando acesso seguro...</p>
      </main>
    )
  }

  const basePreviewWidth = device === "mobile" ? 360 : device === "tablet" ? 720 : 1120
  const previewWidth = `${Math.round(basePreviewWidth * previewScale / 100)}px`
  const previewAspect = device === "mobile" ? "9 / 16" : device === "tablet" ? "4 / 3" : "16 / 10"
  const activePartition = getEditorPartitions(config, selectedPage, selectedSection)
    .find((partition) => partition.id === selectedPartitionId)
    ?? getEditorPartitions(config, selectedPage, selectedSection)[0]

  const startPreviewResize = (event: ReactPointerEvent<HTMLButtonElement>) => {
    event.preventDefault()
    const startX = event.clientX
    const startY = event.clientY
    const startScale = previewScale

    const handleMove = (moveEvent: PointerEvent) => {
      const delta = (moveEvent.clientX - startX + moveEvent.clientY - startY) / 8
      setPreviewScale(Math.max(60, Math.min(130, Math.round(startScale + delta))))
    }
    const handleUp = () => {
      window.removeEventListener("pointermove", handleMove)
      window.removeEventListener("pointerup", handleUp)
    }

    window.addEventListener("pointermove", handleMove)
    window.addEventListener("pointerup", handleUp)
  }
  const getPartitionColumns = (partition: Partition | undefined) => {
    const cols = partition?.gridColumns ?? config.gridColumns
    if (device === "mobile") return 1
    if (device === "tablet") return Math.min(cols, 2)
    return cols
  }

  return (
    <main className="configurar-shell min-h-screen bg-[#eef2f7] text-slate-950">
      <header className="liquid-glass sticky top-0 z-40 flex h-16 items-center justify-between border-b border-slate-200/80 bg-white/85 px-4 lg:px-6">
        <div className="flex items-center gap-3">
          <Link
            href="/"
            aria-label="Voltar ao sistema"
            className="inline-flex size-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 transition-colors hover:bg-slate-50"
          >
            <ArrowLeft className="size-5" />
          </Link>
          <div>
            <h1 className="text-base font-bold leading-tight">Construtor de interface</h1>
            <p className="flex items-center gap-1.5 text-xs text-slate-500">
              <span className={`size-2 rounded-full ${dirty ? "animate-pulse bg-amber-500" : "bg-emerald-500"}`} aria-hidden="true" />
              {dirty ? "Alterações não salvas" : "Todas as alterações salvas"}
            </p>
          </div>
        </div>

        <nav className="hidden items-center rounded-lg bg-slate-100 p-1 md:flex" aria-label="Abas do configurador">
          {([
            ["editor", "Editor", LayoutGrid],
            ["pages", "Todas as páginas", Link2],
            ["audit", "Auditoria", History],
            ["analytics", "Métricas", BarChart3],
          ] as const).map(([value, label, Icon]) => (
            <button
              key={value}
              type="button"
              onClick={() => setTab(value)}
              className={`relative inline-flex min-h-9 items-center gap-2 rounded-md px-3 text-sm font-semibold transition-colors ${tab === value ? "text-slate-950" : "text-slate-500 hover:text-slate-800"}`}
            >
              {tab === value && (
                <motion.span
                  layoutId="configurar-tab-pill"
                  transition={LIQUID_SPRING}
                  aria-hidden="true"
                  className="absolute inset-0 rounded-md bg-white shadow-sm"
                />
              )}
              <Icon className="relative z-10 size-4" />
              <span className="relative z-10">{label}</span>
            </button>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setManualOpen(true)}
            aria-label="Abrir manual de treinamento"
            title="Manual de treinamento"
            className="inline-flex size-10 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 hover:border-[#006B99] hover:bg-sky-50 hover:text-[#006B99]"
          >
            <HelpCircle className="size-4" />
          </button>
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === "dark" ? "Ativar tema claro" : "Ativar tema escuro"}
            aria-pressed={theme === "dark"}
            title={theme === "dark" ? "Tema claro" : "Tema escuro"}
            className="inline-flex size-10 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
          >
            {theme === "dark" ? <Sun className="size-4" /> : <Moon className="size-4" />}
          </button>
          {configIssues.length > 0 && (
            <button
              type="button"
              onClick={() => setIssuesModal("inspect")}
              title="Ver alertas de links e rotas"
              className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-amber-300 bg-amber-50 px-3 text-xs font-bold text-amber-800 hover:bg-amber-100 dark:border-amber-700/70 dark:bg-amber-950/40 dark:text-amber-300"
            >
              <AlertTriangle className="size-3.5 shrink-0" />
              <span className="hidden sm:inline">{configIssues.length} alerta{configIssues.length > 1 ? "s" : ""}</span>
            </button>
          )}
          <div className="hidden items-center rounded-lg border border-slate-200 bg-white p-0.5 sm:inline-flex">
            <button
              type="button"
              onClick={undoStep}
              disabled={pastConfigs.length === 0}
              title="Desfazer passo"
              aria-label="Desfazer passo"
              className="inline-flex size-9 items-center justify-center rounded-md text-slate-700 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-35"
            >
              <Undo2 className="size-4" />
            </button>
            <button
              type="button"
              onClick={redoStep}
              disabled={futureConfigs.length === 0}
              title="Refazer passo"
              aria-label="Refazer passo"
              className="inline-flex size-9 items-center justify-center rounded-md text-slate-700 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-35"
            >
              <Redo2 className="size-4" />
            </button>
          </div>
          {dirty && (
            <button type="button" onClick={resetAll} title="Descartar todas as alterações não salvas" className="hidden min-h-10 items-center gap-2 rounded-lg px-3 text-sm font-semibold text-slate-600 hover:bg-slate-100 sm:inline-flex">
              <RotateCcw className="size-4" />
              Descartar
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              if (configIssues.length > 0) {
                setIssuesModal("confirm-save")
              } else {
                save()
              }
            }}
            disabled={saving || !dirty}
            className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-[#13335F] px-4 text-sm font-bold text-white disabled:cursor-not-allowed disabled:opacity-50"
          >
            {saving ? "Salvando..." : <><Save className="size-4" /> Salvar</>}
          </button>
        </div>
      </header>

      <nav className="flex border-b border-slate-200 bg-white p-2 md:hidden" aria-label="Abas do configurador">
        {(["editor", "pages", "audit", "analytics"] as Tab[]).map((value) => (
          <button key={value} type="button" onClick={() => setTab(value)} className={`flex-1 rounded-md py-2 text-xs font-bold ${tab === value ? "bg-slate-100" : "text-slate-500"}`}>
            {value === "editor" ? "Editor" : value === "pages" ? "Todas as páginas" : value === "audit" ? "Auditoria" : "Métricas"}
          </button>
        ))}
      </nav>

      <AnimatePresence>
        {pendingDraft && (
          <div className="pointer-events-none fixed inset-x-0 top-20 z-[98] flex justify-center px-4">
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2, ease: LIQUID_EASE }}
              role="status"
              className="pointer-events-auto flex max-w-full flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-300 bg-amber-50/95 px-4 py-2.5 text-sm text-amber-900 shadow-xl backdrop-blur-md dark:border-amber-700/70 dark:bg-amber-950/95 dark:text-amber-200"
            >
              <div className="flex items-center gap-2">
                <AlertTriangle className="size-4 shrink-0 text-amber-600 dark:text-amber-400" />
                <span>
                  Rascunho automático não salvo encontrado ({new Date(pendingDraft.savedAt).toLocaleString("pt-BR")}).
                </span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setConfig(pendingDraft.config)
                    setPendingDraft(null)
                    setMessage("Rascunho restaurado no editor. Clique em Salvar para publicar no banco.")
                  }}
                  className="rounded-md bg-amber-600 px-3 py-1 text-xs font-bold text-white hover:bg-amber-700"
                >
                  Restaurar rascunho
                </button>
                <button
                  type="button"
                  onClick={() => {
                    try {
                      window.localStorage.removeItem(DRAFT_STORAGE_KEY)
                    } catch {}
                    setPendingDraft(null)
                  }}
                  className="rounded-md border border-amber-300 bg-white px-3 py-1 text-xs font-semibold text-amber-900 hover:bg-amber-100 dark:border-amber-700 dark:bg-slate-900 dark:text-amber-200"
                >
                  Descartar
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {message && (
          <div className="pointer-events-none fixed inset-x-0 top-20 z-[99] flex justify-center px-4">
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2, ease: LIQUID_EASE }}
              role="status"
              className="flex max-w-full items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50/95 px-4 py-2.5 text-sm font-medium text-emerald-800 shadow-lg backdrop-blur-md dark:border-emerald-800 dark:bg-emerald-950/95 dark:text-emerald-200"
            >
              <Check className="size-4 shrink-0" />
              <span>{message}</span>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {tab === "editor" && (
        <div className={`grid min-h-[calc(100vh-4rem)] grid-cols-1 ${appearanceCollapsed ? "xl:grid-cols-[56px_minmax(0,1fr)_380px]" : "xl:grid-cols-[272px_minmax(0,1fr)_380px]"}`}>
          <aside className="border-b border-slate-200 bg-white p-3 xl:border-b-0 xl:border-r">
            <div className="flex items-center justify-between">
              {!appearanceCollapsed && (
                <h2 className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500">
                  <SlidersHorizontal className="size-4" /> Aparência
                </h2>
              )}
              <button
                type="button"
                onClick={() => setAppearanceCollapsed((value) => !value)}
                title={appearanceCollapsed ? "Expandir aparência" : "Retrair aparência"}
                aria-label={appearanceCollapsed ? "Expandir aparência" : "Retrair aparência"}
                className="flex size-9 items-center justify-center rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-50"
              >
                {appearanceCollapsed ? <PanelLeftOpen className="size-4" /> : <PanelLeftClose className="size-4" />}
              </button>
            </div>

            {appearanceCollapsed ? (
              <div className="mt-4 flex flex-col items-center gap-2">
                <button
                  type="button"
                  onClick={() => setAppearanceCollapsed(false)}
                  title="Expandir painel de Aparência"
                  aria-label="Expandir painel de Aparência"
                  className="flex size-9 items-center justify-center rounded-lg bg-slate-100 text-slate-500 hover:bg-sky-50 hover:text-[#006B99]"
                >
                  <SlidersHorizontal className="size-4" />
                </button>
              </div>
            ) : (
              <>
            <details open className="group mt-3 rounded-xl border border-slate-200">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-2 px-3 py-3 [&::-webkit-details-marker]:hidden">
                <span>
                  <span className="block text-sm font-bold text-slate-800">Partições</span>
                  <span className="mt-0.5 block text-xs leading-4 text-slate-500">Divida os blocos em andares nomeados.</span>
                </span>
                <ChevronDown className="size-4 shrink-0 text-slate-400 transition-transform duration-200 group-open:rotate-180" aria-hidden="true" />
              </summary>
              <div className="space-y-2 px-3 pb-3">
                {getEditorPartitions(config, selectedPage, selectedSection).map((partition) => (
                  <button
                    key={partition.id}
                    type="button"
                    onClick={() => setSelectedPartitionId(partition.id)}
                    className={`flex min-h-9 w-full items-center rounded-lg border px-3 text-left text-xs font-bold ${selectedPartitionId === partition.id ? "border-[#006B99] bg-sky-50 text-[#006B99]" : "border-slate-200 text-slate-700"}`}
                  >
                    {partition.title}
                  </button>
                ))}
              </div>
            </details>

            <details open className="group mt-3 rounded-xl border border-slate-200">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-2 px-3 py-3 [&::-webkit-details-marker]:hidden">
                <span>
                  <span className="block text-sm font-bold text-slate-800">Modelo da página</span>
                  <span className="mt-0.5 block text-xs leading-4 text-slate-500">Escolha como os blocos são apresentados.</span>
                </span>
                <ChevronDown className="size-4 shrink-0 text-slate-400 transition-transform duration-200 group-open:rotate-180" aria-hidden="true" />
              </summary>
              <div className="grid grid-cols-3 gap-2 px-3 pb-3">
              {([
                ["cards", "Cards", "lg:grid"],
                ["compact", "Lista", "stack"],
                ["wide", "Faixa", "wide"],
              ] as const).map(([value, label, kind]) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => updateEditorPartition(setConfig, config, selectedPage, selectedSection, selectedPartitionId, { layout: value })}
                  className={`rounded-lg border p-2 text-left ${(activePartition?.layout ?? config.layout) === value ? "border-[#006B99] bg-sky-50" : "border-slate-200"}`}
                >
                  <div className={`mb-2 h-8 ${kind === "stack" ? "space-y-1" : "grid grid-cols-2 gap-1"}`}>
                    {kind === "stack" ? <><div className="h-2 rounded bg-slate-300" /><div className="h-2 rounded bg-slate-300" /></> : <><div className="rounded bg-slate-300" /><div className="rounded bg-slate-300" /></>}
                  </div>
                  <span className="text-xs font-bold">{label}</span>
                </button>
              ))}
              </div>
            </details>

            <details open className="group mt-3 rounded-xl border border-slate-200">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-2 px-3 py-3 [&::-webkit-details-marker]:hidden">
                <span>
                  <span className="block text-sm font-bold text-slate-800">Grade da página</span>
                  <span className="mt-0.5 block text-xs leading-4 text-slate-500">Quantidade de colunas dos blocos.</span>
                </span>
                <ChevronDown className="size-4 shrink-0 text-slate-400 transition-transform duration-200 group-open:rotate-180" aria-hidden="true" />
              </summary>
              <div className="grid grid-cols-4 gap-2 px-3 pb-3">
              {([1, 2, 3, 4] as const).map((columns) => (
                <button
                  key={columns}
                  type="button"
                  onClick={() => updateEditorPartition(setConfig, config, selectedPage, selectedSection, selectedPartitionId, { gridColumns: columns })}
                  className={`h-10 rounded-lg border ${(activePartition?.gridColumns ?? config.gridColumns) === columns ? "border-[#006B99] bg-sky-50" : "border-slate-200"}`}
                  aria-label={`${columns} colunas`}
                >
                  <span className="mx-auto flex w-7 justify-center gap-[2px]">
                    {Array.from({ length: columns }).map((_, index) => <span key={index} className="h-5 flex-1 rounded-sm bg-slate-400" />)}
                  </span>
                </button>
              ))}
              </div>
            </details>

            <SidebarOrderEditor config={config} onChange={setConfig} />

            </>
            )}
          </aside>

          <section className="min-w-0 bg-[#e7edf5] p-3 [background-image:radial-gradient(rgba(19,51,95,0.08)_1px,transparent_1px)] [background-size:18px_18px] lg:p-5">
            <div className="mb-3 flex items-center justify-between">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Visualização</p>
                <select
                  value={selectedPage}
                  onChange={(event) => {
                    const route = event.target.value
                    setSelectedPage(route)
                    if (route === "/") {
                      setSelectedSection(0)
                    } else {
                      const index = config.sections.findIndex((section) => section.href === route)
                      if (index >= 0) setSelectedSection(index)
                    }
                  }}
                  className="mt-1 h-9 rounded-lg border border-slate-200 bg-white px-3 text-sm font-semibold"
                >
                  <option value="/">Inicio</option>
                  {config.sections.map((section) => (
                    <option key={section.id} value={section.href}>{section.title}</option>
                  ))}
                  {(config.pages ?? []).map((page) => (
                    <option key={`config-page-${page.id}`} value={page.route}>
                      {page.title}
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex items-center gap-2">
                <div className="flex rounded-lg border border-slate-200 bg-white p-1">
                  {(["desktop", "tablet", "mobile"] as const).map((value) => (
                    <button
                      key={value}
                      type="button"
                      onClick={() => setDevice(value)}
                      className={`relative rounded-md px-2.5 py-1 text-xs font-bold transition-colors ${device === value ? "text-slate-900" : "text-slate-400 hover:text-slate-700"}`}
                    >
                      {device === value && (
                        <motion.span
                          layoutId="configurar-device-pill"
                          transition={LIQUID_SPRING}
                          aria-hidden="true"
                          className="absolute inset-0 rounded-md bg-slate-100"
                        />
                      )}
                      <span className="relative z-10">
                        {value === "desktop" ? "Desktop" : value === "tablet" ? "Tablet" : "Mobile"}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="relative mx-auto overflow-visible rounded-xl border border-slate-300 bg-white shadow-xl transition-[width] duration-300 ease-out" style={{ width: previewWidth, maxWidth: "100%", aspectRatio: previewAspect }}>
              <button
                type="button"
                onPointerDown={startPreviewResize}
                title="Arrastar na diagonal para redimensionar mantendo proporção"
                aria-label="Redimensionar visualização"
                className="absolute -bottom-2 -right-2 z-30 flex size-5 cursor-nwse-resize items-center justify-center rounded-full border-2 border-white bg-[#006B99] shadow"
              >
                <span className="block size-1.5 border-b border-r border-white" />
              </button>
              <div className="border-b border-slate-200 bg-slate-50 px-4 py-2">
                <div className="flex items-center gap-1">
                  <span className="size-2 rounded-full bg-red-400" />
                  <span className="size-2 rounded-full bg-amber-400" />
                  <span className="size-2 rounded-full bg-emerald-400" />
                  <span className="ml-3 h-5 w-48 max-w-[60%] rounded bg-white" />
                </div>
              </div>
              <div className="h-[calc(100%-2rem)] overflow-auto rounded-b-xl bg-background p-4 sm:p-6">
                <LayoutGroup>
                {selectedPage === "/" ? (
                  <>
                    {config.homeBanner?.notice?.trim() && (
                      <div
                        className={`mb-3 flex items-center justify-center gap-2 rounded-xl border px-3.5 py-2 text-center text-xs font-medium ${
                          config.homeBanner.noticeTone === "warning"
                            ? "border-amber-300 bg-amber-50 text-amber-900 dark:border-amber-700/70 dark:bg-amber-950/40 dark:text-amber-200"
                            : "border-sky-200 bg-sky-50 text-sky-900 dark:border-sky-800/70 dark:bg-sky-950/40 dark:text-sky-200"
                        }`}
                      >
                        {config.homeBanner.noticeTone === "warning" ? (
                          <AlertTriangle className="size-3.5 shrink-0 text-amber-600 dark:text-amber-400" aria-hidden="true" />
                        ) : (
                          <Info className="size-3.5 shrink-0 text-[#006B99] dark:text-sky-400" aria-hidden="true" />
                        )}
                        <span>{config.homeBanner.notice}</span>
                      </div>
                    )}
                    <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#0E2444] via-[#13335F] to-[#0B4F78] p-5 text-white shadow-md sm:p-7">
                      <div aria-hidden="true" className="pointer-events-none absolute inset-0 opacity-20 [background-image:radial-gradient(rgba(255,255,255,0.35)_1px,transparent_1px)] [background-size:18px_18px]" />
                      <p className="relative text-[10px] font-bold uppercase tracking-wider text-white/80">
                        {config.homeBanner?.eyebrow?.trim() || "Secretaria Municipal de Assistência Social"}
                      </p>
                      <h2 className="relative mt-2 text-xl font-bold sm:text-2xl">
                        {config.homeBanner?.title?.trim() || "Bem-vindo(a) ao Sistema Integrado SMAS-Rio"}
                      </h2>
                      <p className="relative mt-1.5 text-xs text-white/85">
                        {config.homeBanner?.description?.trim() || "Acesso centralizado a painéis de monitoramento, formulários, bases de dados e documentação técnica."}
                      </p>
                    </div>
                    {getEditorPartitions(config, "/", selectedSection).map((partition) => {
                      const filterOptions = partition.filterOptions?.filter((opt) => opt.trim().length > 0) ?? []
                      const hasFilter = filterOptions.length > 0
                      const filterKey = `home:${partition.id}`
                      const activeFilter = hasFilter
                        ? (previewFilters[filterKey] && filterOptions.includes(previewFilters[filterKey])
                            ? previewFilters[filterKey]
                            : filterOptions[0])
                        : ""
                      const visibleSections = config.sections
                        .filter((section) => (section.partitionId ?? "geral") === partition.id)
                        .filter((section) => !hasFilter || !section.filterValue || section.filterValue === activeFilter)
                      return (
                      <div
                        key={partition.id}
                        onDragOver={(event) => event.preventDefault()}
                        onDragEnter={() => {
                          if (draggedSection === null) return
                          const current = config.sections[draggedSection]
                          if (!current || (current.partitionId ?? "geral") === partition.id) return
                          const sections = [...config.sections]
                          sections[draggedSection] = { ...current, partitionId: partition.id }
                          setConfig({ ...config, sections })
                        }}
                        onDrop={(event) => {
                          event.preventDefault()
                          setDraggedSection(null)
                          setDraggedItem(null)
                        }}
                        className={partition.showTitle === false ? "mt-3" : "mt-5"}
                      >
                        {partition.showTitle !== false && (
                          <div className="mb-2 flex items-center gap-2">
                            <span className="h-px flex-1 bg-slate-200" />
                            <span className="rounded-full bg-slate-100 px-2 py-1 text-[10px] font-bold uppercase text-slate-500">{partition.title}</span>
                            <span className="h-px flex-1 bg-slate-200" />
                          </div>
                        )}
                        {hasFilter && (
                          <div className="mb-3 flex justify-end">
                            <SegmentedControl
                              label={partition.filterLabel?.trim() || "Filtro"}
                              options={filterOptions}
                              value={activeFilter}
                              onChange={(val) => setPreviewFilters((prev) => ({ ...prev, [filterKey]: val }))}
                            />
                          </div>
                        )}
                        <div className="grid gap-3" style={{ gridTemplateColumns: `repeat(${getPartitionColumns(partition)}, minmax(0, 1fr))` }}>
                      {visibleSections.map((section) => {
                        const index = config.sections.findIndex((entry) => entry.id === section.id)
                        const Icon = getIcon(section.icon)
                        return (
                          <motion.div
                            layout
                            transition={LIQUID_SPRING}
                            key={section.id}
                          >
                            <article
                              draggable
                            onDragStart={(event) => {
                              event.dataTransfer.effectAllowed = "move"
                              setDraggedSection(index)
                              setDraggedItem({ sectionIndex: index })
                            }}
                            onDragEnter={(event) => {
                              event.preventDefault()
                              event.stopPropagation()
                              if (draggedSection !== null && draggedSection !== index) {
                                reorderSection(index, partition.id)
                              }
                            }}
                            onDragOver={(event) => event.preventDefault()}
                            onDrop={(event) => {
                              event.preventDefault()
                              event.stopPropagation()
                              setDraggedSection(null)
                              setDraggedItem(null)
                            }}
                            onDragEnd={() => {
                              setDraggedSection(null)
                              setDraggedItem(null)
                            }}
                            onClick={() => {
                              if (homeBlockSelected && selectedSection === index) {
                                setHomeBlockSelected(false)
                                return
                              }
                              setSelectedSection(index)
                              setHomeBlockSelected(true)
                              setSelectedLinkIndex(0)
                              setPropertiesExpanded(true)
                            }}
                            className={`relative cursor-grab ${config.cornerRadius === "small" ? "rounded-lg" : config.cornerRadius === "medium" ? "rounded-xl" : "rounded-2xl"} border bg-card p-4 text-card-foreground transition-colors ${draggedSection === index ? "scale-[0.97] border-dashed border-[#006B99] opacity-45" : homeBlockSelected && selectedSection === index ? "border-[#006B99] ring-2 ring-sky-100 dark:ring-sky-900" : "border-slate-200"} ${(activePartition?.layout ?? config.layout) === "compact" ? "flex" : ""}`}
                          >
                            <GripVertical className="absolute right-2 top-2 size-4 text-slate-300" />
                            <div className="flex items-start gap-3">
                              <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-accent text-accent-foreground">
                                <Icon className="size-5" />
                              </div>
                              <div className="min-w-0">
                                <h3 className="truncate text-sm font-bold">{section.title}</h3>
                                <p className="mt-1 line-clamp-2 text-xs text-slate-500">{section.description}</p>
                              </div>
                            </div>
                            {(partition.layout ?? config.layout) !== "compact" && (
                              <div className="mt-3 space-y-1 border-t border-slate-100 pt-2">
                                {section.items.slice(0, device === "mobile" ? 3 : 4).map((item) => (
                                  <div key={item.id} className="flex items-center justify-between rounded px-2 py-1 text-xs">
                                    <span className="truncate">{item.title}</span>
                                    {item.external ? <ExternalLink className="size-3 shrink-0 text-slate-400" /> : <ChevronRight className="size-3 shrink-0 text-slate-400" />}
                                  </div>
                                ))}
                              </div>
                            )}
                            </article>
                          </motion.div>
                        )
                      })}
                    </div>
                        <button
                          type="button"
                          onClick={createSection}
                          className="mt-3 flex min-h-32 w-full items-center justify-center gap-2 rounded-2xl border border-dashed border-slate-300 bg-slate-50 text-slate-500 hover:border-[#006B99] hover:bg-sky-50 hover:text-[#006B99]"
                        >
                          <Plus className="size-5" />
                          <span className="text-xs font-bold">Criar bloco</span>
                        </button>
                      </div>
                    )
                    })}
                  </>
                ) : (() => {
                  const configuredPage = config.pages?.find((page) => page.route === selectedPage)
                  if (configuredPage) {
                    const pagePartitions = configuredPage.partitions?.length ? configuredPage.partitions : [{ id: "geral", title: "Geral", showTitle: false, layout: "cards" as const, gridColumns: 2 as const }]
                    return (
                      <div>
                        <div className="mb-5 rounded-2xl bg-primary p-6 text-primary-foreground">
                          <p className="text-[10px] font-bold uppercase tracking-wider text-primary-foreground/80">{configuredPage.eyebrow}</p>
                          <h2 className="mt-2 text-xl font-bold">{configuredPage.title}</h2>
                          <p className="mt-2 text-sm text-primary-foreground/90">{configuredPage.description}</p>
                        </div>
                        {pagePartitions.map((partition) => {
                          const filterOptions = partition.filterOptions?.filter((opt) => opt.trim().length > 0) ?? []
                          const hasFilter = filterOptions.length > 0
                          const filterKey = `${configuredPage.route}:${partition.id}`
                          const activeFilter = hasFilter
                            ? (previewFilters[filterKey] && filterOptions.includes(previewFilters[filterKey])
                                ? previewFilters[filterKey]
                                : filterOptions[0])
                            : ""
                          const items = configuredPage.items
                            .filter((item) => (item.partitionId ?? "geral") === partition.id)
                            .filter((item) => !hasFilter || !item.filterValue || item.filterValue === activeFilter)
                          return (
                            <div
                              key={partition.id}
                              className="mb-5"
                              onDragOver={(event) => event.preventDefault()}
                              onDrop={() => {
                                if (draggedPageItemIndex === null) return
                                const pages = (config.pages ?? []).map((page) =>
                                  page.route === configuredPage.route
                                    ? {
                                        ...page,
                                        items: page.items.map((item, index) =>
                                          index === draggedPageItemIndex ? { ...item, partitionId: partition.id } : item,
                                        ),
                                      }
                                    : page,
                                )
                                setConfig({ ...config, pages })
                                setDraggedPageItemIndex(null)
                              }}
                            >
                              {partition.showTitle !== false && (
                                <div className="mb-2 flex items-center gap-2">
                                  <span className="h-px flex-1 bg-slate-200" />
                                  <span className="rounded-full bg-slate-100 px-2 py-1 text-[10px] font-bold uppercase text-slate-500">{partition.title}</span>
                                  <span className="h-px flex-1 bg-slate-200" />
                                </div>
                              )}
                              {hasFilter && (
                                <div className="mb-3 flex justify-end">
                                  <SegmentedControl
                                    label={partition.filterLabel?.trim() || "Filtro"}
                                    options={filterOptions}
                                    value={activeFilter}
                                    onChange={(val) => setPreviewFilters((prev) => ({ ...prev, [filterKey]: val }))}
                                  />
                                </div>
                              )}
                              <div className="grid gap-3" style={{ gridTemplateColumns: `repeat(${getPartitionColumns(partition)}, minmax(0, 1fr))` }}>
                                {items.map((item) => {
                                  const ItemIcon = getIcon(item.icon)
                                  return (
                                    <motion.div
                                      layout
                                      transition={LIQUID_SPRING}
                                      key={item.id}
                                    >
                                      <article
                                        draggable
                                      onDragStart={(event) => {
                                        event.dataTransfer.effectAllowed = "move"
                                        setDraggedPageItemIndex(configuredPage.items.findIndex((entry) => entry.id === item.id))
                                      }}
                                      onDragEnter={(event) => {
                                        event.preventDefault()
                                        event.stopPropagation()
                                        const targetIndex = configuredPage.items.findIndex((entry) => entry.id === item.id)
                                        if (draggedPageItemIndex === null || draggedPageItemIndex === targetIndex) return
                                        const pages = (config.pages ?? []).map((page) => {
                                          if (page.route !== configuredPage.route) return page
                                          const nextItems = [...page.items]
                                          const [moved] = nextItems.splice(draggedPageItemIndex, 1)
                                          nextItems.splice(targetIndex, 0, { ...moved, partitionId: partition.id })
                                          return { ...page, items: nextItems }
                                        })
                                        setConfig({ ...config, pages })
                                        setDraggedPageItemIndex(targetIndex)
                                      }}
                                      onDragEnd={() => setDraggedPageItemIndex(null)}
                                      onDragOver={(event) => event.preventDefault()}
                                      onDrop={(event) => {
                                        event.preventDefault()
                                        event.stopPropagation()
                                        setDraggedPageItemIndex(null)
                                      }}
                                      onClick={() => {
                                        setSelectedLinkIndex(configuredPage.items.findIndex((entry) => entry.id === item.id))
                                        setPropertiesExpanded(true)
                                      }}
                                      className={`relative cursor-grab rounded-2xl border p-4 text-card-foreground transition-colors ${item.comingSoon || !item.href?.trim() ? "bg-card opacity-75" : item.highlighted ? "border-primary/40 bg-accent/30" : "bg-card"} ${draggedPageItemIndex === configuredPage.items.findIndex((entry) => entry.id === item.id) ? "scale-[0.97] border-dashed border-[#006B99] opacity-45" : item.highlighted && !item.comingSoon && item.href?.trim() ? "hover:border-[#006B99]" : "border-slate-200 hover:border-[#006B99]"}`}
                                    >
                                      <GripVertical className="absolute right-2 top-2 size-4 text-slate-300" />
                                      <div className="flex size-9 items-center justify-center rounded-lg bg-accent text-accent-foreground">
                                        <ItemIcon className="size-4" />
                                      </div>
                                      <div className="mt-3 flex flex-wrap items-center gap-1.5">
                                        <h3 className="text-sm font-bold">{item.title}</h3>
                                        {item.comingSoon || !item.href?.trim() ? (
                                          <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-500">Em breve</span>
                                        ) : item.badge ? (
                                          <span className="rounded-full bg-accent px-2 py-0.5 text-[10px] font-semibold text-accent-foreground">{item.badge}</span>
                                        ) : null}
                                      </div>
                                      {item.description && <p className="mt-1 line-clamp-2 text-xs text-slate-500">{item.description}</p>}
                                      {item.subLinks && item.subLinks.length > 0 ? (
                                        <div className="mt-2.5 space-y-1">
                                          {item.subLinks.map((sub) => (
                                            <div key={sub.id} className="flex items-center justify-between rounded-md border border-slate-200 px-2 py-1 text-[11px] font-medium text-slate-700">
                                              <span className="truncate">{sub.label}</span>
                                              {sub.comingSoon || !sub.href?.trim() ? (
                                                <span className="rounded-full bg-slate-100 px-1.5 py-0.5 text-[9px] text-slate-500">Em breve</span>
                                              ) : (
                                                <ExternalLink className="size-3 shrink-0 text-slate-400" />
                                              )}
                                            </div>
                                          ))}
                                        </div>
                                      ) : (
                                        item.href && !item.comingSoon && <p className="mt-3 truncate text-[10px] text-slate-400">{item.href}</p>
                                      )}
                                      </article>
                                    </motion.div>
                                  )
                                })}
                              </div>
                            </div>
                          )
                        })}
                      </div>
                    )
                  }
                  const section = config.sections.find((item) => item.href === selectedPage) ?? config.sections[selectedSection]
                  if (!section) return null
                  const SectionIcon = getIcon(section.icon)
                  const partitions = section.partitions?.length ? section.partitions : [{ id: "geral", title: "Geral", showTitle: false, layout: "cards" as const, gridColumns: 2 as const }]
                  return (
                    <div>
                      <div className="mb-5 rounded-2xl bg-primary p-5 text-primary-foreground">
                        <div className="flex items-center gap-3">
                          <div className="flex size-11 items-center justify-center rounded-xl bg-primary-foreground/15"><SectionIcon className="size-6" /></div>
                          <div>
                            <p className="text-[10px] font-bold uppercase tracking-wider text-primary-foreground/80">Área de atuação</p>
                            <h2 className="mt-1 text-xl font-bold">{section.title}</h2>
                          </div>
                        </div>
                      </div>
                      {partitions.map((partition) => {
                        const filterOptions = partition.filterOptions?.filter((opt) => opt.trim().length > 0) ?? []
                        const hasFilter = filterOptions.length > 0
                        const filterKey = `${section.href}:${partition.id}`
                        const activeFilter = hasFilter
                          ? (previewFilters[filterKey] && filterOptions.includes(previewFilters[filterKey])
                              ? previewFilters[filterKey]
                              : filterOptions[0])
                          : ""
                        const visibleItems = section.items
                          .filter((item) => (item.partitionId ?? "geral") === partition.id)
                          .filter((item) => !hasFilter || !item.filterValue || item.filterValue === activeFilter)
                        return (
                        <div
                          key={partition.id}
                          onDragOver={(event) => event.preventDefault()}
                          onDrop={() => {
                            if (!draggedItem || draggedItem.itemIndex === undefined) return
                            const sectionIndex = config.sections.findIndex((entry) => entry.id === section.id)
                            const sections = [...config.sections]
                            const items = [...sections[sectionIndex].items]
                            items[draggedItem.itemIndex] = { ...items[draggedItem.itemIndex], partitionId: partition.id }
                            sections[sectionIndex] = { ...sections[sectionIndex], items }
                            setConfig({ ...config, sections })
                            setDraggedItem(null)
                          }}
                          className="mb-5"
                        >
                          {partition.showTitle !== false && (
                            <div className="mb-2 flex items-center gap-2">
                              <span className="h-px flex-1 bg-slate-200" />
                              <span className="rounded-full bg-slate-100 px-2 py-1 text-[10px] font-bold uppercase text-slate-500">{partition.title}</span>
                              <span className="h-px flex-1 bg-slate-200" />
                            </div>
                          )}
                          {hasFilter && (
                            <div className="mb-3 flex justify-end">
                              <SegmentedControl
                                label={partition.filterLabel?.trim() || "Filtro"}
                                options={filterOptions}
                                value={activeFilter}
                                onChange={(val) => setPreviewFilters((prev) => ({ ...prev, [filterKey]: val }))}
                              />
                            </div>
                          )}
                          <div className="grid gap-3" style={{ gridTemplateColumns: `repeat(${getPartitionColumns(partition)}, minmax(0, 1fr))` }}>
                        {visibleItems.map((item) => {
                          const itemIndex = section.items.findIndex((entry) => entry.id === item.id)
                          const ItemIcon = getIcon(item.icon)
                          return (
                            <motion.div
                              layout
                              transition={LIQUID_SPRING}
                              key={item.id}
                            >
                              <article
                                draggable
                              onDragStart={(event) => {
                                event.dataTransfer.effectAllowed = "move"
                                const sectionIndex = config.sections.findIndex((entry) => entry.id === section.id)
                                setDraggedItem({ sectionIndex, itemIndex })
                              }}
                              onDragEnter={(event) => {
                                event.preventDefault()
                                event.stopPropagation()
                                if (!draggedItem || draggedItem.itemIndex === undefined || draggedItem.itemIndex === itemIndex) return
                                const sectionIndex = config.sections.findIndex((entry) => entry.id === section.id)
                                const sections = [...config.sections]
                                const items = [...sections[sectionIndex].items]
                                const [moved] = items.splice(draggedItem.itemIndex, 1)
                                items.splice(itemIndex, 0, { ...moved, partitionId: partition.id })
                                sections[sectionIndex] = { ...sections[sectionIndex], items }
                                setConfig({ ...config, sections })
                                setDraggedItem({ sectionIndex, itemIndex })
                              }}
                              onDragEnd={() => setDraggedItem(null)}
                              onDragOver={(event) => event.preventDefault()}
                              onDrop={(event) => {
                                event.preventDefault()
                                event.stopPropagation()
                                setDraggedItem(null)
                              }}
                              onClick={() => {
                                setSelectedSection(config.sections.findIndex((entry) => entry.id === section.id))
                                setSelectedLinkIndex(itemIndex)
                                setPropertiesExpanded(true)
                              }}
                              className={`relative cursor-grab rounded-2xl border p-4 text-card-foreground transition-colors ${item.comingSoon || !item.href?.trim() ? "bg-card opacity-75" : item.highlighted ? "border-primary/40 bg-accent/30" : "bg-card"} ${draggedItem?.itemIndex === itemIndex ? "scale-[0.97] border-dashed border-[#006B99] opacity-45" : item.highlighted && !item.comingSoon && item.href?.trim() ? "hover:border-[#006B99]" : "border-slate-200 hover:border-[#006B99]"}`}
                            >
                              <GripVertical className="absolute right-2 top-2 size-4 text-slate-300" />
                              <div className="flex size-9 items-center justify-center rounded-lg bg-accent text-accent-foreground">
                                <ItemIcon className="size-4" />
                              </div>
                              <div className="mt-3 flex flex-wrap items-center gap-1.5">
                                <h3 className="text-sm font-bold">{item.title}</h3>
                                {item.comingSoon || !item.href?.trim() ? (
                                  <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-500">Em breve</span>
                                ) : item.badge ? (
                                  <span className="rounded-full bg-accent px-2 py-0.5 text-[10px] font-semibold text-accent-foreground">{item.badge}</span>
                                ) : null}
                              </div>
                              <p className="mt-1 line-clamp-2 text-xs text-slate-500">{item.description}</p>
                              <div className="mt-3 rounded-lg bg-accent/60 px-3 py-2 text-xs font-bold text-accent-foreground">
                                {item.comingSoon || !item.href?.trim() ? "Em breve" : item.external ? "Abrir externamente" : "Abrir página"}
                              </div>
                              </article>
                            </motion.div>
                          )
                        })}
                      </div>
                    </div>
                      )
                      })}
                    </div>
                  )
                })()}
                </LayoutGroup>
              </div>
            </div>
          </section>

          <aside className="border-t border-slate-200 bg-white p-4 xl:border-l xl:border-t-0">
            {(config.sections[selectedSection] ?? config.sections[0]) && (
              <PropertiesPanel
                section={config.sections[selectedSection] ?? config.sections[0]}
                page={config.pages?.find((page) => page.route === selectedPage)}
                sectionIndex={config.sections[selectedSection] ? selectedSection : 0}
                icons={ICON_OPTIONS}
                updateSection={updateSection}
                setConfig={setConfig}
                config={config}
                selectedPage={selectedPage}
                setSelectedPage={setSelectedPage}
                hasSelectedBlock={selectedPage !== "/" || homeBlockSelected}
                onClearSelectedBlock={() => setHomeBlockSelected(false)}
                selectedLinkIndex={selectedLinkIndex}
                setSelectedLinkIndex={setSelectedLinkIndex}
                setEditingPageRoute={setEditingPageRoute}
                expanded={propertiesExpanded}
                setExpanded={setPropertiesExpanded}
                openSectionModal={() => setActiveModal("section")}
                openItemModal={(index) => {
                  setSelectedLinkIndex(index)
                  setEditingPageRoute(selectedPage)
                  setPropertiesExpanded(true)
                  setActiveModal("item")
                }}
                createItem={createItem}
                onDuplicateItem={duplicateItem}
                onDeletePage={(route) => requestDeletePage(route, config.pages?.find((p) => p.route === route)?.title ?? config.sections[selectedSection]?.title)}
                onDeleteItem={requestDeleteItem}
                onAddPartition={() => {
                  const partition = addEditorPartition(setConfig, config, selectedPage, selectedSection)
                  if (partition) setSelectedPartitionId(partition.id)
                }}
                onRemovePartition={(partition) => {
                  setPendingDelete({
                    title: `Excluir partição "${partition.title}"?`,
                    description: "Todos os blocos e links vinculados a esta partição também serão removidos.",
                    onConfirm: () => {
                      removeEditorPartition(setConfig, config, selectedPage, selectedSection, partition.id)
                      if (selectedPartitionId === partition.id) setSelectedPartitionId("geral")
                    },
                  })
                }}
              />
            )}
          </aside>
        </div>
      )}

      {tab === "pages" && (
        <RouteMap
          config={config}
          setConfig={setConfig}
          onDeletePage={requestDeletePage}
          onEditInPlace={({ route, parentPageRoute, pageItemIndex }) => {
            if (parentPageRoute && pageItemIndex !== undefined) {
              setSelectedPage(parentPageRoute)
              setEditingPageRoute(parentPageRoute)
              setSelectedLinkIndex(pageItemIndex)
              setActiveModal("item")
              return
            }
            if (route === "/") {
              setSelectedPage("/")
              setSelectedSection(0)
              setSelectedLinkIndex(0)
              setActiveModal("appearance")
              return
            }
            for (let sectionIndex = 0; sectionIndex < config.sections.length; sectionIndex += 1) {
              const section = config.sections[sectionIndex]
              if (section.href === route) {
                setSelectedSection(sectionIndex)
                setSelectedPage(route)
                setSelectedLinkIndex(0)
                setActiveModal("section")
                return
              }
              const itemIndex = section.items.findIndex((item) =>
                item.href === route ||
                item.pageSlug === route ||
                (item.targetType === "page" && item.pageSlug && route === item.pageSlug),
              )
              if (itemIndex >= 0) {
                setSelectedSection(sectionIndex)
                setSelectedPage(section.href)
                setEditingPageRoute(section.href)
                setSelectedLinkIndex(itemIndex)
                setActiveModal("item")
                return
              }
            }
          }}
          onSelectPage={(route) => {
            setSelectedPage(route)
            if (route === "/") {
              setSelectedSection(0)
              setSelectedLinkIndex(0)
              setTab("editor")
              setActiveModal(null)
              return
            } else {
              for (let sectionIndex = 0; sectionIndex < config.sections.length; sectionIndex += 1) {
                const section = config.sections[sectionIndex]
                if (section.href === route) {
                  setSelectedSection(sectionIndex)
                  setSelectedLinkIndex(0)
                  setTab("editor")
                  setActiveModal("section")
                  return
                }
                const itemIndex = section.items.findIndex((item) =>
                  item.href === route ||
                  item.pageSlug === route ||
                  (item.targetType === "page" && item.pageSlug && route === item.pageSlug),
                )
                if (itemIndex >= 0) {
                  setSelectedSection(sectionIndex)
                  setSelectedLinkIndex(itemIndex)
                  setTab("editor")
                  setActiveModal("item")
                  return
                }
              }
            }
            setTab("editor")
          }}
        />
      )}

      {tab === "analytics" && <AnalyticsPanel />}

      {tab === "audit" && (
        <section className="mx-auto max-w-5xl p-4 lg:p-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="text-xl font-bold">Histórico de configurações</h2>
              <p className="mt-1 text-sm text-slate-500">Registro detalhado de cada campo alterado antes e depois de salvar.</p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  const blob = new Blob([JSON.stringify(config, null, 2)], { type: "application/json;charset=utf-8" })
                  const url = URL.createObjectURL(blob)
                  const a = document.createElement("a")
                  a.href = url
                  a.download = `smas-config-${new Date().toISOString().slice(0, 10)}.json`
                  a.click()
                  URL.revokeObjectURL(url)
                  setMessage("Backup JSON exportado.")
                }}
                className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-bold text-slate-700 hover:border-[#006B99] hover:text-[#006B99]"
              >
                <Download className="size-3.5" />
                Exportar .json
              </button>
              <button
                type="button"
                onClick={() => {
                  const escaped = JSON.stringify(config).replace(/'/g, "''")
                  const sql = `-- Backup SMAS-Rio (${new Date().toISOString()})\n\nCREATE TABLE IF NOT EXISTS site_config (\n  key TEXT PRIMARY KEY,\n  value TEXT NOT NULL,\n  updated_by TEXT NOT NULL,\n  updated_at INTEGER NOT NULL\n);\n\nINSERT INTO site_config (key, value, updated_by, updated_at)\nVALUES ('site', '${escaped}', 'gdados.smas@prefeitura.rio', ${Math.floor(Date.now() / 1000)})\nON CONFLICT(key) DO UPDATE SET\n  value = excluded.value,\n  updated_by = excluded.updated_by,\n  updated_at = excluded.updated_at;\n`
                  const blob = new Blob([sql], { type: "application/sql;charset=utf-8" })
                  const url = URL.createObjectURL(blob)
                  const a = document.createElement("a")
                  a.href = url
                  a.download = `smas-boot-${new Date().toISOString().slice(0, 10)}.sql`
                  a.click()
                  URL.revokeObjectURL(url)
                  setMessage("Backup SQL exportado.")
                }}
                className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-bold text-slate-700 hover:border-[#006B99] hover:text-[#006B99]"
              >
                <Download className="size-3.5" />
                Exportar .sql
              </button>
              <label className="inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-bold text-slate-700 hover:border-[#006B99] hover:text-[#006B99]">
                <Upload className="size-3.5" />
                Importar .json
                <input
                  type="file"
                  accept="application/json,.json"
                  className="hidden"
                  onChange={async (event) => {
                    const file = event.target.files?.[0]
                    event.target.value = ""
                    if (!file) return
                    try {
                      const parsed = JSON.parse(await file.text()) as SiteConfig
                      if (!Array.isArray(parsed.sections)) {
                        setMessage("Arquivo JSON inválido: campo 'sections' ausente.")
                        return
                      }
                      setPendingDelete({
                        title: "Importar configuração do arquivo?",
                        description: `Isso substituirá a configuração atual em edição pelo arquivo "${file.name}". Clique em Salvar depois para publicar no banco.`,
                        onConfirm: () => {
                          setConfig(parsed)
                          setMessage(`Configuração importada de "${file.name}". Clique em Salvar para gravar no banco.`)
                        },
                      })
                    } catch {
                      setMessage("Não foi possível ler o arquivo JSON.")
                    }
                  }}
                />
              </label>
            </div>
          </div>
          <AuditDiffList
            rows={audit}
            onRestore={(row) => {
              const dateLabel = new Date(row.created_at * 1000).toLocaleString("pt-BR")
              const hasBefore = Boolean(row.before_json)
              setPendingDelete({
                title: hasBefore
                  ? `Restaurar estado anterior a ${dateLabel}?`
                  : `Restaurar versão inicial de ${dateLabel}?`,
                description: hasBefore
                  ? `O sistema voltará exatamente para o estado original que existia antes da alteração salva por ${row.actor_email}, e este registro será marcado com a data da restauração.`
                  : `O sistema voltará para a versão inicial salva por ${row.actor_email} nessa data e este registro será marcado com a data da restauração.`,
                onConfirm: async () => {
                  try {
                    setSaving(true)
                    const res = await fetch("/api/config/restore", {
                      method: "POST",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify({ auditId: row.id, target: hasBefore ? "before" : "after" }),
                    })
                    if (!res.ok) {
                      setMessage("Erro ao restaurar versão.")
                      return
                    }
                    const payload = (await res.json()) as { config: SiteConfig }
                    setConfig(payload.config)
                    setBaseline(payload.config)
                    syncConfig(payload.config)
                    const auditRes = await fetch("/api/config/audit")
                    if (auditRes.ok) setAudit(await auditRes.json())
                    setMessage(`Versão de ${dateLabel} restaurada e publicada no banco.`)
                  } finally {
                    setSaving(false)
                  }
                },
              })
            }}
          />
        </section>
      )}

      {activeModal && (
        <EditorModal
          kind={activeModal}
          config={config}
          setConfig={setConfig}
          sectionIndex={selectedSection}
          itemIndex={selectedLinkIndex}
          pageRoute={editingPageRoute ?? selectedPage}
          onClose={() => setActiveModal(null)}
        />
      )}

      <TrainingManualModal open={manualOpen} onClose={() => setManualOpen(false)} />

      {issuesModal && (
        <div
          className="fixed inset-0 z-[115] flex items-center justify-center bg-slate-950/45 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label="Validador de integridade"
        >
          <button type="button" className="absolute inset-0 cursor-default" aria-label="Fechar alertas" onClick={() => setIssuesModal(null)} />
          <div className="relative z-10 flex max-h-[80vh] w-full max-w-xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
            <header className="flex shrink-0 items-center justify-between border-b border-slate-200 px-5 py-4">
              <div className="flex items-center gap-2.5">
                <span className="flex size-9 items-center justify-center rounded-xl bg-amber-50 text-amber-600 dark:bg-amber-950/50 dark:text-amber-300">
                  <AlertTriangle className="size-5" />
                </span>
                <div>
                  <h2 className="text-base font-bold text-slate-950">
                    {configIssues.length} alerta{configIssues.length > 1 ? "s" : ""} encontrado{configIssues.length > 1 ? "s" : ""}
                  </h2>
                  <p className="text-xs text-slate-500">Itens sem link ou rotas não configuradas antes de publicar.</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIssuesModal(null)}
                aria-label="Fechar"
                className="flex size-9 items-center justify-center rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-50"
              >
                <X className="size-4" />
              </button>
            </header>

            <div className="flex-1 space-y-2 overflow-y-auto p-4">
              {configIssues.map((issue) => (
                <div
                  key={issue.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-xs"
                >
                  <div className="min-w-0">
                    <p className="font-bold text-slate-800">{issue.scope}</p>
                    <p className="mt-0.5 text-slate-600">{issue.message}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedPage(issue.route)
                      setEditingPageRoute(issue.route)
                      setTab("editor")
                      setIssuesModal(null)
                    }}
                    className="shrink-0 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] font-bold text-[#006B99] hover:bg-sky-50"
                  >
                    Ir para tela
                  </button>
                </div>
              ))}
            </div>

            <footer className="flex shrink-0 justify-end gap-2 border-t border-slate-200 px-5 py-3.5">
              <button
                type="button"
                onClick={() => setIssuesModal(null)}
                className="min-h-9 rounded-lg border border-slate-200 px-4 text-xs font-bold text-slate-700 hover:bg-slate-50"
              >
                Revisar alertas
              </button>
              {issuesModal === "confirm-save" && (
                <button
                  type="button"
                  onClick={() => {
                    setIssuesModal(null)
                    save()
                  }}
                  className="min-h-9 rounded-lg bg-[#13335F] px-4 text-xs font-bold text-white hover:opacity-90"
                >
                  Salvar mesmo assim
                </button>
              )}
            </footer>
          </div>
        </div>
      )}

      <AnimatePresence>
        {pendingDelete && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="confirm-delete-title"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            className="fixed inset-0 z-[110] flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 8 }}
              transition={LIQUID_SPRING}
              className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl"
            >
              <div className="flex items-start gap-3">
                <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-red-50 text-red-600">
                  <Trash2 className="size-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <h2 id="confirm-delete-title" className="text-base font-bold text-slate-900">
                    {pendingDelete.title}
                  </h2>
                  <p className="mt-1.5 text-sm text-slate-600">
                    {pendingDelete.description}
                  </p>
                </div>
              </div>
              <div className="mt-6 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setPendingDelete(null)}
                  className="min-h-10 rounded-lg border border-slate-200 px-4 text-sm font-bold text-slate-700 hover:bg-slate-50"
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  onClick={() => {
                    pendingDelete.onConfirm()
                    setPendingDelete(null)
                  }}
                  className="min-h-10 rounded-lg bg-red-600 px-4 text-sm font-bold text-white hover:bg-red-700"
                >
                  Excluir
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  )
}

function getEditorPartitions(
  config: SiteConfig,
  selectedPage: string,
  selectedSectionIndex: number,
): Partition[] {
  if (selectedPage === "/") return config.partitions?.length ? config.partitions : [{ id: "geral", title: "Geral", showTitle: false, layout: "cards", gridColumns: 2 }]
  const page = config.pages?.find((item) => item.route === selectedPage)
  if (page) {
    return page.partitions?.length ? page.partitions : [{ id: "geral", title: "Geral", showTitle: false, layout: "cards", gridColumns: 2 }]
  }
  const section = config.sections[selectedSectionIndex]
  return section?.partitions?.length ? section.partitions : [{ id: "geral", title: "Geral", showTitle: false, layout: "cards", gridColumns: 2 }]
}

function addEditorPartition(
  setConfig: (value: SiteConfig) => void,
  config: SiteConfig,
  selectedPage: string,
  selectedSectionIndex: number,
) {
  const partition: Partition = {
    id: `particao-${Date.now()}`,
    title: `Partição ${getEditorPartitions(config, selectedPage, selectedSectionIndex).length + 1}`,
    showTitle: true,
    layout: "cards",
    gridColumns: 2,
  }
  if (selectedPage === "/") {
    setConfig({ ...config, partitions: [...(config.partitions ?? []), partition] })
    return partition
  }
  const sections = [...config.sections]
  const section = sections[selectedSectionIndex]
  if (!section) return
  sections[selectedSectionIndex] = {
    ...section,
    partitions: [...(section.partitions ?? [{ id: "geral", title: "Geral", showTitle: false, layout: "cards" as const, gridColumns: 2 as const }]), partition],
  }
  setConfig({ ...config, sections })
  return partition
}

function updateEditorPartition(
  setConfig: (value: SiteConfig) => void,
  config: SiteConfig,
  selectedPage: string,
  selectedSectionIndex: number,
  partitionId: string,
  patch: Partial<Partition>,
) {
  if (selectedPage === "/") {
    setConfig({
      ...config,
      partitions: (config.partitions ?? []).map((partition) =>
        partition.id === partitionId ? { ...partition, ...patch } : partition,
      ),
    })
    return
  }

  const sections = [...config.sections]
  const section = sections[selectedSectionIndex]
  if (section) {
    sections[selectedSectionIndex] = {
      ...section,
      partitions: (section.partitions ?? []).map((partition) =>
        partition.id === partitionId ? { ...partition, ...patch } : partition,
      ),
    }
  }
  const pages = (config.pages ?? []).map((page) =>
    page.route === selectedPage
      ? {
          ...page,
          partitions: (page.partitions ?? []).map((partition) =>
            partition.id === partitionId ? { ...partition, ...patch } : partition,
          ),
        }
      : page,
  )
  setConfig({ ...config, sections, pages })
}

function removeEditorPartition(
  setConfig: (value: SiteConfig) => void,
  config: SiteConfig,
  selectedPage: string,
  selectedSectionIndex: number,
  partitionId: string,
) {
  if (selectedPage === "/") {
    const removedRoutes = new Set(
      config.sections
        .filter((section) => (section.partitionId ?? "geral") === partitionId)
        .flatMap((section) => [section.href, ...section.items.map((item) => item.href)]),
    )
    setConfig({
      ...config,
      partitions: (config.partitions ?? []).filter((partition) => partition.id !== partitionId),
      sections: config.sections.filter((section) => (section.partitionId ?? "geral") !== partitionId),
      pages: (config.pages ?? []).filter((page) => !removedRoutes.has(page.route)),
    })
    return
  }
  const sections = [...config.sections]
  const section = sections[selectedSectionIndex]
  const isSectionPage = section?.href === selectedPage
  if (section && isSectionPage) {
    const removedItemRoutes = new Set(
      section.items
        .filter((item) => (item.partitionId ?? "geral") === partitionId)
        .map((item) => item.href),
    )
    sections[selectedSectionIndex] = {
      ...section,
      partitions: (section.partitions ?? []).filter((partition) => partition.id !== partitionId),
      items: section.items.filter((item) => (item.partitionId ?? "geral") !== partitionId),
    }
    const pages = (config.pages ?? []).filter((page) => !removedItemRoutes.has(page.route))
    setConfig({ ...config, sections, pages })
    return
  }
  const pages = (config.pages ?? []).map((page) =>
    page.route === selectedPage
      ? {
          ...page,
          partitions: (page.partitions ?? []).filter((partition) => partition.id !== partitionId),
          items: page.items.filter((item) => (item.partitionId ?? "geral") !== partitionId),
        }
      : page,
  )
  setConfig({ ...config, sections, pages })
}

function PropertiesPanel({
  section,
  page,
  sectionIndex,
  icons,
  updateSection,
  setConfig,
  config,
  selectedPage,
  setSelectedPage,
  hasSelectedBlock,
  onClearSelectedBlock,
  selectedLinkIndex,
  setSelectedLinkIndex,
  setEditingPageRoute,
  expanded,
  setExpanded,
  openSectionModal,
  openItemModal,
  createItem,
  onDuplicateItem,
  onDeletePage,
  onDeleteItem,
  onAddPartition,
  onRemovePartition,
}: {
  section: ConfigSection
  page?: ConfigPage
  sectionIndex: number
  icons: readonly string[]
  updateSection: (index: number, patch: Partial<ConfigSection>) => void
  setConfig: (value: SiteConfig) => void
  config: SiteConfig
  selectedPage: string
  setSelectedPage: (route: string) => void
  hasSelectedBlock: boolean
  onClearSelectedBlock?: () => void
  selectedLinkIndex: number
  setSelectedLinkIndex: (index: number) => void
  setEditingPageRoute: (route: string) => void
  expanded: boolean
  setExpanded: (value: boolean) => void
  openSectionModal: () => void
  openItemModal: (index: number) => void
  createItem: () => void
  onDuplicateItem: (index: number) => void
  onDeletePage: (route: string) => void
  onDeleteItem: (itemIndex: number) => void
  onAddPartition: () => void
  onRemovePartition: (partition: Partition) => void
}) {
  const displayedItems = page?.items ?? section.items
  const parentSection =
    config.sections.find(
      (s) =>
        s.href === selectedPage ||
        s.items.some((item) => item.href === selectedPage || item.pageSlug === selectedPage),
    ) ?? section

  return (
    <div className={expanded ? "block" : "hidden"}>
      {selectedPage !== "/" && (
        <nav
          aria-label="Navegação do editor"
          className="mb-3 flex items-center justify-between gap-2 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-2 text-xs"
        >
          <ol className="flex min-w-0 flex-wrap items-center gap-1">
            <li>
              <button
                type="button"
                onClick={() => setSelectedPage("/")}
                className="rounded px-1.5 py-0.5 font-semibold text-[#006B99] transition-colors hover:bg-white"
              >
                Início
              </button>
            </li>
            <li aria-hidden="true" className="text-slate-400">
              <ChevronRight className="size-3.5" />
            </li>
            <li className="min-w-0">
              <button
                type="button"
                onClick={() => setSelectedPage(parentSection.href)}
                className={`max-w-[110px] truncate rounded px-1.5 py-0.5 font-semibold transition-colors ${!page ? "text-slate-900" : "text-[#006B99] hover:bg-white"}`}
                title={parentSection.title}
              >
                {parentSection.shortTitle || parentSection.title}
              </button>
            </li>
            {page && (
              <>
                <li aria-hidden="true" className="text-slate-400">
                  <ChevronRight className="size-3.5" />
                </li>
                <li className="min-w-0">
                  <span className="block max-w-[120px] truncate px-1 font-semibold text-slate-900" title={page.title}>
                    {page.title}
                  </span>
                </li>
              </>
            )}
          </ol>
          <button
            type="button"
            onClick={() => setSelectedPage(page ? parentSection.href : "/")}
            className="inline-flex shrink-0 items-center gap-1 rounded px-1.5 py-0.5 font-semibold text-slate-600 hover:bg-white hover:text-slate-900"
            title="Voltar um nível"
          >
            <ArrowLeft className="size-3" />
            <span>Voltar</span>
          </button>
        </nav>
      )}

      {/* 1. Configurações da página atual */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
            {selectedPage === "/" ? "Página Inicial" : "Configuração da página"}
          </p>
          {selectedPage !== "/" && (
            <div className="flex items-center gap-1.5">
              <button type="button" onClick={openSectionModal} className="inline-flex min-h-8 shrink-0 items-center gap-1.5 rounded-lg border border-slate-200 px-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50">
                <Edit3 className="size-3.5" />
                Detalhes
              </button>
              <button
                type="button"
                onClick={() => onDeletePage(selectedPage)}
                title="Excluir esta página"
                aria-label="Excluir esta página"
                className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg border border-slate-200 text-slate-400 hover:border-red-200 hover:bg-red-50 hover:text-red-600"
              >
                <Trash2 className="size-3.5" />
              </button>
            </div>
          )}
        </div>

        {selectedPage !== "/" && (
          <div>
            <h2 className="truncate text-base font-bold text-slate-900">{page?.title ?? section.title}</h2>
            <p className="mt-0.5 truncate text-xs text-slate-500">{page?.route ?? section.href}</p>
            {(page?.description ?? section.description) && (
              <p className="mt-2 line-clamp-3 rounded-lg bg-slate-50 px-3 py-2 text-xs leading-5 text-slate-600">
                {page?.description ?? section.description}
              </p>
            )}
          </div>
        )}

      {selectedPage === "/" && (
        <details className="group rounded-xl border border-slate-200">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-2 px-3 py-3 [&::-webkit-details-marker]:hidden">
            <span>
              <span className="text-sm font-bold text-slate-800">Banner e aviso do Início</span>
              <span className="mt-0.5 block text-xs text-slate-500">Edite textos principais e aviso global.</span>
            </span>
            <ChevronDown className="size-4 shrink-0 text-slate-400 transition-transform duration-200 group-open:rotate-180" aria-hidden="true" />
          </summary>
          <div className="space-y-2.5 border-t border-slate-100 p-3">
            <label className="block text-xs font-bold text-slate-600">
              Subtítulo superior
              <input
                value={config.homeBanner?.eyebrow ?? ""}
                placeholder="Secretaria Municipal de Assistência Social"
                onChange={(e) =>
                  setConfig({
                    ...config,
                    homeBanner: { ...config.homeBanner, eyebrow: e.target.value },
                  })
                }
                className="mt-1 h-9 w-full rounded-lg border border-slate-200 px-3 text-xs font-normal"
              />
            </label>
            <label className="block text-xs font-bold text-slate-600">
              Título do banner
              <input
                value={config.homeBanner?.title ?? ""}
                placeholder="Bem-vindo(a) ao Sistema Integrado SMAS-Rio"
                onChange={(e) =>
                  setConfig({
                    ...config,
                    homeBanner: { ...config.homeBanner, title: e.target.value },
                  })
                }
                className="mt-1 h-9 w-full rounded-lg border border-slate-200 px-3 text-xs font-normal"
              />
            </label>
            <label className="block text-xs font-bold text-slate-600">
              Descrição do banner
              <textarea
                value={config.homeBanner?.description ?? ""}
                placeholder="Acesso centralizado a painéis de monitoramento, formulários, bases de dados e documentação técnica."
                onChange={(e) =>
                  setConfig({
                    ...config,
                    homeBanner: { ...config.homeBanner, description: e.target.value },
                  })
                }
                className="mt-1 min-h-16 w-full resize-y rounded-lg border border-slate-200 px-3 py-2 text-xs font-normal"
              />
            </label>
            <label className="block text-xs font-bold text-slate-600">
              Aviso global no topo (opcional)
              <textarea
                value={config.homeBanner?.notice ?? ""}
                placeholder="Ex: Manutenção programada no SIURB sexta-feira às 18h."
                onChange={(e) =>
                  setConfig({
                    ...config,
                    homeBanner: { ...config.homeBanner, notice: e.target.value },
                  })
                }
                className="mt-1 min-h-14 w-full resize-y rounded-lg border border-slate-200 px-3 py-2 text-xs font-normal"
              />
            </label>
            {config.homeBanner?.notice?.trim() && (
              <label className="block text-xs font-bold text-slate-600">
                Estilo do aviso
                <select
                  value={config.homeBanner?.noticeTone ?? "info"}
                  onChange={(e) =>
                    setConfig({
                      ...config,
                      homeBanner: { ...config.homeBanner, noticeTone: e.target.value as "info" | "warning" },
                    })
                  }
                  className="mt-1 h-9 w-full rounded-lg border border-slate-200 px-3 text-xs font-normal"
                >
                  <option value="info">Informativo (Azul)</option>
                  <option value="warning">Alerta (Amarelo)</option>
                </select>
              </label>
            )}
          </div>
        </details>
      )}

      <details className="group rounded-xl border border-slate-200">
        <summary className="flex cursor-pointer list-none items-center justify-between gap-2 px-3 py-3 [&::-webkit-details-marker]:hidden">
          <span>
            <span className="text-sm font-bold text-slate-800">Partições desta página</span>
            <span className="mt-0.5 block text-xs text-slate-500">Nomeie os andares e edite seus títulos.</span>
          </span>
          <ChevronDown className="size-4 shrink-0 text-slate-400 transition-transform duration-200 group-open:rotate-180" aria-hidden="true" />
        </summary>
        <div className="space-y-2 border-t border-slate-100 p-3">
          {getEditorPartitions(config, selectedPage, sectionIndex).map((partition) => (
            <div key={partition.id} className="space-y-1.5 rounded-lg border border-slate-100 p-2">
              <div className="flex items-center gap-2">
                <label className="flex min-w-0 flex-1 items-center gap-2 text-xs font-bold text-slate-600">
                  <span className="w-12 shrink-0 text-slate-400">Nome</span>
                  <input
                    value={partition.title}
                    onChange={(event) =>
                      updateEditorPartition(setConfig, config, selectedPage, sectionIndex, partition.id, {
                        title: event.target.value,
                      })
                    }
                    className="h-9 min-w-0 flex-1 rounded-lg border border-slate-200 px-3 text-sm font-normal"
                  />
                </label>
                {partition.id !== "geral" && (
                  <button
                    type="button"
                    aria-label={`Remover partição ${partition.title}`}
                    title={`Excluir partição ${partition.title}`}
                    onClick={() => onRemovePartition(partition)}
                    className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 text-slate-400 hover:border-red-200 hover:bg-red-50 hover:text-red-600"
                  >
                    <Trash2 className="size-3.5" />
                  </button>
                )}
              </div>
              <label className="flex cursor-pointer items-center gap-2 pl-14 text-xs text-slate-600">
                <input
                  type="checkbox"
                  checked={partition.showTitle !== false}
                  onChange={(event) =>
                    updateEditorPartition(setConfig, config, selectedPage, sectionIndex, partition.id, {
                      showTitle: event.target.checked,
                    })
                  }
                  className="size-4 rounded border-slate-300 text-[#006B99]"
                />
                <span>Exibir título e separador</span>
              </label>
              <label className="flex cursor-pointer items-center gap-2 pl-14 text-xs text-slate-600">
                <input
                  type="checkbox"
                  checked={Boolean(partition.filterOptions && partition.filterOptions.length > 0)}
                  onChange={(event) => {
                    if (event.target.checked) {
                      updateEditorPartition(setConfig, config, selectedPage, sectionIndex, partition.id, {
                        filterLabel: partition.filterLabel || "Ano dos painéis",
                        filterOptions: partition.filterOptions?.length ? partition.filterOptions : ["2025", "2024"],
                      })
                    } else {
                      updateEditorPartition(setConfig, config, selectedPage, sectionIndex, partition.id, {
                        filterOptions: [],
                      })
                    }
                  }}
                  className="size-4 rounded border-slate-300 text-[#006B99]"
                />
                <span>Seletor de abas</span>
              </label>
              {partition.filterOptions && partition.filterOptions.length > 0 && (
                <div className="space-y-2 pl-14 pt-1">
                  <label className="block text-[11px] font-semibold text-slate-500">
                    Rótulo do seletor
                    <input
                      value={partition.filterLabel ?? ""}
                      placeholder="Ex: Ano dos painéis"
                      onChange={(event) =>
                        updateEditorPartition(setConfig, config, selectedPage, sectionIndex, partition.id, {
                          filterLabel: event.target.value,
                        })
                      }
                      className="mt-1 h-8 w-full rounded-lg border border-slate-200 px-2.5 text-xs font-normal text-slate-700"
                    />
                  </label>
                  <div className="space-y-1.5">
                    <span className="block text-[11px] font-semibold text-slate-500">Opções do seletor</span>
                    {partition.filterOptions.map((opt, optIdx) => (
                      <div key={optIdx} className="flex items-center gap-1.5">
                        <input
                          value={opt}
                          placeholder={`Opção ${optIdx + 1}`}
                          onChange={(event) => {
                            const nextOpts = [...(partition.filterOptions ?? [])]
                            nextOpts[optIdx] = event.target.value
                            updateEditorPartition(setConfig, config, selectedPage, sectionIndex, partition.id, {
                              filterOptions: nextOpts,
                            })
                          }}
                          className="h-8 min-w-0 flex-1 rounded-lg border border-slate-200 px-2.5 text-xs font-normal text-slate-700"
                        />
                        {partition.filterOptions && partition.filterOptions.length > 1 && (
                          <button
                            type="button"
                            aria-label={`Remover opção ${opt || optIdx + 1}`}
                            title={`Remover opção ${opt || optIdx + 1}`}
                            onClick={() => {
                              const nextOpts = (partition.filterOptions ?? []).filter((_, idx) => idx !== optIdx)
                              updateEditorPartition(setConfig, config, selectedPage, sectionIndex, partition.id, {
                                filterOptions: nextOpts,
                              })
                            }}
                            className="flex size-8 shrink-0 items-center justify-center rounded-lg border border-slate-200 text-slate-400 hover:border-red-200 hover:bg-red-50 hover:text-red-600"
                          >
                            <Trash2 className="size-3.5" />
                          </button>
                        )}
                      </div>
                    ))}
                    <button
                      type="button"
                      onClick={() => {
                        const currentOpts = partition.filterOptions ?? []
                        updateEditorPartition(setConfig, config, selectedPage, sectionIndex, partition.id, {
                          filterOptions: [...currentOpts, `Opção ${currentOpts.length + 1}`],
                        })
                      }}
                      className="flex min-h-8 w-full items-center justify-center gap-1.5 rounded-lg border border-dashed border-slate-300 text-[11px] font-bold text-slate-600 hover:border-[#006B99] hover:bg-sky-50 hover:text-[#006B99]"
                    >
                      <Plus className="size-3" />
                      <span>Adicionar opção</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          ))}
          <button
            type="button"
            onClick={onAddPartition}
            className="flex min-h-9 w-full items-center justify-center gap-1.5 rounded-lg border border-dashed border-slate-300 text-xs font-bold text-slate-600 hover:border-[#006B99] hover:bg-sky-50 hover:text-[#006B99]"
          >
            <Plus className="size-3.5" />
            <span>Adicionar partição</span>
          </button>
        </div>
      </details>
      </div>

      {/* 2. Bloco selecionado e seus itens */}
      <div className="mt-5 border-t border-slate-200 pt-4">
        {!hasSelectedBlock ? (
          <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50/70 p-4 text-center dark:border-slate-700 dark:bg-slate-900/50">
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Bloco selecionado</p>
            <p className="mt-1.5 text-sm font-bold text-slate-700 dark:text-slate-200">Nenhum bloco selecionado</p>
            <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
              Clique em qualquer bloco na visualização ao lado para editar seus detalhes, botões e links.
            </p>
          </div>
        ) : (
        <>
        {selectedPage === "/" && (
          <div className="mb-3">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Bloco selecionado</p>
                <h2 className="mt-1 truncate text-base font-bold text-slate-900">{section.title}</h2>
                <p className="mt-0.5 truncate text-xs text-slate-500">{section.href}</p>
              </div>
              <div className="flex shrink-0 items-center gap-1.5">
                <button type="button" onClick={openSectionModal} className="inline-flex min-h-9 shrink-0 items-center gap-2 rounded-lg border border-slate-200 px-3 text-xs font-bold text-slate-700 hover:bg-slate-50">
                  <Edit3 className="size-3.5" />
                  Detalhes
                </button>
                <button
                  type="button"
                  onClick={() => onDeletePage(section.href)}
                  title="Excluir este bloco"
                  aria-label="Excluir este bloco"
                  className="inline-flex size-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 text-slate-400 hover:border-red-200 hover:bg-red-50 hover:text-red-600"
                >
                  <Trash2 className="size-3.5" />
                </button>
                {onClearSelectedBlock && (
                  <button
                    type="button"
                    onClick={onClearSelectedBlock}
                    title="Desselecionar bloco"
                    aria-label="Desselecionar bloco"
                    className="inline-flex size-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                  >
                    <X className="size-3.5" />
                  </button>
                )}
              </div>
            </div>
            {section.description && (
              <p className="mt-2.5 line-clamp-3 rounded-lg bg-slate-50 px-3 py-2 text-xs leading-5 text-slate-600">
                {section.description}
              </p>
            )}
          </div>
        )}

      <details open className="group rounded-xl border border-slate-200">
        <summary className="flex cursor-pointer list-none items-center justify-between gap-2 px-3 py-3 [&::-webkit-details-marker]:hidden">
          <span>
            <span className="text-sm font-bold text-slate-800">Botões e links</span>
            <span className="mt-0.5 block text-xs text-slate-500">{displayedItems.length} itens nesta página</span>
          </span>
          <ChevronDown className="size-4 shrink-0 text-slate-400 transition-transform duration-200 group-open:rotate-180" aria-hidden="true" />
        </summary>
        <div className="space-y-1 border-t border-slate-100 p-2">
          <button
            type="button"
            onClick={createItem}
            className="mb-2 flex min-h-10 w-full items-center justify-center gap-2 rounded-lg border border-dashed border-slate-300 text-xs font-bold text-slate-600 hover:border-[#006B99] hover:bg-sky-50 hover:text-[#006B99]"
          >
            <Plus className="size-4" />
            Criar novo
          </button>
          {displayedItems.map((item, itemIndex) => {
            const ItemIcon = getIcon(item.icon)
            const targetType = item.targetType ?? (item.external ? "link" : "page")
            return (
              <div
                key={item.id}
                className={`flex items-center gap-1 rounded-lg ${selectedLinkIndex === itemIndex ? "bg-sky-50 ring-1 ring-sky-100" : "hover:bg-slate-50"}`}
              >
                <button
                  type="button"
                  onClick={() => {
                    if (targetType !== "page") return
                    const target = item.href || item.pageSlug
                    if (!target) return
                    setSelectedPage(target)
                    setEditingPageRoute(target)
                    setSelectedLinkIndex(itemIndex)
                    setExpanded(true)
                  }}
                  className="flex min-h-11 min-w-0 flex-1 items-center gap-2 rounded-lg px-2 text-left"
                  disabled={targetType !== "page"}
                >
                  <span className="flex size-8 shrink-0 items-center justify-center rounded-md border border-slate-200 bg-white text-slate-600">
                    <ItemIcon className="size-4" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center gap-1.5">
                      <span className="block truncate text-xs font-bold text-slate-800">{item.title}</span>
                      {item.filterValue && (
                        <span className="shrink-0 rounded bg-sky-100 px-1.5 py-0.5 text-[10px] font-semibold text-[#006B99]">
                          {item.filterValue}
                        </span>
                      )}
                      {(item.comingSoon || !item.href?.trim()) ? (
                        <span className="shrink-0 rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold text-slate-500">
                          Em breve
                        </span>
                      ) : item.highlighted && (
                        <span className="shrink-0 rounded bg-sky-100 px-1.5 py-0.5 text-[10px] font-semibold text-[#006B99]">
                          {item.badge || "Destaque"}
                        </span>
                      )}
                    </span>
                    <span className="block truncate text-[10px] text-slate-500">{targetType === "page" ? "Página" : "Link externo"}</span>
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => onDuplicateItem(itemIndex)}
                  aria-label={`Duplicar ${item.title}`}
                  title={`Duplicar ${item.title}`}
                  className="flex size-8 shrink-0 items-center justify-center rounded-lg text-slate-400 hover:bg-white hover:text-[#006B99]"
                >
                  <Copy className="size-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => openItemModal(itemIndex)}
                  aria-label={`Editar ${item.title}`}
                  title={`Editar ${item.title}`}
                  className="flex size-8 shrink-0 items-center justify-center rounded-lg text-slate-400 hover:bg-white hover:text-[#006B99]"
                >
                  <Edit3 className="size-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => onDeleteItem(itemIndex)}
                  aria-label={`Excluir ${item.title}`}
                  title={`Excluir ${item.title}`}
                  className="flex size-8 shrink-0 items-center justify-center rounded-lg text-slate-400 hover:bg-red-50 hover:text-red-600"
                >
                  <Trash2 className="size-3.5" />
                </button>
              </div>
            )
          })}
        </div>
      </details>
        </>
        )}
      </div>
    </div>
  )
}

function EditorModal({
  kind,
  config,
  setConfig,
  sectionIndex,
  itemIndex,
  pageRoute,
  onClose,
}: {
  kind: "appearance" | "section" | "item"
  config: SiteConfig
  setConfig: (value: SiteConfig) => void
  sectionIndex: number
  itemIndex: number
  pageRoute: string
  onClose: () => void
}) {
  const section = config.sections[sectionIndex]
  const editingPage = kind === "item" ? config.pages?.find((page) => page.route === pageRoute) : undefined
  const item = editingPage?.items[itemIndex] ?? section?.items[itemIndex]
  const title = kind === "appearance"
    ? "Editar aparência"
    : kind === "section"
      ? "Editar bloco"
      : "Editar botão ou link"

  const updateSection = (patch: Partial<ConfigSection>) => {
    const sections = [...config.sections]
    sections[sectionIndex] = { ...sections[sectionIndex], ...patch }
    setConfig({ ...config, sections })
  }

  const updateItem = (patch: Partial<typeof item>) => {
    if (!item) return
    const nextItem = { ...item, ...patch }
    let nextPages = config.pages ?? []
    if ((nextItem.targetType ?? (nextItem.external ? "link" : "page")) === "page") {
      const route = nextItem.href?.startsWith("/pagina/")
        ? nextItem.href
        : nextItem.pageSlug?.startsWith("/")
          ? nextItem.pageSlug
          : nextItem.href
      if (route) {
        const existingPages = config.pages ?? []
        const existingPage = existingPages.find((page) => page.route === route)
        const childBlock = {
          ...nextItem,
          id: `block-${nextItem.id}`,
          title: nextItem.pageTitle ?? nextItem.title,
          description: nextItem.pageDescription ?? nextItem.description,
          partitionId: nextItem.partitionId ?? "geral",
        }
        const generatedPages = existingPage
          ? existingPages.map((page) =>
              page.route === route
                ? {
                    ...page,
                    title: nextItem.pageTitle ?? nextItem.title,
                    description: nextItem.pageDescription ?? nextItem.description,
                    items: page.items.some((block) => block.id === childBlock.id)
                      ? page.items.map((block) => block.id === childBlock.id ? childBlock : block)
                      : [...page.items, childBlock],
                  }
                : page,
            )
          : [
              ...existingPages,
              {
                id: `page-${nextItem.id}`,
                route,
                title: nextItem.pageTitle ?? nextItem.title,
                description: nextItem.pageDescription ?? nextItem.description,
                eyebrow: "Página",
                partitions: [{ id: "geral", title: "Geral", showTitle: false, layout: "cards" as const, gridColumns: 2 as const }],
                items: [childBlock],
              },
            ]
        nextPages = generatedPages
      }
    }
    if (editingPage) {
      nextPages = nextPages.map((page) =>
        page.route === editingPage.route
          ? {
              ...page,
              items: page.items.map((current, index) => index === itemIndex ? { ...current, ...patch } : current),
            }
          : page,
      )
      setConfig({ ...config, pages: nextPages })
      return
    }
    const sections = [...config.sections]
    const items = [...section.items]
    items[itemIndex] = { ...item, ...patch }
    sections[sectionIndex] = { ...section, items }
    setConfig({ ...config, sections, pages: nextPages })
  }

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/35 p-4" role="dialog" aria-modal="true" aria-label={title}>
      <button type="button" className="absolute inset-0 cursor-default" aria-label="Fechar modal" onClick={onClose} />
      <div className="relative z-10 flex max-h-[calc(100vh-2rem)] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
        <header className="flex shrink-0 items-center justify-between border-b border-slate-200 bg-white px-5 py-4">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
              {kind === "appearance" ? "Aparência global" : kind === "section" ? "Página secundária" : "Elemento"}
            </p>
            <h2 className="mt-1 text-lg font-bold text-slate-950">{title}</h2>
          </div>
          <button type="button" onClick={onClose} aria-label="Fechar" className="flex size-10 items-center justify-center rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-50">
            <X className="size-5" />
          </button>
        </header>

        <div className="flex-1 overflow-y-auto p-5">
          {kind === "appearance" && (
            <div className="space-y-5">
              <details open className="group rounded-xl border border-slate-200">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-2 px-4 py-3 [&::-webkit-details-marker]:hidden">
                  <span>
                    <span className="block text-sm font-bold">Modelo e grade</span>
                    <span className="block text-xs text-slate-500">Defina o formato e a quantidade de colunas.</span>
                  </span>
                  <ChevronDown className="size-4 shrink-0 text-slate-400 transition-transform duration-200 group-open:rotate-180" aria-hidden="true" />
                </summary>
                <div className="grid gap-4 border-t border-slate-100 p-4 sm:grid-cols-2">
                  <label className="text-xs font-bold text-slate-600">
                    Modelo
                    <select value={config.layout} onChange={(event) => setConfig({ ...config, layout: event.target.value as SiteConfig["layout"] })} className="mt-2 h-10 w-full rounded-lg border border-slate-200 px-3 text-sm font-normal">
                      <option value="cards">Cards</option>
                      <option value="compact">Lista compacta</option>
                      <option value="wide">Faixa ampla</option>
                    </select>
                  </label>
                  <label className="text-xs font-bold text-slate-600">
                    Colunas
                    <select value={config.gridColumns} onChange={(event) => setConfig({ ...config, gridColumns: Number(event.target.value) as SiteConfig["gridColumns"] })} className="mt-2 h-10 w-full rounded-lg border border-slate-200 px-3 text-sm font-normal">
                      <option value={1}>1 coluna</option>
                      <option value={2}>2 colunas</option>
                      <option value={3}>3 colunas</option>
                      <option value={4}>4 colunas</option>
                    </select>
                  </label>
                </div>
              </details>

              <details open className="group rounded-xl border border-slate-200">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-2 px-4 py-3 [&::-webkit-details-marker]:hidden">
                  <span>
                    <span className="block text-sm font-bold">Cores e cantos</span>
                    <span className="block text-xs text-slate-500">Cores base aplicadas em todo o sistema.</span>
                  </span>
                  <ChevronDown className="size-4 shrink-0 text-slate-400 transition-transform duration-200 group-open:rotate-180" aria-hidden="true" />
                </summary>
                <div className="grid gap-3 border-t border-slate-100 p-4 sm:grid-cols-2">
                  {([
                    ["primaryColor", "Cor principal"],
                    ["accentColor", "Cor de destaque"],
                    ["surfaceColor", "Superfície"],
                  ] as const).map(([key, label]) => (
                    <label key={key} className="flex items-center justify-between rounded-lg border border-slate-200 px-3 py-2 text-xs font-bold">
                      {label}
                      <input type="color" value={config[key]} onChange={(event) => setConfig({ ...config, [key]: event.target.value.toUpperCase() })} className="size-9 border-0 bg-transparent p-0" />
                    </label>
                  ))}
                  <label className="text-xs font-bold text-slate-600">
                    Arredondamento
                    <select value={config.cornerRadius} onChange={(event) => setConfig({ ...config, cornerRadius: event.target.value as SiteConfig["cornerRadius"] })} className="mt-2 h-10 w-full rounded-lg border border-slate-200 px-3 text-sm font-normal">
                      <option value="small">Pequeno</option>
                      <option value="medium">Médio</option>
                      <option value="large">Grande</option>
                    </select>
                  </label>
                </div>
              </details>
            </div>
          )}

          {kind === "section" && section && (
            <div className="space-y-4">
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="text-xs font-bold text-slate-600">
                  Título
                  <input value={section.title} onChange={(event) => updateSection({ title: event.target.value })} className="mt-2 h-10 w-full rounded-lg border border-slate-200 px-3 text-sm font-normal" />
                </label>
                <label className="text-xs font-bold text-slate-600">
                  Nome curto
                  <input value={section.shortTitle} onChange={(event) => updateSection({ shortTitle: event.target.value })} className="mt-2 h-10 w-full rounded-lg border border-slate-200 px-3 text-sm font-normal" />
                </label>
              </div>
              <label className="block text-xs font-bold text-slate-600">
                Descrição da página
                <textarea value={section.description} onChange={(event) => updateSection({ description: event.target.value })} className="mt-2 min-h-24 w-full resize-y rounded-lg border border-slate-200 px-3 py-2 text-sm font-normal" />
              </label>
              <label className="block text-xs font-bold text-slate-600">
                Rota da página
                <input value={section.href} onChange={(event) => updateSection({ href: event.target.value })} className="mt-2 h-10 w-full rounded-lg border border-slate-200 px-3 text-sm font-normal" />
              </label>
              {(() => {
                const homePartition = (config.partitions ?? []).find((p) => p.id === (section.partitionId ?? "geral"))
                const opts = homePartition?.filterOptions?.filter((o) => o.trim().length > 0) ?? []
                if (opts.length === 0) return null
                return (
                  <label className="block text-xs font-bold text-slate-600">
                    Aba / Variante ({homePartition?.filterLabel || "Filtro"})
                    <select
                      value={section.filterValue ?? ""}
                      onChange={(event) => updateSection({ filterValue: event.target.value || undefined })}
                      className="mt-2 h-10 w-full rounded-lg border border-slate-200 px-3 text-sm font-normal"
                    >
                      <option value="">Todas as abas (sempre visível)</option>
                      {opts.map((opt) => (
                        <option key={opt} value={opt}>{opt}</option>
                      ))}
                    </select>
                  </label>
                )
              })()}
              <div>
                <p className="text-xs font-bold text-slate-600">Ícone da página</p>
                <div className="mt-2 grid grid-cols-8 gap-2">
                  {ICON_OPTIONS.map((iconName) => {
                    const Icon = getIcon(iconName)
                    return (
                      <button key={iconName} type="button" title={iconName} aria-label={`Selecionar ícone ${iconName}`} onClick={() => updateSection({ icon: iconName })} className={`flex aspect-square items-center justify-center rounded-lg border ${section.icon === iconName ? "border-[#006B99] bg-sky-50 text-[#006B99]" : "border-slate-200 text-slate-500 hover:bg-slate-50"}`}>
                        <Icon className="size-5" />
                      </button>
                    )
                  })}
                </div>
              </div>
            </div>
          )}

          {kind === "item" && item && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-1 rounded-lg bg-slate-100 p-1">
                {(["link", "page"] as const).map((targetType) => (
                  <button
                    key={targetType}
                    type="button"
                    onClick={() => {
                      const slug = item.pageSlug || item.id
                      updateItem({
                        targetType,
                        external: targetType === "link",
                        pageSlug: slug,
                        href: targetType === "page"
                          ? (item.external || item.href.startsWith("http") ? `/pagina/${slug}` : item.href)
                          : item.href.startsWith("/pagina/") ? "" : item.href,
                      })
                    }}
                    className={`min-h-10 rounded-md text-sm font-bold ${(item.targetType ?? (item.external ? "link" : "page")) === targetType ? "bg-white text-slate-950 shadow-sm" : "text-slate-500"}`}
                  >
                    {targetType === "link" ? "Link externo" : "Página"}
                  </button>
                ))}
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="text-xs font-bold text-slate-600">
                  Título do botão
                  <input value={item.title} onChange={(event) => updateItem({ title: event.target.value })} className="mt-2 h-10 w-full rounded-lg border border-slate-200 px-3 text-sm font-normal" />
                </label>
                <label className="text-xs font-bold text-slate-600">
                  Destino {item.comingSoon ? "(opcional)" : ""}
                  <input
                    value={item.href}
                    placeholder={item.comingSoon ? "Sem link (Em breve)" : "https://... ou /rota"}
                    onChange={(event) => updateItem({ href: event.target.value, external: (item.targetType ?? (item.external ? "link" : "page")) === "link" })}
                    className="mt-2 h-10 w-full rounded-lg border border-slate-200 px-3 text-sm font-normal"
                  />
                </label>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 dark:border-slate-700/80 dark:bg-slate-800/60">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-slate-700">Sub-botões agrupados (opcional)</span>
                  <button
                    type="button"
                    onClick={() =>
                      updateItem({
                        subLinks: [
                          ...(item.subLinks ?? []),
                          { id: `sub-${Date.now()}`, label: `Botão ${(item.subLinks?.length ?? 0) + 1}`, href: "", comingSoon: false },
                        ],
                      })
                    }
                    className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2 py-1 text-[11px] font-bold text-[#006B99] hover:bg-sky-50"
                  >
                    <Plus className="size-3" />
                    Adicionar botão interno
                  </button>
                </div>
                {item.subLinks && item.subLinks.length > 0 && (
                  <div className="mt-2.5 space-y-2">
                    {item.subLinks.map((sub, subIdx) => (
                      <div key={sub.id} className="space-y-1.5 rounded-lg border border-slate-200 bg-white p-2.5">
                        <div className="flex items-center gap-1.5">
                          <input
                            value={sub.label}
                            placeholder="Nome do botão"
                            onChange={(event) => {
                              const next = [...(item.subLinks ?? [])]
                              next[subIdx] = { ...sub, label: event.target.value }
                              updateItem({ subLinks: next })
                            }}
                            className="h-8 min-w-0 flex-1 rounded-md border border-slate-200 px-2.5 text-xs"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              const next = (item.subLinks ?? []).filter((_, idx) => idx !== subIdx)
                              updateItem({ subLinks: next })
                            }}
                            aria-label={`Remover ${sub.label}`}
                            className="flex size-8 shrink-0 items-center justify-center rounded-md border border-slate-200 text-slate-400 hover:border-red-200 hover:bg-red-50 hover:text-red-600"
                          >
                            <Trash2 className="size-3.5" />
                          </button>
                        </div>
                        <div className="flex items-center gap-2">
                          <input
                            value={sub.href}
                            placeholder={sub.comingSoon ? "Sem link (Em breve)" : "https://..."}
                            onChange={(event) => {
                              const next = [...(item.subLinks ?? [])]
                              next[subIdx] = { ...sub, href: event.target.value }
                              updateItem({ subLinks: next })
                            }}
                            className="h-8 min-w-0 flex-1 rounded-md border border-slate-200 px-2.5 text-xs"
                          />
                          <label className="flex shrink-0 cursor-pointer items-center gap-1.5 text-[11px] font-medium text-slate-600">
                            <input
                              type="checkbox"
                              checked={Boolean(sub.comingSoon)}
                              onChange={(event) => {
                                const next = [...(item.subLinks ?? [])]
                                next[subIdx] = { ...sub, comingSoon: event.target.checked }
                                updateItem({ subLinks: next })
                              }}
                              className="size-3.5 rounded border-slate-300 text-[#006B99]"
                            />
                            Em breve
                          </label>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
              <label className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-xs font-semibold text-slate-700 dark:border-slate-700/80 dark:bg-slate-800/60 dark:text-slate-200">
                <input
                  type="checkbox"
                  checked={Boolean(item.comingSoon)}
                  onChange={(event) => updateItem({ comingSoon: event.target.checked })}
                  className="size-4 rounded border-slate-300 text-[#006B99]"
                />
                <span>Marcar como &ldquo;Em breve&rdquo; (card sem link / clique desabilitado)</span>
              </label>
              <div className="rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 dark:border-slate-700/80 dark:bg-slate-800/60">
                <label className="flex cursor-pointer items-center gap-2.5 text-xs font-semibold text-slate-700">
                  <input
                    type="checkbox"
                    checked={Boolean(item.highlighted)}
                    onChange={(event) =>
                      updateItem({
                        highlighted: event.target.checked,
                        badge: event.target.checked ? (item.badge || "Formulário ativo") : item.badge,
                      })
                    }
                    className="size-4 rounded border-slate-300 text-[#006B99]"
                  />
                  <span>Perfil &ldquo;Destaque&rdquo; (fundo realçado e selo no título)</span>
                </label>
                {item.highlighted && (
                  <div className="mt-2.5 pl-6">
                    <label className="block text-[11px] font-bold text-slate-600">
                      Mensagem do selo
                      <input
                        value={item.badge ?? ""}
                        placeholder="Ex: Formulário ativo"
                        onChange={(event) => updateItem({ badge: event.target.value })}
                        className="mt-1 h-9 w-full rounded-lg border border-slate-200 bg-white px-3 text-xs font-normal"
                      />
                    </label>
                    <div className="mt-1.5 flex flex-wrap gap-1.5">
                      {["Formulário ativo", "Novo", "Atualizado", "Destaque"].map((preset) => (
                        <button
                          key={preset}
                          type="button"
                          onClick={() => updateItem({ badge: preset })}
                          className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold transition-colors ${
                            item.badge === preset
                              ? "border-[#006B99] bg-sky-50 text-[#006B99]"
                              : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                          }`}
                        >
                          {preset}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
              {(() => {
                const availablePartitions = editingPage?.partitions?.length
                  ? editingPage.partitions
                  : (section.partitions?.length ? section.partitions : [{ id: "geral", title: "Geral", showTitle: false, layout: "cards" as const, gridColumns: 2 as const }])
                const currentPartition = availablePartitions.find((p) => p.id === (item.partitionId ?? "geral")) ?? availablePartitions[0]
                const filterOpts = currentPartition?.filterOptions?.filter((o) => o.trim().length > 0) ?? []
                return (
                  <>
                    <label className="block text-xs font-bold text-slate-600">
                      Partição desta página
                      <select
                        value={item.partitionId ?? "geral"}
                        onChange={(event) => updateItem({ partitionId: event.target.value })}
                        className="mt-2 h-10 w-full rounded-lg border border-slate-200 px-3 text-sm font-normal"
                      >
                        {availablePartitions.map((partition) => (
                          <option key={partition.id} value={partition.id}>{partition.title}</option>
                        ))}
                      </select>
                    </label>
                    {filterOpts.length > 0 && (
                      <label className="block text-xs font-bold text-slate-600">
                        Aba / Variante ({currentPartition?.filterLabel || "Filtro"})
                        <select
                          value={item.filterValue ?? ""}
                          onChange={(event) => updateItem({ filterValue: event.target.value || undefined })}
                          className="mt-2 h-10 w-full rounded-lg border border-slate-200 px-3 text-sm font-normal"
                        >
                          <option value="">Todas as abas (sempre visível)</option>
                          {filterOpts.map((opt) => (
                            <option key={opt} value={opt}>{opt}</option>
                          ))}
                        </select>
                      </label>
                    )}
                  </>
                )
              })()}
              <label className="block text-xs font-bold text-slate-600">
                Descrição do botão
                <textarea value={item.description} onChange={(event) => updateItem({ description: event.target.value, pageDescription: event.target.value })} className="mt-2 min-h-20 w-full resize-y rounded-lg border border-slate-200 px-3 py-2 text-sm font-normal" />
              </label>
              {(item.targetType ?? (item.external ? "link" : "page")) === "page" && (
                <div className="rounded-xl border border-sky-200 bg-sky-50/40 p-4 dark:border-sky-800/70 dark:bg-sky-950/40">
                  <p className="text-sm font-bold text-slate-800">Página interna</p>
                  <div className="mt-3 grid gap-3 sm:grid-cols-2">
                    <label className="text-xs font-bold text-slate-600">
                      Endereço da página
                      <input
                        value={item.pageSlug ?? item.href ?? item.id}
                        onChange={(event) => {
                          const raw = event.target.value.trim()
                          const route = raw.startsWith("/")
                            ? raw
                            : `/pagina/${raw.toLowerCase().replace(/[^a-z0-9-]/g, "-")}`
                          updateItem({ pageSlug: route, href: route, targetType: "page", external: false })
                        }}
                        className="mt-2 h-10 w-full rounded-lg border border-slate-200 px-3 text-sm font-normal"
                      />
                    </label>
                    <label className="text-xs font-bold text-slate-600">
                      Título da página
                      <input value={item.pageTitle ?? item.title} onChange={(event) => updateItem({ pageTitle: event.target.value, targetType: "page" })} className="mt-2 h-10 w-full rounded-lg border border-slate-200 px-3 text-sm font-normal" />
                    </label>
                  </div>
                  <label className="mt-3 block text-xs font-bold text-slate-600">
                    Conteúdo inicial da página
                    <textarea value={item.pageDescription ?? item.description} onChange={(event) => updateItem({ pageDescription: event.target.value, targetType: "page" })} className="mt-2 min-h-24 w-full resize-y rounded-lg border border-slate-200 px-3 py-2 text-sm font-normal" />
                  </label>
                </div>
              )}
              <div>
                <p className="text-xs font-bold text-slate-600">Ícone do botão</p>
                <div className="mt-2 grid grid-cols-8 gap-2">
                  {ICON_OPTIONS.map((iconName) => {
                    const Icon = getIcon(iconName)
                    return (
                      <button key={iconName} type="button" title={iconName} aria-label={`Selecionar ícone ${iconName}`} onClick={() => updateItem({ icon: iconName })} className={`flex aspect-square items-center justify-center rounded-lg border ${item.icon === iconName ? "border-[#006B99] bg-sky-50 text-[#006B99]" : "border-slate-200 text-slate-500 hover:bg-slate-50"}`}>
                        <Icon className="size-5" />
                      </button>
                    )
                  })}
                </div>
              </div>
            </div>
          )}
        </div>

        <footer className="flex shrink-0 justify-end border-t border-slate-200 bg-white px-5 py-4">
          <button type="button" onClick={onClose} className="min-h-10 rounded-lg bg-[#13335F] px-5 text-sm font-bold text-white">Concluir edição</button>
        </footer>
      </div>
    </div>
  )
}

function RouteMap({ config, setConfig, onSelectPage, onEditInPlace, onDeletePage }: { config: SiteConfig; setConfig: (value: SiteConfig) => void; onSelectPage: (route: string) => void; onEditInPlace?: (target: { route: string; parentPageRoute?: string; pageItemIndex?: number }) => void; onDeletePage: (route: string, label?: string) => void }) {
  const [viewMode, setViewMode] = useState<"list" | "map">("list")
  const [listQuery, setListQuery] = useState("")
  const [listFilter, setListFilter] = useState<"all" | "highlighted" | "comingSoon" | "external">("all")

  const normalizedQuery = listQuery.trim().toLowerCase()
  const matchesFilter = (item: { title: string; href: string; external?: boolean; comingSoon?: boolean; highlighted?: boolean; targetType?: string }) => {
    const isComingSoon = Boolean(item.comingSoon) || (!item.href?.trim() && item.targetType !== "page")
    if (listFilter === "highlighted" && !item.highlighted) return false
    if (listFilter === "comingSoon" && !isComingSoon) return false
    if (listFilter === "external" && !item.external) return false
    if (!normalizedQuery) return true
    return (
      item.title.toLowerCase().includes(normalizedQuery) ||
      item.href.toLowerCase().includes(normalizedQuery)
    )
  }

  const filteredSections = useMemo(() => {
    return config.sections
      .map((section) => {
        const sectionSelfMatches =
          listFilter === "all" &&
          (!normalizedQuery ||
            section.title.toLowerCase().includes(normalizedQuery) ||
            section.href.toLowerCase().includes(normalizedQuery))

        const matchingItems = section.items.filter((item) => {
          if (matchesFilter(item)) return true
          const pageCfg = !item.external
            ? config.pages?.find((p) => p.route === item.href || p.route === item.pageSlug)
            : undefined
          return Boolean(pageCfg?.items.some((sub) => matchesFilter(sub)))
        })

        if (!sectionSelfMatches && matchingItems.length === 0) return null
        return {
          section,
          items: sectionSelfMatches && !normalizedQuery && listFilter === "all" ? section.items : matchingItems.length > 0 ? matchingItems : section.items,
        }
      })
      .filter((entry): entry is NonNullable<typeof entry> => entry !== null)
  }, [config.sections, config.pages, normalizedQuery, listFilter])

  return (
    <section className="h-[calc(100vh-4rem)] overflow-auto bg-[#f4f7fb] p-4 lg:p-8">
      <div className={`mx-auto ${viewMode === "map" ? "max-w-7xl" : "max-w-5xl"}`}>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold">Todas as páginas</h2>
            <p className="mt-1 text-sm text-slate-500">Estrutura completa do sistema e suas conexões.</p>
          </div>
          <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1 shadow-sm">
            <button
              type="button"
              onClick={() => setViewMode("list")}
              className={`inline-flex min-h-9 items-center gap-1.5 rounded-lg px-3 text-xs font-bold transition-colors ${viewMode === "list" ? "bg-[#13335F] text-white" : "text-slate-600 hover:bg-slate-50"}`}
            >
              <Link2 className="size-3.5" />
              Lista
            </button>
            <button
              type="button"
              onClick={() => setViewMode("map")}
              className={`inline-flex min-h-9 items-center gap-1.5 rounded-lg px-3 text-xs font-bold transition-colors ${viewMode === "map" ? "bg-[#13335F] text-white" : "text-slate-600 hover:bg-slate-50"}`}
            >
              <GitBranch className="size-3.5" />
              Exibir mapa
            </button>
          </div>
        </div>

        {viewMode === "map" ? (
          <RouteFlowMap config={config} setConfig={setConfig} onSelectPage={onSelectPage} onEditInPlace={onEditInPlace} onDeletePage={onDeletePage} />
        ) : (
        <div className="mt-6 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-3 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <div className="relative min-w-[220px] flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={listQuery}
                onChange={(e) => setListQuery(e.target.value)}
                placeholder="Buscar por página, rota, link ou URL..."
                className="h-9 w-full rounded-lg border border-slate-200 bg-slate-50 pl-9 pr-8 text-xs text-slate-900 placeholder:text-slate-400 focus:border-[#006B99] focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              />
              {listQuery && (
                <button
                  type="button"
                  onClick={() => setListQuery("")}
                  aria-label="Limpar busca"
                  className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-0.5 text-slate-400 hover:text-slate-700"
                >
                  <X className="size-3.5" />
                </button>
              )}
            </div>
            <div className="inline-flex flex-wrap rounded-lg border border-slate-200 bg-slate-50 p-0.5 dark:border-slate-700 dark:bg-slate-950">
              {([
                ["all", "Todos"],
                ["highlighted", "Destaques"],
                ["comingSoon", "Em breve"],
                ["external", "Links externos"],
              ] as const).map(([value, label]) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => setListFilter(value)}
                  className={`rounded-md px-2.5 py-1 text-xs font-bold transition-colors ${
                    listFilter === value
                      ? "bg-[#13335F] text-white dark:bg-sky-600"
                      : "text-slate-600 hover:text-slate-900 dark:text-slate-300"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          {!normalizedQuery && listFilter === "all" && (
            <button type="button" onClick={() => onSelectPage("/")} className="flex w-full items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 text-left shadow-sm hover:border-[#006B99]">
            <span className="flex min-w-0 items-center gap-3">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-[#13335F] text-white"><Monitor className="size-5" /></span>
              <span className="min-w-0">
                <span className="block text-sm font-bold">Início</span>
                <span className="block text-xs text-slate-500">/</span>
              </span>
            </span>
            <span className="flex flex-wrap items-center gap-1.5">
              {(config.partitions ?? [])
                .filter((pt) => pt.filterOptions && pt.filterOptions.length > 0)
                .map((pt) => (
                  <span key={pt.id} className="rounded-full bg-sky-50 px-2.5 py-0.5 text-[11px] font-semibold text-[#006B99]">
                    {pt.filterLabel || "Abas"}: {pt.filterOptions?.join(" · ")}
                  </span>
                ))}
            </span>
          </button>
          )}

          {filteredSections.length === 0 ? (
            <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
              Nenhuma página ou link encontrado com esse filtro.
            </div>
          ) : (
          filteredSections.map(({ section, items: visibleItems }) => {
            const Icon = getIcon(section.icon)
            const sectionFilterPartitions = (section.partitions ?? []).filter((pt) => pt.filterOptions && pt.filterOptions.length > 0)
            return (
              <div key={section.id} className="overflow-hidden rounded-xl border border-slate-200 bg-white">
                <div className="flex items-center justify-between gap-2 pr-3">
                  <button type="button" onClick={() => onSelectPage(section.href)} className="flex min-w-0 flex-1 items-center gap-3 px-4 py-3 text-left hover:bg-slate-50">
                    <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-sky-50 text-[#006B99]"><Icon className="size-4" /></span>
                    <span className="min-w-0 flex-1">
                      <span className="flex flex-wrap items-center gap-1.5">
                        <span className="truncate text-sm font-bold">{section.title}</span>
                        {section.filterValue && (
                          <span className="rounded-full bg-sky-100 px-2 py-0.5 text-[10px] font-semibold text-[#006B99]">
                            {section.filterValue}
                          </span>
                        )}
                        {sectionFilterPartitions.map((pt) => (
                          <span key={pt.id} className="rounded-full bg-sky-50 px-2 py-0.5 text-[10px] font-semibold text-[#006B99]">
                            {pt.filterLabel || "Abas"}: {pt.filterOptions?.join(" · ")}
                          </span>
                        ))}
                      </span>
                      <span className="block truncate text-xs text-slate-500">{section.href}</span>
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeletePage(section.href, section.title)}
                    aria-label={`Excluir seção ${section.title}`}
                    title={`Excluir ${section.title}`}
                    className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 text-slate-400 hover:border-red-200 hover:bg-red-50 hover:text-red-600"
                  >
                    <Trash2 className="size-4" />
                  </button>
                </div>
                <div className="border-t border-slate-100 pl-11">
                  {visibleItems.map((item) => {
                    const pageCfg = !item.external ? config.pages?.find((p) => p.route === item.href || p.route === item.pageSlug) : undefined
                    const pageFilterPartitions = (pageCfg?.partitions ?? []).filter((pt) => pt.filterOptions && pt.filterOptions.length > 0)
                    const isComingSoon = Boolean(item.comingSoon) || (!item.href?.trim() && item.targetType !== "page")
                    return (
                    <div key={item.id} className="border-b border-slate-100 last:border-0">
                      <div className="flex min-h-11 items-center justify-between gap-2 pr-3 hover:bg-slate-50">
                        <button
                          type="button"
                          onClick={() => onSelectPage(item.href)}
                          className="flex min-h-11 min-w-0 flex-1 items-center justify-between gap-3 px-4 text-left text-sm text-slate-700"
                        >
                          <span className="flex min-w-0 flex-wrap items-center gap-1.5">
                            <span className="truncate font-medium">{item.title}</span>
                            {isComingSoon ? (
                              <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-500">Em breve</span>
                            ) : item.highlighted ? (
                              <span className="rounded-full bg-sky-100 px-2 py-0.5 text-[10px] font-semibold text-[#006B99]">{item.badge || "Destaque"}</span>
                            ) : null}
                            {item.filterValue && (
                              <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-600">{item.filterValue}</span>
                            )}
                            {pageFilterPartitions.map((pt) => (
                              <span key={pt.id} className="rounded-full bg-sky-50 px-2 py-0.5 text-[10px] font-semibold text-[#006B99]">
                                {pt.filterLabel || "Abas"}: {pt.filterOptions?.join(" · ")}
                              </span>
                            ))}
                          </span>
                          {item.external ? <ExternalLink className="size-3.5 shrink-0 text-slate-400" /> : <ChevronRight className="size-3.5 shrink-0 text-slate-400" />}
                        </button>
                        {!item.external && item.href.startsWith("/") && (
                          <button
                            type="button"
                            onClick={() => onDeletePage(item.href, item.title)}
                          aria-label={`Excluir página ${item.title}`}
                          title={`Excluir ${item.title}`}
                          className="flex size-8 shrink-0 items-center justify-center rounded-lg border border-slate-200 text-slate-400 hover:border-red-200 hover:bg-red-50 hover:text-red-600"
                        >
                          <Trash2 className="size-3.5" />
                        </button>
                      )}
                      </div>
                      {pageCfg && pageCfg.items.length > 0 && (
                        <div className="border-t border-slate-100/80 bg-slate-50/40 py-1.5 pl-6 pr-3 dark:border-slate-800 dark:bg-slate-900/40">
                          {pageCfg.items.map((sub) => {
                            const subComingSoon = Boolean(sub.comingSoon) || (!sub.href?.trim() && sub.targetType !== "page")
                            return (
                              <button
                                key={sub.id}
                                type="button"
                                onClick={() => onSelectPage(pageCfg.route)}
                                className="flex w-full items-center justify-between gap-2 rounded-lg px-3 py-1.5 text-left text-xs text-slate-600 hover:bg-white hover:text-slate-900"
                              >
                                <span className="flex min-w-0 flex-wrap items-center gap-1.5">
                                  <span className="truncate">{sub.title}</span>
                                  {subComingSoon ? (
                                    <span className="rounded-full bg-slate-200/70 px-1.5 py-0.5 text-[10px] font-semibold text-slate-500">Em breve</span>
                                  ) : sub.highlighted ? (
                                    <span className="rounded-full bg-sky-100 px-1.5 py-0.5 text-[10px] font-semibold text-[#006B99]">{sub.badge || "Destaque"}</span>
                                  ) : null}
                                  {sub.filterValue && (
                                    <span className="rounded-full bg-white px-1.5 py-0.5 text-[10px] font-semibold text-slate-500 ring-1 ring-slate-200">
                                      {sub.filterValue}
                                    </span>
                                  )}
                                </span>
                                {sub.external ? <ExternalLink className="size-3 shrink-0 text-slate-400" /> : <ChevronRight className="size-3 shrink-0 text-slate-400" />}
                              </button>
                            )
                          })}
                        </div>
                      )}
                    </div>
                  )
                  })}
                </div>
              </div>
            )
          })
          )}

          <div className="grid gap-3 pt-3 sm:grid-cols-2">
            <button type="button" onClick={() => onSelectPage("/login")} className="flex min-h-12 items-center justify-between rounded-xl border border-slate-200 bg-white px-4 text-left hover:border-slate-300">
              <span><span className="block text-sm font-bold">Login</span><span className="block text-xs text-slate-500">/login</span></span>
              <ChevronRight className="size-4 text-slate-400" />
            </button>
            <button type="button" onClick={() => onSelectPage("/configurar")} className="flex min-h-12 items-center justify-between rounded-xl border border-slate-200 bg-white px-4 text-left hover:border-slate-300">
              <span><span className="block text-sm font-bold">Configurações</span><span className="block text-xs text-slate-500">/configurar</span></span>
              <ChevronRight className="size-4 text-slate-400" />
            </button>
          </div>
        </div>
        )}
      </div>
    </section>
  )
}
