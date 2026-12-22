import type { Metadata } from "next"
import { getAuthDb } from "@/lib/auth-db"
import type { SiteConfig } from "@/lib/site-config"
import { DynamicRoutePage } from "@/components/pages/dynamic-route-page"

type PageProps = {
  params: Promise<{ slug: string[] }>
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params
  const route = `/${slug.join("/")}`

  try {
    const row = getAuthDb()
      .prepare("SELECT value FROM site_config WHERE key = 'site'")
      .get() as { value: string } | undefined

    if (row) {
      const config = JSON.parse(row.value) as SiteConfig
      const section = config.sections.find((s) => s.href === route)
      if (section) return { title: section.title }
      const page = config.pages?.find((p) => p.route === route)
      if (page) return { title: page.title }
    }
  } catch {
    // Fallback title if DB is unavailable during metadata resolution
  }

  return { title: "SMAS-Rio" }
}

export default async function CatchAllRoutePage({ params }: PageProps) {
  const { slug } = await params
  const route = `/${slug.join("/")}`
  return <DynamicRoutePage route={route} />
}
