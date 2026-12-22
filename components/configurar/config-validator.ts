import type { SiteConfig } from "@/lib/site-config"

export type ConfigIssue = {
  id: string
  level: "warning" | "error"
  scope: string
  message: string
  route: string
}

export function validateSiteConfig(config: SiteConfig): ConfigIssue[] {
  const issues: ConfigIssue[] = []
  const knownRoutes = new Set<string>(["/", "/login", "/configurar"])
  for (const s of config.sections) {
    if (s.href) knownRoutes.add(s.href)
  }
  for (const p of config.pages ?? []) {
    if (p.route) knownRoutes.add(p.route)
  }

  for (const section of config.sections) {
    if (!section.title.trim()) {
      issues.push({
        id: `sec-title:${section.id}`,
        level: "error",
        scope: `Seção ${section.href || section.id}`,
        message: "Seção sem título.",
        route: section.href || "/",
      })
    }
    if (!section.href.trim().startsWith("/")) {
      issues.push({
        id: `sec-href:${section.id}`,
        level: "error",
        scope: `Seção "${section.title || section.id}"`,
        message: "Rota da seção deve começar com '/'.",
        route: "/",
      })
    }

    for (const item of section.items) {
      const hasSubLinks = Boolean(item.subLinks && item.subLinks.length > 0)
      const isPage = (item.targetType ?? (item.external ? "link" : "page")) === "page"

      if (!item.comingSoon && !hasSubLinks && !item.href?.trim()) {
        issues.push({
          id: `sec-item-empty:${section.id}:${item.id}`,
          level: "warning",
          scope: `${section.shortTitle || section.title} › "${item.title}"`,
          message: "Botão ativo sem link de destino (marque 'Em breve' ou preencha a URL).",
          route: section.href,
        })
      } else if (isPage && item.href?.trim() && !knownRoutes.has(item.href.trim())) {
        issues.push({
          id: `sec-item-route:${section.id}:${item.id}`,
          level: "warning",
          scope: `${section.shortTitle || section.title} › "${item.title}"`,
          message: `Página interna "${item.href}" ainda não possui configuração cadastrada.`,
          route: section.href,
        })
      }
    }
  }

  for (const page of config.pages ?? []) {
    for (const pt of page.partitions ?? []) {
      if (pt.filterOptions && pt.filterOptions.some((opt) => !opt.trim())) {
        issues.push({
          id: `pt-opt:${page.route}:${pt.id}`,
          level: "warning",
          scope: `${page.title} › Partição "${pt.title}"`,
          message: "Seletor de abas possui opção em branco.",
          route: page.route,
        })
      }
    }

    for (const item of page.items) {
      const hasSubLinks = Boolean(item.subLinks && item.subLinks.length > 0)
      const isPage = (item.targetType ?? (item.external ? "link" : "page")) === "page"

      if (!item.comingSoon && !hasSubLinks && !item.href?.trim()) {
        issues.push({
          id: `page-item-empty:${page.route}:${item.id}`,
          level: "warning",
          scope: `${page.title} › "${item.title}"`,
          message: "Botão ativo sem link de destino (marque 'Em breve' ou preencha a URL).",
          route: page.route,
        })
      } else if (isPage && item.href?.trim() && !knownRoutes.has(item.href.trim())) {
        issues.push({
          id: `page-item-route:${page.route}:${item.id}`,
          level: "warning",
          scope: `${page.title} › "${item.title}"`,
          message: `Rota interna "${item.href}" não encontrada.`,
          route: page.route,
        })
      }

      if (hasSubLinks) {
        for (const sub of item.subLinks!) {
          if (!sub.comingSoon && !sub.href?.trim()) {
            issues.push({
              id: `sub-empty:${page.route}:${item.id}:${sub.id}`,
              level: "warning",
              scope: `${page.title} › "${item.title}" › "${sub.label}"`,
              message: "Sub-botão ativo sem URL (marque 'Em breve' ou informe o link).",
              route: page.route,
            })
          }
        }
      }
    }
  }

  return issues
}
