"use client"

import Link from "next/link"
import { ArrowLeft } from "lucide-react"
import { useSiteConfig } from "@/components/site-config-provider"
import { PageHeader } from "@/components/ui-kit/page-header"
import { PartitionedLinks } from "@/components/ui-kit/partitioned-links"
import type { ConfigLink } from "@/lib/site-config"

interface DynamicRoutePageProps {
  route: string
}

export function DynamicRoutePage({ route }: DynamicRoutePageProps) {
  const { config, isLoading } = useSiteConfig()

  const section = config.sections.find((s) => s.href === route)
  if (section) {
    const defaultCols = section.items.length === 2 || section.items.length === 4 ? 2 : 3
    const items: ConfigLink[] = section.items.map((item) => ({
      ...item,
      description: item.description ?? "",
      external: Boolean(item.external),
      targetType: item.targetType ?? (item.external ? "link" : "page"),
      partitionId: item.partitionId ?? "geral",
    }))

    return (
      <div>
        <PageHeader
          breadcrumbs={[
            { title: "Início", href: "/" },
            { title: section.shortTitle || section.title, href: section.href },
          ]}
          eyebrow="Área de atuação"
          title={section.title}
          description={section.description}
        />

        <PartitionedLinks
          partitions={section.partitions}
          items={items}
          defaultCols={defaultCols}
        />
      </div>
    )
  }

  const page = config.pages?.find(
    (p) => p.route === route || (route.startsWith("/pagina/") && p.route === route.slice("/pagina/".length)),
  )

  if (page) {
    const parentSection = config.sections.find((s) =>
      s.items.some((item) => item.href === page.route || item.pageSlug === page.route),
    )

    const breadcrumbs = parentSection
      ? [
          { title: "Início", href: "/" },
          { title: parentSection.shortTitle || parentSection.title, href: parentSection.href },
          { title: page.title, href: page.route },
        ]
      : [
          { title: "Início", href: "/" },
          { title: page.title, href: page.route },
        ]

    return (
      <div>
        <PageHeader
          breadcrumbs={breadcrumbs}
          eyebrow={page.eyebrow || parentSection?.title || "Página"}
          title={page.title}
          description={page.description}
        />

        <PartitionedLinks
          partitions={page.partitions}
          items={page.items}
          defaultCols={2}
        />
      </div>
    )
  }

  if (isLoading) {
    return (
      <div className="mx-auto max-w-4xl space-y-4 py-8">
        <div className="h-6 w-48 animate-pulse rounded-lg bg-muted" />
        <div className="h-10 w-80 animate-pulse rounded-xl bg-muted" />
        <div className="grid gap-4 pt-4 sm:grid-cols-2">
          <div className="h-28 animate-pulse rounded-2xl bg-muted" />
          <div className="h-28 animate-pulse rounded-2xl bg-muted" />
        </div>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-xl py-16 text-center">
      <h1 className="text-2xl font-bold text-foreground">Página não encontrada</h1>
      <p className="mt-2 text-base text-muted-foreground">
        A rota <code className="rounded bg-muted px-1.5 py-0.5 text-sm">{route}</code> não está configurada no banco de dados.
      </p>
      <Link
        href="/"
        className="mt-6 inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground hover:opacity-90"
      >
        <ArrowLeft className="size-4" />
        Voltar ao início
      </Link>
    </div>
  )
}
