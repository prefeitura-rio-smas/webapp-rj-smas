"use client"

import { useEffect, useMemo, useRef, useState, type PointerEvent as ReactPointerEvent } from "react"
import { AnimatePresence, motion } from "framer-motion"
import {
  ChevronRight,
  ExternalLink,
  Eye,
  GitBranch,
  Link2,
  Maximize2,
  Minimize2,
  Monitor,
  Pencil,
  Plus,
  RotateCcw,
  Trash2,
  X,
  ZoomIn,
  ZoomOut,
} from "lucide-react"
import { getIcon } from "@/lib/icon-map"
import type { ConfigLink, ConfigPage, IconName, SiteConfig } from "@/lib/site-config"
import { MapScreenPreview, type MapPreviewTarget } from "@/components/configurar/map-screen-preview"

interface RouteFlowMapProps {
  config: SiteConfig
  setConfig: (value: SiteConfig) => void
  onSelectPage: (route: string) => void
  onEditInPlace?: (target: { route: string; parentPageRoute?: string; pageItemIndex?: number }) => void
  onDeletePage: (route: string, label?: string) => void
}

type NodeKind = "root" | "section" | "page" | "external" | "filter" | "group" | "shared"

interface MapNode {
  id: string
  kind: NodeKind
  title: string
  subtitle: string
  route: string
  parentPageRoute?: string
  pageItemIndex?: number
  partitionId?: string
  sharedId?: string
  iconName?: IconName
  sectionIndex?: number
  highlighted?: boolean
  badge?: string
  comingSoon?: boolean
  filterValue?: string
  filterSummary?: string
  width?: number
  x: number
  y: number
}

interface MapEdge {
  id: string
  fromId: string
  toId: string
  label: string
  kind: "root-section" | "section-item" | "page-item"
  sectionIndex?: number
  pageRoute?: string
  itemIndex?: number
}

const NODE_WIDTH = 236
const NODE_WIDE_WIDTH = 536
const NODE_HEIGHT = 76
const NODE_GAP = 16

function resolveCollision(
  movingId: string,
  targetX: number,
  targetY: number,
  allNodes: MapNode[],
): { x: number; y: number } {
  let x = Math.max(12, targetX)
  let y = Math.max(12, targetY)
  const movingNode = allNodes.find((n) => n.id === movingId)
  const w = (movingNode?.width ?? NODE_WIDTH) + NODE_GAP
  const h = NODE_HEIGHT + NODE_GAP

  // Iteratively push out of any overlapping node (2 passes handle corners cleanly)
  for (let pass = 0; pass < 3; pass += 1) {
    let adjusted = false
    for (const other of allNodes) {
      if (other.id === movingId) continue
      const ox = other.x
      const oy = other.y
      const ow = (other.width ?? NODE_WIDTH) + NODE_GAP
      const overlapX = Math.min(x + w, ox + ow) - Math.max(x, ox)
      const overlapY = Math.min(y + h, oy + h) - Math.max(y, oy)
      if (overlapX > 0 && overlapY > 0) {
        if (overlapX < overlapY) {
          x = x + w / 2 < ox + ow / 2 ? ox - w : ox + ow
        } else {
          y = y + h / 2 < oy + h / 2 ? oy - h : oy + h
        }
        x = Math.max(12, x)
        y = Math.max(12, y)
        adjusted = true
      }
    }
    if (!adjusted) break
  }

  return { x: Math.round(x), y: Math.round(y) }
}

export function RouteFlowMap({ config, setConfig, onSelectPage, onEditInPlace, onDeletePage }: RouteFlowMapProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const didPanRef = useRef(false)
  const [positions, setPositions] = useState<Record<string, { x: number; y: number }>>({})
  const [draggingNodeId, setDraggingNodeId] = useState<string | null>(null)
  const [connectingFrom, setConnectingFrom] = useState<{
    nodeId: string
    x: number
    y: number
  } | null>(null)
  const [cursorPos, setCursorPos] = useState<{ x: number; y: number } | null>(null)
  const [selectedEdgeId, setSelectedEdgeId] = useState<string | null>(null)
  const [hoveredEdgeId, setHoveredEdgeId] = useState<string | null>(null)
  const [statusNote, setStatusNote] = useState<string>("")
  const [zoom, setZoom] = useState<number>(1)
  const [isPanning, setIsPanning] = useState<boolean>(false)
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false)
  const [inspectedNodeId, setInspectedNodeId] = useState<string | null>(null)
  const [previewTarget, setPreviewTarget] = useState<MapPreviewTarget | null>(null)
  const [actionsSidebarOpen, setActionsSidebarOpen] = useState<boolean>(false)

  useEffect(() => {
    if (!isFullscreen && !previewTarget) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (previewTarget) {
          setPreviewTarget(null)
        } else {
          setIsFullscreen(false)
        }
      }
    }
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [isFullscreen, previewTarget])

  const { nodes, edges, canvasWidth, canvasHeight } = useMemo(() => {
    const builtNodes: MapNode[] = []
    const builtEdges: MapEdge[] = []
    const nodeIds = new Set<string>()

    const defaultPos = (id: string, fallbackX: number, fallbackY: number) =>
      positions[id] ?? { x: fallbackX, y: fallbackY }

    // 1. Leaf-up layout across 5 columns:
    // Col 1 (36): Início | Col 2 (320): Sections | Col 3 (610): Pages/Links | Col 4 (910): Page items & Tab groups | Col 5 (1210): Tab items
    let leafCursor = 0
    const ROW_STEP = 92
    const pageTargetMap = new Map<string, string>()
    const tempSections: Array<{
      secId: string
      section: SiteConfig["sections"][number]
      sIdx: number
      firstChildY: number
      lastChildY: number
    }> = []

    const layoutPageSubtree = (pageCfg: ConfigPage, parentNodeId: string): { firstY: number; lastY: number } | null => {
      if (!pageCfg.items.length) return null
      const partitions = pageCfg.partitions?.length
        ? pageCfg.partitions
        : [{ id: "geral", title: "Geral", showTitle: false, layout: "cards" as const, gridColumns: 2 as const }]

      let firstY = Infinity
      let lastY = -Infinity

      partitions.forEach((partition, pIdx) => {
        const partItems = pageCfg.items
          .map((it, idx) => ({ item: it, idx }))
          .filter(({ item: it }) => {
            const pid = it.partitionId ?? "geral"
            return pid === partition.id || (pIdx === 0 && !partitions.some((pt) => pt.id === pid))
          })

        const filterOpts = partition.filterOptions?.filter((o) => o.trim().length > 0) ?? []

        if (filterOpts.length > 0) {
          filterOpts.forEach((opt) => {
            const filterNodeId = `filter:${pageCfg.route}:${partition.id}:${opt}`
            const optItems = partItems.filter(({ item: it }) => it.filterValue === opt || (!it.filterValue && opt === filterOpts[0]))
            let optFirstY = Infinity
            let optLastY = -Infinity

            optItems.forEach(({ item: subItem, idx: subIdx }) => {
              const isShared = Boolean(subItem.sharedId)
              const hasSubLinks = Boolean(subItem.subLinks && subItem.subLinks.length > 0)
              const isPageLink = !subItem.external && (subItem.targetType ?? "link") === "page"
              const subKind: NodeKind = isShared ? "shared" : hasSubLinks ? "group" : isPageLink ? "page" : "external"
              const subId = isShared ? `shared:${subItem.sharedId}` : `pitem:${pageCfg.route}:${subItem.id}:${subIdx}`
              if (!nodeIds.has(subId)) {
                const subPos = defaultPos(subId, 1210, 36 + leafCursor * ROW_STEP)
                leafCursor += 1
                optFirstY = Math.min(optFirstY, subPos.y)
                optLastY = Math.max(optLastY, subPos.y)
                builtNodes.push({
                  id: subId,
                  kind: subKind,
                  title: subItem.title,
                  subtitle: hasSubLinks
                    ? subItem.subLinks!.map((s) => s.label).join(" · ")
                    : subItem.href || "Sem link (Em breve)",
                  route: subItem.href || pageCfg.route,
                  parentPageRoute: isShared ? undefined : pageCfg.route,
                  pageItemIndex: isShared ? undefined : subIdx,
                  sharedId: subItem.sharedId,
                  iconName: subItem.icon,
                  highlighted: subItem.highlighted,
                  badge: subItem.badge,
                  comingSoon: hasSubLinks
                    ? subItem.subLinks!.every((s) => s.comingSoon || !s.href)
                    : subItem.comingSoon || (!subItem.href && subItem.targetType !== "page"),
                  filterValue: subItem.filterValue,
                  x: subPos.x,
                  y: subPos.y,
                })
                nodeIds.add(subId)
              } else {
                const existing = builtNodes.find((n) => n.id === subId)
                if (existing) {
                  optFirstY = Math.min(optFirstY, existing.y)
                  optLastY = Math.max(optLastY, existing.y)
                }
              }

              builtEdges.push({
                id: `edge:${filterNodeId}->${subId}:${subIdx}`,
                fromId: filterNodeId,
                toId: subId,
                label: subItem.title,
                kind: "page-item",
                pageRoute: pageCfg.route,
                itemIndex: subIdx,
              })
            })

            const filterY = optItems.length > 0 && optFirstY <= optLastY
              ? Math.round((optFirstY + optLastY) / 2)
              : (() => {
                  const y = 36 + leafCursor * ROW_STEP
                  leafCursor += 1
                  return y
                })()

            const filterPos = defaultPos(filterNodeId, 910, filterY)
            firstY = Math.min(firstY, filterPos.y)
            lastY = Math.max(lastY, filterPos.y)

            if (!nodeIds.has(filterNodeId)) {
              builtNodes.push({
                id: filterNodeId,
                kind: "filter",
                title: opt,
                subtitle: partition.filterLabel?.trim() || partition.title,
                route: pageCfg.route,
                parentPageRoute: pageCfg.route,
                partitionId: partition.id,
                iconName: "LayoutDashboard",
                x: filterPos.x,
                y: filterPos.y,
              })
              nodeIds.add(filterNodeId)
            }

            builtEdges.push({
              id: `edge:${parentNodeId}->${filterNodeId}`,
              fromId: parentNodeId,
              toId: filterNodeId,
              label: opt,
              kind: "page-item",
              pageRoute: pageCfg.route,
            })
          })
        } else {
          partItems.forEach(({ item: subItem, idx: subIdx }) => {
            const isShared = Boolean(subItem.sharedId)
            const hasSubLinks = Boolean(subItem.subLinks && subItem.subLinks.length > 0)
            const isPageLink = !subItem.external && (subItem.targetType ?? "link") === "page"
            const subKind: NodeKind = isShared ? "shared" : hasSubLinks ? "group" : isPageLink ? "page" : "external"
            const subId = isShared ? `shared:${subItem.sharedId}` : `pitem:${pageCfg.route}:${subItem.id}:${subIdx}`
            if (!nodeIds.has(subId)) {
              const subPos = defaultPos(subId, 910, 36 + leafCursor * ROW_STEP)
              leafCursor += 1
              firstY = Math.min(firstY, subPos.y)
              lastY = Math.max(lastY, subPos.y)
              builtNodes.push({
                id: subId,
                kind: subKind,
                title: subItem.title,
                subtitle: hasSubLinks
                  ? subItem.subLinks!.map((s) => s.label).join(" · ")
                  : subItem.href || "Sem link (Em breve)",
                route: subItem.href || pageCfg.route,
                parentPageRoute: isShared ? undefined : pageCfg.route,
                pageItemIndex: isShared ? undefined : subIdx,
                sharedId: subItem.sharedId,
                iconName: subItem.icon,
                highlighted: subItem.highlighted,
                badge: subItem.badge,
                comingSoon: hasSubLinks
                  ? subItem.subLinks!.every((s) => s.comingSoon || !s.href)
                  : subItem.comingSoon || (!subItem.href && subItem.targetType !== "page"),
                filterValue: subItem.filterValue,
                x: subPos.x,
                y: subPos.y,
              })
              nodeIds.add(subId)
            } else {
              const existing = builtNodes.find((n) => n.id === subId)
              if (existing) {
                firstY = Math.min(firstY, existing.y)
                lastY = Math.max(lastY, existing.y)
              }
            }

            builtEdges.push({
              id: `edge:${parentNodeId}->${subId}:${subIdx}`,
              fromId: parentNodeId,
              toId: subId,
              label: subItem.title,
              kind: "page-item",
              pageRoute: pageCfg.route,
              itemIndex: subIdx,
            })
          })
        }
      })

      return firstY <= lastY ? { firstY, lastY } : null
    }

    config.sections.forEach((section, sIdx) => {
      const secId = `section:${section.id}`
      let secFirstY = Infinity
      let secLastY = -Infinity

      section.items.forEach((item, iIdx) => {
        const isPage = (item.targetType ?? (item.external ? "link" : "page")) === "page"
        const targetRoute = item.href || item.pageSlug || ""
        if (!targetRoute && !item.comingSoon) return

        const targetId = isPage ? `page:${targetRoute}` : `ext:${section.id}:${item.id}`
        if (!nodeIds.has(targetId)) {
          const pageCfg = isPage ? config.pages?.find((pg) => pg.route === targetRoute) : undefined
          const subtreeBounds = pageCfg ? layoutPageSubtree(pageCfg, targetId) : null
          const fallbackY = subtreeBounds
            ? Math.round((subtreeBounds.firstY + subtreeBounds.lastY) / 2)
            : (() => {
                const y = 36 + leafCursor * ROW_STEP
                leafCursor += 1
                return y
              })()
          const p = defaultPos(targetId, 610, fallbackY)
          secFirstY = Math.min(secFirstY, p.y)
          secLastY = Math.max(secLastY, p.y)

          const activeFilterPartition = pageCfg?.partitions?.find((pt) => pt.filterOptions && pt.filterOptions.length > 0)
          const filterSummary = activeFilterPartition
            ? `${activeFilterPartition.filterLabel || "Abas"}: ${activeFilterPartition.filterOptions?.join(" · ")}`
            : undefined
          builtNodes.push({
            id: targetId,
            kind: isPage ? "page" : "external",
            title: isPage ? (item.pageTitle ?? item.title) : item.title,
            subtitle: targetRoute || "Sem link (Em breve)",
            route: targetRoute,
            iconName: item.icon,
            highlighted: item.highlighted,
            badge: item.badge,
            comingSoon: item.comingSoon || (!targetRoute && !isPage),
            filterValue: item.filterValue,
            filterSummary,
            x: p.x,
            y: p.y,
          })
          nodeIds.add(targetId)
          if (isPage) pageTargetMap.set(targetRoute, targetId)
        }

        builtEdges.push({
          id: `edge:${secId}->${targetId}:${iIdx}`,
          fromId: secId,
          toId: targetId,
          label: item.title,
          kind: "section-item",
          sectionIndex: sIdx,
          itemIndex: iIdx,
        })
      })

      if (secFirstY > secLastY) {
        secFirstY = 36 + leafCursor * ROW_STEP
        secLastY = secFirstY
        leafCursor += 1
      } else {
        leafCursor += 0.35
      }

      tempSections.push({ secId, section, sIdx, firstChildY: secFirstY, lastChildY: secLastY })
    })

    // 2. Any configured pages not yet on canvas
    for (const page of config.pages ?? []) {
      const pid = `page:${page.route}`
      if (!nodeIds.has(pid)) {
        const subtreeBounds = layoutPageSubtree(page, pid)
        const fallbackY = subtreeBounds
          ? Math.round((subtreeBounds.firstY + subtreeBounds.lastY) / 2)
          : (() => {
              const y = 36 + leafCursor * ROW_STEP
              leafCursor += 1
              return y
            })()
        const p = defaultPos(pid, 610, fallbackY)
        const activeFilterPartition = page.partitions?.find((pt) => pt.filterOptions && pt.filterOptions.length > 0)
        const filterSummary = activeFilterPartition
          ? `${activeFilterPartition.filterLabel || "Abas"}: ${activeFilterPartition.filterOptions?.join(" · ")}`
          : undefined
        builtNodes.push({
          id: pid,
          kind: "page",
          title: page.title,
          subtitle: page.route,
          route: page.route,
          filterSummary,
          x: p.x,
          y: p.y,
        })
        nodeIds.add(pid)
        pageTargetMap.set(page.route, pid)
      }
    }

    // 2b. Standalone shared system resources not yet linked on canvas
    for (const shared of config.sharedItems ?? []) {
      const sid = `shared:${shared.id}`
      if (!nodeIds.has(sid)) {
        const p = defaultPos(sid, 910, 36 + leafCursor * ROW_STEP)
        leafCursor += 1
        builtNodes.push({
          id: sid,
          kind: "shared",
          title: shared.title,
          subtitle: shared.href || "Recurso compartilhado",
          route: shared.href || "/",
          sharedId: shared.id,
          iconName: shared.icon,
          highlighted: shared.highlighted,
          badge: shared.badge,
          comingSoon: shared.comingSoon,
          x: p.x,
          y: p.y,
        })
        nodeIds.add(sid)
      }
    }

    // 3. Place each Section centered vertically alongside its own children
    let minSecY = Infinity
    let maxSecY = 0
    for (const { secId, section, sIdx, firstChildY, lastChildY } of tempSections) {
      const centeredY = Math.round((firstChildY + lastChildY) / 2)
      const secPos = defaultPos(secId, 320, centeredY)
      minSecY = Math.min(minSecY, secPos.y)
      maxSecY = Math.max(maxSecY, secPos.y)
      const secFilterPartition = section.partitions?.find((pt) => pt.filterOptions && pt.filterOptions.length > 0)
      const filterSummary = secFilterPartition
        ? `${secFilterPartition.filterLabel || "Abas"}: ${secFilterPartition.filterOptions?.join(" · ")}`
        : undefined
      builtNodes.push({
        id: secId,
        kind: "section",
        title: section.title,
        subtitle: section.href,
        route: section.href,
        iconName: section.icon,
        sectionIndex: sIdx,
        filterValue: section.filterValue,
        filterSummary,
        x: secPos.x,
        y: secPos.y,
      })
      nodeIds.add(secId)
    }

    // 4. Place Root ("Início") centered vertically in the middle of the whole map
    const mapTop = builtNodes.reduce((acc, n) => Math.min(acc, n.y), 36)
    const mapBottom = builtNodes.reduce((acc, n) => Math.max(acc, n.y + NODE_HEIGHT), 400)
    const rootCenteredY = Math.round((mapTop + mapBottom - NODE_HEIGHT) / 2)
    const rootId = "root:/"
    const rootPos = defaultPos(rootId, 36, rootCenteredY)
    const rootFilterPartition = config.partitions?.find((pt) => pt.filterOptions && pt.filterOptions.length > 0)
    const rootFilterSummary = rootFilterPartition
      ? `${rootFilterPartition.filterLabel || "Abas"}: ${rootFilterPartition.filterOptions?.join(" · ")}`
      : undefined
    builtNodes.unshift({
      id: rootId,
      kind: "root",
      title: "Início",
      subtitle: "/",
      route: "/",
      filterSummary: rootFilterSummary,
      x: rootPos.x,
      y: rootPos.y,
    })
    nodeIds.add(rootId)

    for (const { secId, section, sIdx } of tempSections) {
      builtEdges.push({
        id: `edge:${rootId}->${secId}`,
        fromId: rootId,
        toId: secId,
        label: section.shortTitle || section.title,
        kind: "root-section",
        sectionIndex: sIdx,
      })
    }

    // 4. Edges from pages -> other internal pages
    for (const page of config.pages ?? []) {
      const fromId = `page:${page.route}`
      page.items.forEach((item, iIdx) => {
        const targetRoute = item.href || item.pageSlug || ""
        if (!item.external && targetRoute.startsWith("/")) {
          const toId = pageTargetMap.get(targetRoute)
          if (toId && toId !== fromId) {
            builtEdges.push({
              id: `edge:${fromId}->${toId}:${iIdx}`,
              fromId,
              toId,
              label: item.title,
              kind: "page-item",
              pageRoute: page.route,
              itemIndex: iIdx,
            })
          }
        }
      })
    }

    // Adapt leaf card widths to fit their content snugly, clamped between 1x (NODE_WIDTH) and 2x (NODE_WIDE_WIDTH)
    const outgoingSet = new Set(builtEdges.map((e) => e.fromId))
    for (const n of builtNodes) {
      if (n.kind === "root" || n.kind === "section") continue
      if (outgoingSet.has(n.id)) continue
      const hasRightNeighbor = builtNodes.some(
        (other) =>
          other.id !== n.id &&
          other.x > n.x &&
          other.x < n.x + NODE_WIDE_WIDTH + NODE_GAP &&
          Math.abs(other.y - n.y) < NODE_HEIGHT + NODE_GAP,
      )
      if (!hasRightNeighbor) {
        const badgeText = n.kind === "shared" ? "Sistema" : n.comingSoon ? "Em breve" : n.highlighted ? (n.badge || "Destaque") : ""
        const badgeWidth = badgeText ? badgeText.length * 6.5 + 22 : 0
        const subText =
          n.kind === "external" || n.kind === "shared"
            ? n.filterValue || ""
            : n.filterSummary || (n.filterValue ? `[${n.filterValue}] ${n.subtitle}` : n.subtitle)
        const titleLine = n.title.length * 7.2 + badgeWidth
        const subLine = subText.length * 5.6
        const needed = Math.ceil(132 + Math.max(titleLine, subLine))
        n.width = Math.min(NODE_WIDE_WIDTH, Math.max(NODE_WIDTH, needed))
      }
    }

    const maxX = builtNodes.reduce((acc, n) => Math.max(acc, n.x + (n.width ?? NODE_WIDTH) + 140), 1160)
    const maxY = builtNodes.reduce((acc, n) => Math.max(acc, n.y + NODE_HEIGHT + 80), 620)
    return { nodes: builtNodes, edges: builtEdges, canvasWidth: maxX, canvasHeight: maxY }
  }, [config, positions])

  const nodeMap = useMemo(() => {
    const m = new Map<string, MapNode>()
    for (const n of nodes) m.set(n.id, n)
    return m
  }, [nodes])

  const inspectedNode = inspectedNodeId ? nodeMap.get(inspectedNodeId) ?? null : null

  const { highlightedPathEdges, highlightedPathNodes } = useMemo(() => {
    const edgeSet = new Set<string>()
    const nodeSet = new Set<string>()
    if (!isFullscreen || !inspectedNodeId) {
      return { highlightedPathEdges: edgeSet, highlightedPathNodes: nodeSet }
    }

    nodeSet.add(inspectedNodeId)

    const incoming = new Map<string, MapEdge[]>()
    for (const edge of edges) {
      const list = incoming.get(edge.toId) ?? []
      list.push(edge)
      incoming.set(edge.toId, list)
      if (edge.fromId === inspectedNodeId) {
        edgeSet.add(edge.id)
        nodeSet.add(edge.toId)
      }
    }

    const queue = [inspectedNodeId]
    const visited = new Set<string>([inspectedNodeId])
    while (queue.length > 0) {
      const current = queue.shift()!
      for (const edge of incoming.get(current) ?? []) {
        edgeSet.add(edge.id)
        nodeSet.add(edge.fromId)
        if (!visited.has(edge.fromId)) {
          visited.add(edge.fromId)
          queue.push(edge.fromId)
        }
      }
    }

    return { highlightedPathEdges: edgeSet, highlightedPathNodes: nodeSet }
  }, [isFullscreen, inspectedNodeId, edges])

  const getRelativeCoords = (clientX: number, clientY: number) => {
    const rect = containerRef.current?.getBoundingClientRect()
    if (!rect) return { x: 0, y: 0 }
    return {
      x: (clientX - rect.left + (containerRef.current?.scrollLeft ?? 0)) / zoom,
      y: (clientY - rect.top + (containerRef.current?.scrollTop ?? 0)) / zoom,
    }
  }

  const startCanvasPan = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.button !== 0) return
    const target = event.target as HTMLElement
    if (target.closest("[data-map-node]") || target.closest("button") || target.closest("g.pointer-events-auto")) return
    const el = containerRef.current
    if (!el) return
    event.preventDefault()
    const startX = event.clientX
    const startY = event.clientY
    const startScrollLeft = el.scrollLeft
    const startScrollTop = el.scrollTop
    didPanRef.current = false
    setIsPanning(true)

    const onMove = (e: PointerEvent) => {
      if (Math.hypot(e.clientX - startX, e.clientY - startY) > 4) {
        didPanRef.current = true
      }
      el.scrollLeft = startScrollLeft - (e.clientX - startX)
      el.scrollTop = startScrollTop - (e.clientY - startY)
    }
    const onUp = () => {
      setIsPanning(false)
      window.removeEventListener("pointermove", onMove)
      window.removeEventListener("pointerup", onUp)
    }
    window.addEventListener("pointermove", onMove)
    window.addEventListener("pointerup", onUp)
  }

  const adjustZoom = (delta: number) => {
    setZoom((prev) => Math.min(1.8, Math.max(0.4, Math.round((prev + delta) * 100) / 100)))
  }

  const startNodeDrag = (node: MapNode, event: ReactPointerEvent<HTMLDivElement>) => {
    if ((event.target as HTMLElement).closest("button")) return
    event.preventDefault()
    const start = getRelativeCoords(event.clientX, event.clientY)
    const offsetX = start.x - node.x
    const offsetY = start.y - node.y
    setDraggingNodeId(node.id)

    const onMove = (e: PointerEvent) => {
      const pt = getRelativeCoords(e.clientX, e.clientY)
      const resolved = resolveCollision(node.id, pt.x - offsetX, pt.y - offsetY, nodes)
      setPositions((prev) => ({
        ...prev,
        [node.id]: resolved,
      }))
    }
    const onUp = () => {
      setDraggingNodeId(null)
      window.removeEventListener("pointermove", onMove)
      window.removeEventListener("pointerup", onUp)
    }
    window.addEventListener("pointermove", onMove)
    window.addEventListener("pointerup", onUp)
  }

  const freezeNodePositions = () => {
    setPositions((prev) => {
      const next = { ...prev }
      for (const n of nodes) {
        if (!next[n.id]) {
          next[n.id] = { x: n.x, y: n.y }
        }
      }
      return next
    })
  }

  const connectNodes = (fromNode: MapNode, toNode: MapNode) => {
    if (fromNode.id === toNode.id) return
    freezeNodePositions()

    // Connecting Início (/) -> Page, Shared Resource, External, or Group
    if (
      fromNode.kind === "root" &&
      (toNode.kind === "page" || toNode.kind === "shared" || toNode.kind === "external" || toNode.kind === "group")
    ) {
      if (toNode.kind === "page") {
        const alreadySection = config.sections.some((s) => s.href === toNode.route)
        if (alreadySection) {
          setStatusNote(`"${toNode.title}" já está ligada à tela Início.`)
          return
        }
        const targetPage = config.pages?.find((p) => p.route === toNode.route)
        const newSection = {
          id: `bloco-${Date.now()}`,
          title: targetPage?.title ?? toNode.title,
          shortTitle: (targetPage?.title ?? toNode.title).slice(0, 14),
          description: targetPage?.description ?? "Descrição da seção.",
          href: toNode.route,
          icon: toNode.iconName ?? "Home",
          partitions: targetPage?.partitions ?? [{ id: "geral", title: "Geral", showTitle: false, layout: "cards" as const, gridColumns: 2 as const }],
          partitionId: "geral",
          items: targetPage?.items ?? [],
        }
        setConfig({ ...config, sections: [...config.sections, newSection] })
        setStatusNote(`Seção conectada: Início → ${newSection.title} (${newSection.href})`)
        return
      }

      const sid = toNode.sharedId || (toNode.kind === "shared" ? toNode.id.replace("shared:", "") : `shared-${Date.now()}`)
      const sharedTemplate = (config.sharedItems ?? []).find((s) => s.id === sid || s.sharedId === sid)
      const targetHref = sharedTemplate?.href || (toNode.route === "/" ? "" : toNode.route) || `/recurso-${Date.now().toString().slice(-4)}`
      const alreadySection = config.sections.some(
        (s) => (s.href && s.href === targetHref) || s.items.some((it) => it.sharedId === sid),
      )
      if (alreadySection) {
        setStatusNote(`"${toNode.title}" já está ligada à tela Início.`)
        return
      }
      const nextSharedItems = sharedTemplate
        ? [...(config.sharedItems ?? [])]
        : [
            ...(config.sharedItems ?? []),
            {
              id: sid,
              sharedId: sid,
              title: toNode.title,
              description: "",
              href: targetHref,
              external: true,
              targetType: "link" as const,
              icon: toNode.iconName ?? "FileText",
              highlighted: toNode.highlighted,
              badge: toNode.badge,
              comingSoon: toNode.comingSoon,
            },
          ]
      const newSection = {
        id: `bloco-${Date.now()}`,
        title: sharedTemplate?.title ?? toNode.title,
        shortTitle: (sharedTemplate?.title ?? toNode.title).slice(0, 14),
        description: sharedTemplate?.description || "Acesso rápido no início.",
        href: targetHref,
        icon: sharedTemplate?.icon ?? toNode.iconName ?? "FileText",
        partitions: [{ id: "geral", title: "Geral", showTitle: false, layout: "cards" as const, gridColumns: 2 as const }],
        partitionId: "geral",
        items: [
          {
            id: `link-${Date.now()}`,
            sharedId: sid,
            title: sharedTemplate?.title ?? toNode.title,
            description: sharedTemplate?.description ?? "",
            href: targetHref,
            external: true,
            targetType: "link" as const,
            icon: sharedTemplate?.icon ?? toNode.iconName ?? "FileText",
            partitionId: "geral",
            comingSoon: sharedTemplate?.comingSoon ?? toNode.comingSoon,
          },
        ],
      }
      setConfig({ ...config, sections: [...config.sections, newSection], sharedItems: nextSharedItems })
      setStatusNote(`Recurso ligado ao Início: ${newSection.title}`)
      return
    }

    // Connecting Page / Filter / Section -> Page, External, Group or Shared Resource
    if (
      (fromNode.kind === "page" || fromNode.kind === "filter" || fromNode.kind === "section") &&
      (toNode.kind === "page" || toNode.kind === "external" || toNode.kind === "group" || toNode.kind === "shared")
    ) {
      const targetSharedId = toNode.sharedId || (toNode.kind === "shared" ? toNode.id.replace("shared:", "") : undefined)

      // Helper to promote a group or external node into a shared system resource if needed
      let resolvedSharedId = targetSharedId
      let nextSharedItems = [...(config.sharedItems ?? [])]
      let nextSections = [...config.sections]
      let nextPages = [...(config.pages ?? [])]

      if (!resolvedSharedId && (toNode.kind === "group" || toNode.kind === "external")) {
        resolvedSharedId = `shared-${Date.now()}`
        let sourceItem: ConfigLink | undefined
        if (toNode.parentPageRoute && toNode.pageItemIndex !== undefined) {
          const origPage = nextPages.find((p) => p.route === toNode.parentPageRoute)
          sourceItem = origPage?.items[toNode.pageItemIndex]
          if (origPage && sourceItem) {
            nextPages = nextPages.map((p) =>
              p.route === origPage.route
                ? {
                    ...p,
                    items: p.items.map((it, idx) =>
                      idx === toNode.pageItemIndex ? { ...it, sharedId: resolvedSharedId } : it,
                    ),
                  }
                : p,
            )
          }
        }
        const sharedEntry: ConfigLink = sourceItem
          ? { ...sourceItem, id: resolvedSharedId, sharedId: resolvedSharedId }
          : {
              id: resolvedSharedId,
              sharedId: resolvedSharedId,
              title: toNode.title,
              description: "",
              href: toNode.route === "/" ? "" : toNode.route,
              external: true,
              targetType: "link",
              icon: toNode.iconName ?? "FileText",
              highlighted: toNode.highlighted,
              badge: toNode.badge,
              comingSoon: toNode.comingSoon,
            }
        nextSharedItems.push(sharedEntry)
      }

      const sharedTemplate = resolvedSharedId
        ? nextSharedItems.find((s) => s.id === resolvedSharedId || s.sharedId === resolvedSharedId)
        : undefined
      const targetPage = toNode.kind === "page" ? nextPages.find((p) => p.route === toNode.route) : undefined

      const newLink: ConfigLink = sharedTemplate
        ? {
            ...sharedTemplate,
            id: `link-${Date.now()}`,
            sharedId: resolvedSharedId,
            partitionId: fromNode.kind === "filter" ? (fromNode.partitionId ?? "geral") : "geral",
            ...(fromNode.kind === "filter" ? { filterValue: fromNode.title } : {}),
          }
        : {
            id: `link-${Date.now()}`,
            title: targetPage?.title ?? toNode.title,
            description: targetPage?.description ?? "",
            href: toNode.route,
            external: toNode.kind !== "page",
            targetType: toNode.kind === "page" ? "page" : "link",
            pageSlug: toNode.route,
            pageTitle: targetPage?.title ?? toNode.title,
            pageDescription: targetPage?.description ?? "",
            icon: toNode.iconName ?? "FileText",
            partitionId: fromNode.kind === "filter" ? (fromNode.partitionId ?? "geral") : "geral",
            ...(fromNode.kind === "filter" ? { filterValue: fromNode.title } : {}),
          }

      if (fromNode.kind === "section" && fromNode.sectionIndex !== undefined) {
        const section = nextSections[fromNode.sectionIndex]
        if (!section) return
        const already = section.items.some(
          (it) => (resolvedSharedId && it.sharedId === resolvedSharedId) || (it.href && it.href === newLink.href),
        )
        if (already) {
          setStatusNote(`"${section.title}" já está ligada a "${toNode.title}".`)
          return
        }
        nextSections[fromNode.sectionIndex] = { ...section, items: [...section.items, newLink] }
        setConfig({ ...config, sections: nextSections, pages: nextPages, sharedItems: nextSharedItems })
        setStatusNote(`Conectado: ${section.title} → ${newLink.title}`)
        return
      }

      const sourceRoute = fromNode.kind === "filter" ? fromNode.parentPageRoute : fromNode.route
      const sourcePage = nextPages.find((p) => p.route === sourceRoute)
      if (!sourcePage) return
      const already = sourcePage.items.some(
        (it) =>
          ((resolvedSharedId && it.sharedId === resolvedSharedId) || (it.href && it.href === newLink.href)) &&
          (fromNode.kind !== "filter" || it.filterValue === fromNode.title),
      )
      if (already) {
        setStatusNote(`"${sourcePage.title}" já possui ligação para "${toNode.title}".`)
        return
      }

      nextPages = nextPages.map((p) =>
        p.route === sourcePage.route ? { ...p, items: [...p.items, newLink] } : p,
      )
      setConfig({ ...config, sections: nextSections, pages: nextPages, sharedItems: nextSharedItems })
      setStatusNote(
        resolvedSharedId
          ? `Recurso compartilhado ligado: ${sourcePage.title} → ${newLink.title}`
          : `Rota conectada: ${sourcePage.title} → ${newLink.title}`,
      )
      return
    }

    setStatusNote("Selecione um destino válido destacado em verde no mapa.")
  }

  const canConnectNodes = (fromNode: MapNode | undefined, toNode: MapNode): boolean => {
    if (!fromNode || fromNode.id === toNode.id) return false
    if (fromNode.kind === "root") {
      return toNode.kind === "page" || toNode.kind === "shared" || toNode.kind === "external" || toNode.kind === "group"
    }
    if (fromNode.kind === "section" || fromNode.kind === "page" || fromNode.kind === "filter") {
      return (
        toNode.kind === "page" ||
        toNode.kind === "external" ||
        toNode.kind === "group" ||
        toNode.kind === "shared"
      )
    }
    return false
  }

  const startConnection = (node: MapNode, event: ReactPointerEvent<HTMLButtonElement>) => {
    event.stopPropagation()
    event.preventDefault()
    const startX = node.x + (node.width ?? NODE_WIDTH)
    const startY = node.y + NODE_HEIGHT / 2
    setConnectingFrom({ nodeId: node.id, x: startX, y: startY })
    setCursorPos({ x: startX + 20, y: startY })

    const onMove = (e: PointerEvent) => {
      setCursorPos(getRelativeCoords(e.clientX, e.clientY))
    }
    const onUp = (e: PointerEvent) => {
      const pt = getRelativeCoords(e.clientX, e.clientY)
      const target = nodes.find(
        (n) =>
          n.id !== node.id &&
          pt.x >= n.x - 16 &&
          pt.x <= n.x + (n.width ?? NODE_WIDTH) + 16 &&
          pt.y >= n.y - 12 &&
          pt.y <= n.y + NODE_HEIGHT + 12,
      )
      if (target) connectNodes(node, target)
      setConnectingFrom(null)
      setCursorPos(null)
      window.removeEventListener("pointermove", onMove)
      window.removeEventListener("pointerup", onUp)
    }
    window.addEventListener("pointermove", onMove)
    window.addEventListener("pointerup", onUp)
  }

  const removeEdge = (edge: MapEdge) => {
    freezeNodePositions()
    if (edge.kind === "root-section" && edge.sectionIndex !== undefined) {
      const sec = config.sections[edge.sectionIndex]
      if (!sec) return
      onDeletePage(sec.href, sec.title)
      setSelectedEdgeId(null)
    } else if (edge.kind === "section-item" && edge.sectionIndex !== undefined && edge.itemIndex !== undefined) {
      const nextSections = [...config.sections]
      const sec = nextSections[edge.sectionIndex]
      if (!sec) return
      const removedItem = sec.items[edge.itemIndex]
      let nextSharedItems = [...(config.sharedItems ?? [])]
      const isInternalPage = removedItem && (removedItem.targetType ?? (removedItem.external ? "link" : "page")) === "page"
      if (removedItem && !isInternalPage) {
        const sid = removedItem.sharedId || removedItem.id
        if (!nextSharedItems.some((s) => s.id === sid || s.sharedId === sid)) {
          nextSharedItems.push({ ...removedItem, id: sid, sharedId: sid })
        }
        const prevPos = positions[edge.toId] ?? nodeMap.get(edge.toId)
        if (prevPos) {
          setPositions((prev) => ({ ...prev, [`shared:${sid}`]: { x: prevPos.x, y: prevPos.y } }))
        }
      }
      nextSections[edge.sectionIndex] = {
        ...sec,
        items: sec.items.filter((_, idx) => idx !== edge.itemIndex),
      }
      setConfig({ ...config, sections: nextSections, sharedItems: nextSharedItems })
      setSelectedEdgeId(null)
      setStatusNote(`Ligação "${edge.label}" desligada (card mantido no mapa).`)
    } else if (edge.kind === "page-item" && edge.pageRoute && edge.itemIndex !== undefined) {
      const sourcePage = (config.pages ?? []).find((p) => p.route === edge.pageRoute)
      const removedItem = sourcePage?.items[edge.itemIndex]
      let nextSharedItems = [...(config.sharedItems ?? [])]
      if (removedItem && (removedItem.targetType ?? (removedItem.external ? "link" : "page")) !== "page") {
        const sid = removedItem.sharedId || removedItem.id
        if (!nextSharedItems.some((s) => s.id === sid || s.sharedId === sid)) {
          nextSharedItems.push({ ...removedItem, id: sid, sharedId: sid })
        }
        const prevPos = positions[edge.toId] ?? nodeMap.get(edge.toId)
        if (prevPos) {
          setPositions((prev) => ({ ...prev, [`shared:${sid}`]: { x: prevPos.x, y: prevPos.y } }))
        }
      }
      const nextPages = (config.pages ?? []).map((p) =>
        p.route === edge.pageRoute
          ? { ...p, items: p.items.filter((_, idx) => idx !== edge.itemIndex) }
          : p,
      )
      setConfig({ ...config, pages: nextPages, sharedItems: nextSharedItems })
      setSelectedEdgeId(null)
      setStatusNote(`Ligação "${edge.label}" desligada (card mantido no mapa).`)
    }
  }

  const createNewHomeSection = () => {
    const counter = Date.now()
    const slug = `/bloco-${counter.toString().slice(-4)}`
    const newSection = {
      id: `bloco-${counter}`,
      title: "Nova Seção",
      shortTitle: "Nova",
      description: "Descrição da nova seção.",
      href: slug,
      icon: "Home" as const,
      partitions: [{ id: "geral", title: "Geral", showTitle: false, layout: "cards" as const, gridColumns: 2 as const }],
      partitionId: "geral",
      items: [],
    }
    setConfig({ ...config, sections: [...config.sections, newSection] })
    setStatusNote(`Nova seção "${newSection.title}" (${slug}) criada e conectada ao Início.`)
  }

  const createNewConnectedPage = () => {
    const slug = `/nova-pagina-${Date.now().toString().slice(-4)}`
    const newPage: ConfigPage = {
      id: `page-${Date.now()}`,
      route: slug,
      title: "Nova Página",
      description: "Descrição da nova página.",
      eyebrow: "Página",
      partitions: [{ id: "geral", title: "Geral", showTitle: false, layout: "cards", gridColumns: 2 }],
      items: [],
    }
    setConfig({ ...config, pages: [...(config.pages ?? []), newPage] })
    setStatusNote(`Nova página "${slug}" criada no mapa. Arraste uma seta de qualquer seção até ela para conectar!`)
  }

  const createNewSharedResource = () => {
    const id = `shared-${Date.now()}`
    const newShared: ConfigLink = {
      id,
      sharedId: id,
      title: "Recurso do Sistema",
      description: "Item compartilhado acessível por múltiplas páginas.",
      href: "",
      external: true,
      targetType: "link",
      icon: "FileText",
      comingSoon: true,
    }
    setConfig({ ...config, sharedItems: [...(config.sharedItems ?? []), newShared] })
    setStatusNote(`Recurso compartilhado "${newShared.title}" criado. Ligue qualquer página ou seção até ele!`)
  }

  const buildBezier = (x1: number, y1: number, x2: number, y2: number) => {
    const dx = Math.max(60, Math.abs(x2 - x1) * 0.5)
    return `M ${x1} ${y1} C ${x1 + dx} ${y1}, ${x2 - dx} ${y2}, ${x2} ${y2}`
  }

  return (
    <div className={isFullscreen ? "fixed inset-0 z-[90] flex flex-col bg-[#f4f7fb] dark:bg-[#091322]" : "mt-5 space-y-3"}>
      {!isFullscreen && (
      <div className="space-y-2.5 rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs text-slate-600">
            <GitBranch className="size-4 text-[#006B99]" />
            <span>
              Arraste os cards para organizar. Puxe pelo ponto <strong>+</strong> para conectar rotas — os destinos válidos ficam destacados em <strong>verde</strong>.
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={createNewHomeSection}
              className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-bold text-slate-700 hover:border-[#006B99] hover:text-[#006B99]"
            >
              <Plus className="size-3.5" />
              Nova seção no Início
            </button>
            <button
              type="button"
              onClick={createNewConnectedPage}
              className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-bold text-slate-700 hover:border-[#006B99] hover:text-[#006B99]"
            >
              <Plus className="size-3.5" />
              Nova tela no mapa
            </button>
            <button
              type="button"
              onClick={createNewSharedResource}
              className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50/70 px-3 text-xs font-bold text-emerald-800 hover:border-emerald-400 hover:bg-emerald-100/70 dark:border-emerald-700/70 dark:bg-emerald-950/50 dark:text-emerald-300 dark:hover:bg-emerald-900/60"
            >
              <Plus className="size-3.5" />
              Novo recurso compartilhado
            </button>
            <button
              type="button"
              onClick={() => setPositions({})}
              className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-bold text-slate-600 hover:bg-slate-50"
            >
              <RotateCcw className="size-3.5" />
              Organizar nós
            </button>
          </div>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-2">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[11px] text-slate-600">
            <span className="font-bold text-slate-500">Legenda:</span>
            <span className="inline-flex items-center gap-1.5"><span className="size-2.5 rounded-sm bg-[#006B99]" /> Tela</span>
            <span className="inline-flex items-center gap-1.5"><span className="size-2.5 rounded-sm bg-indigo-600" /> Seletor</span>
            <span className="inline-flex items-center gap-1.5"><span className="size-2.5 rounded-sm bg-slate-400" /> Bloco</span>
            <span className="inline-flex items-center gap-1.5"><span className="size-2.5 rounded-sm bg-amber-500" /> Link</span>
            <span className="inline-flex items-center gap-1.5 font-semibold text-emerald-700"><span className="size-2.5 rounded-sm bg-emerald-600" /> Recurso global</span>
          </div>
          <div className="ml-auto flex items-center gap-2">
            <div className="inline-flex items-center rounded-lg border border-slate-200 bg-white p-0.5">
              <button
                type="button"
                onClick={() => adjustZoom(-0.15)}
                title="Diminuir zoom"
                aria-label="Diminuir zoom"
                className="flex size-8 items-center justify-center rounded-md text-slate-600 hover:bg-slate-100"
              >
                <ZoomOut className="size-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setZoom(1)}
                title="Resetar zoom para 100%"
                className="min-w-12 px-1.5 text-center text-xs font-bold text-slate-700 hover:text-[#006B99]"
              >
                {Math.round(zoom * 100)}%
              </button>
              <button
                type="button"
                onClick={() => adjustZoom(0.15)}
                title="Aumentar zoom"
                aria-label="Aumentar zoom"
                className="flex size-8 items-center justify-center rounded-md text-slate-600 hover:bg-slate-100"
              >
                <ZoomIn className="size-3.5" />
              </button>
            </div>
            <button
              type="button"
              onClick={() => setIsFullscreen(true)}
              title="Ver mapa em tela cheia"
              aria-label="Ver mapa em tela cheia"
              className="inline-flex size-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 hover:border-[#006B99] hover:bg-sky-50 hover:text-[#006B99]"
            >
              <Maximize2 className="size-4" />
            </button>
          </div>
        </div>
      </div>
      )}

      {statusNote && !isFullscreen && (
        <div className="flex items-center justify-between rounded-lg border border-sky-200 bg-sky-50 px-3 py-2 text-xs font-medium text-[#13335F]">
          <span className="flex items-center gap-2">
            <Link2 className="size-3.5" />
            {statusNote}
          </span>
          <button type="button" onClick={() => setStatusNote("")} className="text-xs font-bold opacity-70 hover:opacity-100">
            Fechar
          </button>
        </div>
      )}

      <div className={`relative ${isFullscreen ? "flex flex-1 flex-col overflow-hidden" : ""}`}>
      <div
        ref={containerRef}
        onPointerDown={startCanvasPan}
        onWheel={(e) => {
          if (e.ctrlKey || e.metaKey) {
            e.preventDefault()
            adjustZoom(e.deltaY < 0 ? 0.1 : -0.1)
          }
        }}
        onClick={() => {
          if (didPanRef.current) {
            didPanRef.current = false
            return
          }
          setSelectedEdgeId(null)
          setInspectedNodeId(null)
        }}
        className={`relative w-full overflow-auto bg-[#f4f7fb] dark:bg-[#091322] [background-image:radial-gradient(rgba(19,51,95,0.12)_1px,transparent_1px)] dark:[background-image:radial-gradient(rgba(148,163,184,0.16)_1px,transparent_1px)] [background-size:20px_20px] ${
          isFullscreen ? "flex-1" : "rounded-2xl border border-slate-200 shadow-inner dark:border-slate-800"
        } ${isPanning ? "cursor-grabbing" : "cursor-grab"}`}
        style={isFullscreen ? undefined : { height: "calc(100vh - 15rem)", minHeight: 540 }}
      >
        <div style={{ width: Math.round(canvasWidth * zoom), height: Math.round(canvasHeight * zoom) }}>
        <div
          className="relative"
          style={{
            width: canvasWidth,
            height: canvasHeight,
            transform: `scale(${zoom})`,
            transformOrigin: "0 0",
          }}
        >
          <svg
            className="pointer-events-none absolute inset-0 h-full w-full"
            width={canvasWidth}
            height={canvasHeight}
          >
            <defs>
              <marker id="map-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#006B99" />
              </marker>
              <marker id="map-arrow-active" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#13335F" />
              </marker>
            </defs>

            {edges.map((edge) => {
              const from = nodeMap.get(edge.fromId)
              const to = nodeMap.get(edge.toId)
              if (!from || !to) return null
              const x1 = from.x + (from.width ?? NODE_WIDTH)
              const y1 = from.y + NODE_HEIGHT / 2
              const x2 = to.x
              const y2 = to.y + NODE_HEIGHT / 2
              const d = buildBezier(x1, y1, x2, y2)
              const isSelected = selectedEdgeId === edge.id
              const isPathActive = isFullscreen && Boolean(inspectedNodeId)
              const isOnPath = highlightedPathEdges.has(edge.id)
              const isEmphasized = isSelected || hoveredEdgeId === edge.id || (isPathActive && isOnPath)

              return (
                <g
                  key={edge.id}
                  className="pointer-events-auto cursor-pointer"
                  onMouseEnter={() => setHoveredEdgeId(edge.id)}
                  onMouseLeave={() => setHoveredEdgeId((prev) => (prev === edge.id ? null : prev))}
                  onClick={(e) => {
                    e.stopPropagation()
                    setSelectedEdgeId(isSelected ? null : edge.id)
                  }}
                >
                  <path d={d} fill="none" stroke="transparent" strokeWidth={24} />
                  <path
                    d={d}
                    fill="none"
                    stroke={isSelected || hoveredEdgeId === edge.id ? "#13335F" : "#006B99"}
                    strokeOpacity={isEmphasized ? 1 : isPathActive ? 0.14 : 0.45}
                    strokeWidth={isEmphasized ? 3 : isPathActive ? 1.5 : 2}
                  />
                </g>
              )
            })}

            {connectingFrom && cursorPos && (
              <path
                d={buildBezier(connectingFrom.x, connectingFrom.y, cursorPos.x, cursorPos.y)}
                fill="none"
                stroke="#006B99"
                strokeWidth={2.5}
                strokeDasharray="6 4"
                markerEnd="url(#map-arrow)"
              />
            )}
          </svg>

          {edges.map((edge) => {
            const from = nodeMap.get(edge.fromId)
            const to = nodeMap.get(edge.toId)
            if (!from || !to) return null
            const midX = (from.x + (from.width ?? NODE_WIDTH) + to.x) / 2
            const midY = (from.y + NODE_HEIGHT / 2 + to.y + NODE_HEIGHT / 2) / 2
            const isSelected = selectedEdgeId === edge.id
            const isHovered = hoveredEdgeId === edge.id

            if (isSelected) {
              return (
                <button
                  key={`btn-${edge.id}`}
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation()
                    removeEdge(edge)
                  }}
                  style={{ left: midX - 44, top: midY - 15 }}
                  className="absolute z-30 inline-flex h-[30px] items-center gap-1 rounded-full border border-red-200 bg-white px-3 text-[11px] font-bold text-red-600 shadow-md hover:bg-red-50"
                >
                  <Trash2 className="size-3" />
                  Desligar
                </button>
              )
            }

            if (!isHovered) return null

            return (
              <button
                key={`dot-${edge.id}`}
                type="button"
                title={`Selecionar ligação: ${edge.label}`}
                aria-label={`Selecionar ligação ${edge.label}`}
                onMouseEnter={() => setHoveredEdgeId(edge.id)}
                onMouseLeave={() => setHoveredEdgeId((prev) => (prev === edge.id ? null : prev))}
                onClick={(e) => {
                  e.stopPropagation()
                  setSelectedEdgeId(edge.id)
                }}
                style={{ left: midX - 12, top: midY - 12 }}
                className="absolute z-20 flex size-6 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-500 shadow-md transition-transform hover:scale-110 hover:border-red-300 hover:text-red-600"
              >
                <X className="size-3.5" />
              </button>
            )
          })}

          {nodes.map((node) => {
            const Icon = node.kind === "root" ? Monitor : getIcon(node.iconName ?? "FileText")
            const canDrawOut = node.kind === "root" || node.kind === "section" || node.kind === "page" || node.kind === "filter"
            const sourceNode = connectingFrom ? nodeMap.get(connectingFrom.nodeId) : undefined
            const isValidDropTarget = connectingFrom ? canConnectNodes(sourceNode, node) : false
            const isDimmedByDrag = Boolean(connectingFrom && connectingFrom.nodeId !== node.id && !isValidDropTarget)
            const isDragging = draggingNodeId === node.id

            const isDimmedByPath =
              isFullscreen &&
              Boolean(inspectedNodeId) &&
              !connectingFrom &&
              !highlightedPathNodes.has(node.id)

            return (
              <motion.div
                key={node.id}
                data-map-node="true"
                onPointerDown={(e) => startNodeDrag(node, e)}
                style={{ left: node.x, top: node.y, width: node.width ?? NODE_WIDTH, height: NODE_HEIGHT }}
                  className={`group absolute select-none rounded-xl border p-3 shadow-sm transition-all ${
                    isDimmedByPath ? "opacity-40" : ""
                  } ${
                    node.kind === "shared"
                      ? "border-emerald-300 bg-emerald-50/75 dark:border-emerald-700/70 dark:bg-emerald-950/55"
                      : node.comingSoon
                        ? "bg-slate-50/90 opacity-80 dark:border-slate-800 dark:bg-slate-900/80 dark:opacity-75"
                        : node.highlighted
                          ? "border-[#006B99]/50 bg-sky-50/70 dark:border-sky-500/50 dark:bg-sky-950/50"
                          : "bg-white dark:bg-[#0F1E34]"
                  } ${
                    isDragging
                      ? "z-30 cursor-grabbing border-[#006B99] shadow-xl ring-2 ring-sky-200 dark:ring-sky-800"
                      : isValidDropTarget
                        ? "z-20 cursor-pointer border-emerald-500 ring-2 ring-emerald-300 shadow-md dark:ring-emerald-700"
                        : isDimmedByDrag
                          ? "z-10 opacity-40"
                          : node.highlighted && !node.comingSoon
                            ? "z-10 cursor-grab hover:border-[#006B99] hover:shadow-md"
                            : "z-10 cursor-grab border-slate-200 hover:border-[#006B99] hover:shadow-md dark:border-slate-700/80"
                  }`}
              >
                {isValidDropTarget && (
                  <span
                    aria-hidden="true"
                    className="absolute -left-2 top-1/2 size-3.5 -translate-y-1/2 scale-125 rounded-full border-2 border-white bg-emerald-500 shadow ring-2 ring-emerald-200"
                  />
                )}

                <div className="flex h-full items-center gap-2.5">
                  <div
                    className={`flex size-9 shrink-0 items-center justify-center rounded-lg ${
                      node.kind === "root"
                        ? "bg-[#13335F] text-white"
                        : node.kind === "section" || node.kind === "page"
                          ? "bg-sky-50 text-[#006B99] dark:bg-sky-950/70 dark:text-sky-300"
                          : node.kind === "shared"
                            ? "bg-emerald-600 text-white"
                            : node.kind === "filter"
                              ? "bg-indigo-50 text-indigo-700 dark:bg-indigo-950/70 dark:text-indigo-300"
                              : node.kind === "external"
                                ? "bg-amber-50 text-amber-700 dark:bg-amber-950/70 dark:text-amber-300"
                                : "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300"
                    }`}
                  >
                    <Icon className="size-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1">
                      <p className="truncate text-xs font-bold text-slate-900 dark:text-slate-100">{node.title}</p>
                      {node.kind === "shared" ? (
                        <span className="shrink-0 rounded-full bg-emerald-100 px-1.5 py-0.5 text-[9px] font-semibold text-emerald-800 dark:bg-emerald-900/60 dark:text-emerald-300">
                          Sistema
                        </span>
                      ) : node.comingSoon ? (
                        <span className="shrink-0 rounded-full bg-slate-200/80 px-1.5 py-0.5 text-[9px] font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                          Em breve
                        </span>
                      ) : node.highlighted ? (
                        <span className="shrink-0 rounded-full bg-sky-100 px-1.5 py-0.5 text-[9px] font-semibold text-[#006B99] dark:bg-sky-900/60 dark:text-sky-300">
                          {node.badge || "Destaque"}
                        </span>
                      ) : null}
                    </div>
                    {(() => {
                      const sub =
                        node.kind === "external" || node.kind === "shared"
                          ? node.filterValue || ""
                          : node.filterSummary || (node.filterValue ? `[${node.filterValue}] ${node.subtitle}` : node.subtitle)
                      if (!sub) return null
                      return <p className="truncate text-[10px] text-slate-500 dark:text-slate-400">{sub}</p>
                    })()}
                  </div>
                  <div className="flex shrink-0 items-center gap-1">
                    {isFullscreen ? (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation()
                          setInspectedNodeId((prev) => (prev === node.id ? null : node.id))
                        }}
                        title={`Visualizar ${node.title}`}
                        aria-label={`Visualizar ${node.title}`}
                        className={`flex size-7 shrink-0 items-center justify-center rounded-md border transition-colors ${
                          inspectedNodeId === node.id
                            ? "border-[#006B99] bg-sky-50 text-[#006B99]"
                            : "border-slate-200 text-slate-500 hover:border-[#006B99] hover:bg-sky-50 hover:text-[#006B99]"
                        }`}
                      >
                        <Eye className="size-3.5" />
                      </button>
                    ) : (
                      node.kind !== "external" && (
                        <button
                          type="button"
                          onClick={() => {
                            if (onEditInPlace) {
                              onEditInPlace({
                                route: node.route,
                                parentPageRoute: node.parentPageRoute,
                                pageItemIndex: node.pageItemIndex,
                              })
                            } else {
                              onSelectPage(node.route)
                            }
                          }}
                          title={`Editar ${node.title}`}
                          aria-label={`Editar ${node.title}`}
                          className="flex size-7 shrink-0 items-center justify-center rounded-md border border-slate-200 text-slate-500 hover:border-[#006B99] hover:bg-sky-50 hover:text-[#006B99]"
                        >
                          <Pencil className="size-3.5" />
                        </button>
                      )
                    )}
                    {node.kind === "external" && (
                      <ExternalLink className="size-3.5 shrink-0 text-slate-400" />
                    )}
                    {(node.kind === "section" || node.kind === "page") && (
                      <button
                        type="button"
                        onClick={() => onDeletePage(node.route, node.title)}
                        title={`Excluir ${node.title}`}
                        aria-label={`Excluir ${node.title}`}
                        className="flex size-7 shrink-0 items-center justify-center rounded-md border border-slate-200 text-slate-400 hover:border-red-200 hover:bg-red-50 hover:text-red-600"
                      >
                        <Trash2 className="size-3.5" />
                      </button>
                    )}
                    {(node.kind === "external" || node.kind === "group") && node.parentPageRoute && node.pageItemIndex !== undefined && (
                      <button
                        type="button"
                        onClick={() => {
                          freezeNodePositions()
                          const nextPages = (config.pages ?? []).map((p) =>
                            p.route === node.parentPageRoute
                              ? { ...p, items: p.items.filter((_, idx) => idx !== node.pageItemIndex) }
                              : p,
                          )
                          setConfig({ ...config, pages: nextPages })
                          setStatusNote(`Botão "${node.title}" removido da página.`)
                        }}
                        title={`Excluir ${node.title}`}
                        aria-label={`Excluir ${node.title}`}
                        className="flex size-7 shrink-0 items-center justify-center rounded-md border border-slate-200 text-slate-400 hover:border-red-200 hover:bg-red-50 hover:text-red-600"
                      >
                        <Trash2 className="size-3.5" />
                      </button>
                    )}
                    {node.kind === "shared" && node.sharedId && (
                      <button
                        type="button"
                        onClick={() => {
                          freezeNodePositions()
                          const sid = node.sharedId
                          setConfig({
                            ...config,
                            sharedItems: (config.sharedItems ?? []).filter((s) => s.id !== sid && s.sharedId !== sid),
                            sections: config.sections.map((sec) => ({
                              ...sec,
                              items: sec.items.filter((it) => it.sharedId !== sid),
                            })),
                            pages: (config.pages ?? []).map((pg) => ({
                              ...pg,
                              items: pg.items.filter((it) => it.sharedId !== sid),
                            })),
                          })
                          setStatusNote(`Recurso compartilhado "${node.title}" removido do sistema.`)
                        }}
                        title={`Excluir recurso ${node.title}`}
                        aria-label={`Excluir recurso ${node.title}`}
                        className="flex size-7 shrink-0 items-center justify-center rounded-md border border-slate-200 text-slate-400 hover:border-red-200 hover:bg-red-50 hover:text-red-600"
                      >
                        <Trash2 className="size-3.5" />
                      </button>
                    )}
                  </div>
                </div>

                {canDrawOut && (
                  <button
                    type="button"
                    onPointerDown={(e) => startConnection(node, e)}
                    title="Arraste para ligar a outra tela"
                    aria-label={`Ligar ${node.title} a outra tela`}
                    className="absolute -right-2.5 top-1/2 flex size-5 -translate-y-1/2 cursor-crosshair items-center justify-center rounded-full border-2 border-white bg-[#006B99] text-white shadow transition-transform hover:scale-125"
                  >
                    <Plus className="size-3" />
                  </button>
                )}
              </motion.div>
            )
          })}
        </div>
        </div>
      </div>

      {/* Sidebar flutuante da direita (apenas em tela cheia) */}
      {isFullscreen && (
      <aside
        onPointerDown={(e) => e.stopPropagation()}
        aria-label="Ações do mapa"
        className={`fixed right-4 top-1/2 z-[95] -translate-y-1/2 rounded-2xl border border-slate-200/90 bg-white/95 shadow-2xl backdrop-blur-md transition-all dark:border-slate-700 dark:bg-[#0F1E34]/95 ${
          actionsSidebarOpen ? "w-56 p-3" : "w-auto p-1.5"
        }`}
      >
        {actionsSidebarOpen ? (
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-2 dark:border-slate-800">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Ações do mapa
              </span>
              <button
                type="button"
                onClick={() => setActionsSidebarOpen(false)}
                title="Recolher ações"
                aria-label="Recolher ações do mapa"
                className="flex size-6 items-center justify-center rounded-md text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800"
              >
                <ChevronRight className="size-3.5" />
              </button>
            </div>

            <button
              type="button"
              onClick={createNewHomeSection}
              className="flex min-h-9 w-full items-center gap-2 rounded-lg border border-slate-200 bg-white px-2.5 text-left text-xs font-bold text-slate-700 hover:border-[#006B99] hover:text-[#006B99] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
            >
              <Plus className="size-3.5 shrink-0" />
              <span>Nova seção no Início</span>
            </button>
            <button
              type="button"
              onClick={createNewConnectedPage}
              className="flex min-h-9 w-full items-center gap-2 rounded-lg border border-slate-200 bg-white px-2.5 text-left text-xs font-bold text-slate-700 hover:border-[#006B99] hover:text-[#006B99] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
            >
              <Plus className="size-3.5 shrink-0" />
              <span>Nova tela no mapa</span>
            </button>
            <button
              type="button"
              onClick={createNewSharedResource}
              className="flex min-h-9 w-full items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50/70 px-2.5 text-left text-xs font-bold text-emerald-800 hover:border-emerald-400 hover:bg-emerald-100/70 dark:border-emerald-700/70 dark:bg-emerald-950/50 dark:text-emerald-300 dark:hover:bg-emerald-900/60"
            >
              <Plus className="size-3.5 shrink-0" />
              <span>Novo recurso global</span>
            </button>
            <button
              type="button"
              onClick={() => setPositions({})}
              className="flex min-h-9 w-full items-center gap-2 rounded-lg border border-slate-200 bg-white px-2.5 text-left text-xs font-bold text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
            >
              <RotateCcw className="size-3.5 shrink-0" />
              <span>Organizar nós</span>
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setActionsSidebarOpen(true)}
            title="Expandir ações do mapa"
            aria-label="Expandir ações do mapa"
            className="flex size-9 items-center justify-center rounded-xl text-slate-600 hover:bg-slate-100 hover:text-[#006B99] dark:text-slate-300 dark:hover:bg-slate-800"
          >
            <Plus className="size-4" />
          </button>
        )}
      </aside>
      )}
      </div>

      <AnimatePresence>
        {isFullscreen && inspectedNode && (() => {
          const InspectedIcon = inspectedNode.kind === "root" ? Monitor : getIcon(inspectedNode.iconName ?? "FileText")
          const typeMeta =
            inspectedNode.kind === "root"
              ? { label: "Início", cls: "bg-[#13335F]/10 text-[#13335F]" }
              : inspectedNode.kind === "section" || inspectedNode.kind === "page"
                ? { label: "Tela", cls: "bg-sky-100 text-[#006B99]" }
                : inspectedNode.kind === "filter"
                  ? { label: "Seletor", cls: "bg-indigo-100 text-indigo-700" }
                  : inspectedNode.kind === "group"
                    ? { label: "Bloco", cls: "bg-slate-200 text-slate-700" }
                    : inspectedNode.kind === "shared"
                      ? { label: "Recurso global", cls: "bg-emerald-100 text-emerald-800" }
                      : { label: "Link", cls: "bg-amber-100 text-amber-800" }

          const sectionObj = inspectedNode.kind === "section" ? config.sections[inspectedNode.sectionIndex ?? -1] : undefined
          const pageObj = inspectedNode.kind === "page" ? config.pages?.find((p) => p.route === inspectedNode.route) : undefined
          const itemObj =
            inspectedNode.parentPageRoute && inspectedNode.pageItemIndex !== undefined
              ? config.pages?.find((p) => p.route === inspectedNode.parentPageRoute)?.items[inspectedNode.pageItemIndex]
              : inspectedNode.kind === "shared"
                ? config.sharedItems?.find((s) => s.id === inspectedNode.sharedId || s.sharedId === inspectedNode.sharedId)
                : undefined

          const description = sectionObj?.description || pageObj?.description || itemObj?.description || ""
          const canEdit =
            inspectedNode.kind === "root" ||
            inspectedNode.kind === "section" ||
            inspectedNode.kind === "page" ||
            inspectedNode.kind === "filter" ||
            Boolean(inspectedNode.parentPageRoute && inspectedNode.pageItemIndex !== undefined)

          return (
            <motion.aside
              key={inspectedNode.id}
              initial={{ opacity: 0, x: -20, y: "-50%" }}
              animate={{ opacity: 1, x: 0, y: "-50%" }}
              exit={{ opacity: 0, x: -20, y: "-50%" }}
              transition={{ type: "spring", stiffness: 360, damping: 30 }}
              aria-label={`Detalhes de ${inspectedNode.title}`}
              className="fixed left-4 top-1/2 z-[96] flex max-h-[calc(100vh-8rem)] w-80 max-w-[calc(100vw-2rem)] flex-col overflow-hidden rounded-2xl border border-slate-200/90 bg-white/95 shadow-2xl backdrop-blur-md dark:border-slate-700 dark:bg-[#0F1E34]/95"
            >
              <div className="flex items-start justify-between gap-2 border-b border-slate-100 p-4">
                <div className="flex min-w-0 items-start gap-2.5">
                  <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-700">
                    <InspectedIcon className="size-4" />
                  </div>
                  <div className="min-w-0">
                    <span className={`inline-block rounded-full px-2 py-0.5 text-[10px] font-bold ${typeMeta.cls}`}>
                      {typeMeta.label}
                    </span>
                    <h3 className="mt-1 text-sm font-bold leading-snug text-slate-900">{inspectedNode.title}</h3>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setInspectedNodeId(null)}
                  aria-label="Fechar visualização"
                  className="flex size-7 shrink-0 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                >
                  <X className="size-4" />
                </button>
              </div>

              <div className="space-y-3 overflow-y-auto p-4 text-xs">
                {(inspectedNode.comingSoon || inspectedNode.highlighted) && (
                  <div className="flex flex-wrap gap-1.5">
                    {inspectedNode.comingSoon && (
                      <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600">
                        Em breve
                      </span>
                    )}
                    {inspectedNode.highlighted && !inspectedNode.comingSoon && (
                      <span className="rounded-full bg-sky-100 px-2.5 py-0.5 text-[11px] font-semibold text-[#006B99]">
                        {inspectedNode.badge || "Destaque"}
                      </span>
                    )}
                  </div>
                )}

                {description && (
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Descrição</p>
                    <p className="mt-1 leading-relaxed text-slate-600">{description}</p>
                  </div>
                )}

                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    {inspectedNode.kind === "external" || inspectedNode.kind === "shared" ? "Destino" : "Rota"}
                  </p>
                  <p className="mt-0.5 break-all rounded-lg bg-slate-50 px-2.5 py-1.5 font-mono text-[11px] text-slate-700">
                    {itemObj?.href || inspectedNode.route || "Sem link"}
                  </p>
                </div>

                {inspectedNode.filterValue && (
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Aba vinculada</p>
                    <p className="mt-1 inline-block rounded-full bg-indigo-50 px-2.5 py-0.5 text-[11px] font-semibold text-indigo-700">
                      {inspectedNode.filterValue}
                    </p>
                  </div>
                )}

                {pageObj && pageObj.partitions.length > 0 && (
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      Partições ({pageObj.partitions.length})
                    </p>
                    <ul className="mt-1 space-y-1">
                      {pageObj.partitions.map((pt) => (
                        <li key={pt.id} className="rounded-lg border border-slate-100 bg-slate-50/60 px-2.5 py-1.5 text-[11px] text-slate-700 dark:border-slate-800 dark:bg-slate-800/60 dark:text-slate-200">
                          <span className="font-semibold">{pt.title}</span>
                          {pt.filterOptions && pt.filterOptions.length > 0 && (
                            <span className="mt-0.5 block text-[10px] text-indigo-600">
                              {pt.filterLabel || "Abas"}: {pt.filterOptions.join(" · ")}
                            </span>
                          )}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {itemObj?.subLinks && itemObj.subLinks.length > 0 && (
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      Botões internos ({itemObj.subLinks.length})
                    </p>
                    <ul className="mt-1 space-y-1">
                      {itemObj.subLinks.map((sub) => (
                        <li key={sub.id} className="flex items-center justify-between gap-2 rounded-lg border border-slate-100 bg-slate-50/60 px-2.5 py-1.5 text-[11px] text-slate-700 dark:border-slate-800 dark:bg-slate-800/60 dark:text-slate-200">
                          <span className="truncate font-medium">{sub.label}</span>
                          {(sub.comingSoon || !sub.href) && (
                            <span className="shrink-0 rounded-full bg-slate-200 px-1.5 py-0.5 text-[9px] text-slate-600">Em breve</span>
                          )}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              {(canEdit || inspectedNode.kind === "root" || inspectedNode.kind === "section" || inspectedNode.kind === "page") && (
                <div className="space-y-2 border-t border-slate-100 p-3 dark:border-slate-800">
                  {(inspectedNode.kind === "root" || inspectedNode.kind === "section" || inspectedNode.kind === "page") && (
                    <button
                      type="button"
                      onClick={() =>
                        setPreviewTarget({
                          kind: inspectedNode.kind as "root" | "section" | "page",
                          route: inspectedNode.route,
                          title: inspectedNode.title,
                          sectionIndex: inspectedNode.sectionIndex,
                        })
                      }
                      className="inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-xl border border-[#006B99]/40 bg-sky-50 px-4 text-xs font-bold text-[#006B99] hover:bg-sky-100 dark:border-sky-500/40 dark:bg-sky-950/40 dark:text-sky-300"
                    >
                      <Monitor className="size-3.5" />
                      Pré-visualizar tela
                    </button>
                  )}
                  {canEdit && (
                    <button
                      type="button"
                      onClick={() => {
                        if (isFullscreen && onEditInPlace) {
                          onEditInPlace({
                            route: inspectedNode.route,
                            parentPageRoute: inspectedNode.parentPageRoute,
                            pageItemIndex: inspectedNode.pageItemIndex,
                          })
                        } else {
                          onSelectPage(inspectedNode.route)
                        }
                      }}
                      className="inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-xl bg-[#13335F] px-4 text-xs font-bold text-white shadow-sm hover:opacity-90"
                    >
                      <Pencil className="size-3.5" />
                      Editar elemento
                    </button>
                  )}
                </div>
              )}
            </motion.aside>
          )
        })()}
      </AnimatePresence>

      {isFullscreen && (
        <div className="fixed bottom-5 left-1/2 z-[95] flex max-w-[calc(100vw-2rem)] -translate-x-1/2 flex-wrap items-center justify-center gap-x-4 gap-y-2 rounded-full border border-slate-200/90 bg-white/90 px-5 py-2.5 shadow-xl backdrop-blur-md dark:border-slate-700 dark:bg-[#0F1E34]/95">
          <div className="flex flex-wrap items-center gap-x-3.5 gap-y-1 text-[11px] text-slate-700 dark:text-slate-200">
            <span className="inline-flex items-center gap-1.5 font-medium"><span className="size-2.5 rounded-sm bg-[#006B99]" /> Tela</span>
            <span className="inline-flex items-center gap-1.5 font-medium"><span className="size-2.5 rounded-sm bg-indigo-600" /> Seletor</span>
            <span className="inline-flex items-center gap-1.5 font-medium"><span className="size-2.5 rounded-sm bg-slate-400" /> Bloco</span>
            <span className="inline-flex items-center gap-1.5 font-medium"><span className="size-2.5 rounded-sm bg-amber-500" /> Link</span>
            <span className="inline-flex items-center gap-1.5 font-semibold text-emerald-700"><span className="size-2.5 rounded-sm bg-emerald-600" /> Recurso global</span>
          </div>
          <span className="h-4 w-px bg-slate-200" aria-hidden="true" />
          <div className="inline-flex items-center gap-1">
            <button
              type="button"
              onClick={() => adjustZoom(-0.15)}
              title="Diminuir zoom"
              aria-label="Diminuir zoom"
              className="flex size-7 items-center justify-center rounded-full text-slate-600 hover:bg-slate-100"
            >
              <ZoomOut className="size-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setZoom(1)}
              title="Resetar zoom para 100%"
              className="min-w-10 text-center text-[11px] font-bold text-slate-700 hover:text-[#006B99]"
            >
              {Math.round(zoom * 100)}%
            </button>
            <button
              type="button"
              onClick={() => adjustZoom(0.15)}
              title="Aumentar zoom"
              aria-label="Aumentar zoom"
              className="flex size-7 items-center justify-center rounded-full text-slate-600 hover:bg-slate-100"
            >
              <ZoomIn className="size-3.5" />
            </button>
          </div>
          <span className="h-4 w-px bg-slate-200" aria-hidden="true" />
          <button
            type="button"
            onClick={() => setIsFullscreen(false)}
            title="Fechar tela cheia (Esc)"
            className="inline-flex items-center gap-1.5 rounded-full bg-[#13335F] px-3.5 py-1.5 text-xs font-bold text-white shadow-sm hover:opacity-90"
          >
            <Minimize2 className="size-3.5" />
            Fechar tela cheia
          </button>
        </div>
      )}

      <AnimatePresence>
        {previewTarget && (
          <MapScreenPreview
            target={previewTarget}
            config={config}
            onClose={() => setPreviewTarget(null)}
            onEdit={() => {
              const target = previewTarget
              setPreviewTarget(null)
              if (isFullscreen && onEditInPlace) {
                onEditInPlace({ route: target.route })
              } else {
                setIsFullscreen(false)
                onSelectPage(target.route)
              }
            }}
          />
        )}
      </AnimatePresence>
    </div>
  )
}
