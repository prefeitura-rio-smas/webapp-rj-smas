import { notFound } from "next/navigation"
import { getAuthDb } from "@/lib/auth-db"
import { getIcon } from "@/lib/icon-map"
import type { ConfigLink, SiteConfig } from "@/lib/site-config"

type PageProps = {
  params: Promise<{ slug: string }>
}

export default async function ConfiguredPage({ params }: PageProps) {
  const { slug } = await params
  const row = getAuthDb().prepare("SELECT value FROM site_config WHERE key = 'site'").get() as { value: string } | undefined
  const config = row ? JSON.parse(row.value) as SiteConfig : null
  const item = config?.sections
    .flatMap((section) => section.items)
    .find((link) => (link.pageSlug ?? link.id) === slug) as ConfigLink | undefined

  if (!item || (item.targetType ?? (item.external ? "link" : "page")) !== "page") notFound()

  const Icon = getIcon(item.icon)

  return (
    <main>
      <section
        className="rounded-3xl p-8 text-white shadow-sm"
        style={{ backgroundColor: config?.primaryColor ?? "#13335F" }}
      >
        <div className="flex items-center gap-4">
          <div className="flex size-12 items-center justify-center rounded-xl bg-white/15">
            <Icon className="size-6" />
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-white/70">Pagina configurada</p>
            <h1 className="mt-1 text-3xl font-bold">{item.pageTitle ?? item.title}</h1>
          </div>
        </div>
      </section>
      <section className="mt-6 rounded-2xl border border-border bg-card p-6">
        <p className="text-muted-foreground">{item.pageDescription ?? item.description ?? "Conteudo desta pagina."}</p>
      </section>
    </main>
  )
}
