"use client"

import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react"
import type { SiteConfig } from "@/lib/site-config"

const SYNC_CHANNEL = "smas-site-config"

const defaultConfig: SiteConfig = {
  layout: "cards",
  gridColumns: 2,
  primaryColor: "#13335F",
  accentColor: "#006B99",
  surfaceColor: "#FFFFFF",
  cornerRadius: "large",
  partitions: [{ id: "geral", title: "Geral", showTitle: false, layout: "cards", gridColumns: 2 }],
  sections: [],
  pages: [],
}

type ConfigContextValue = {
  config: SiteConfig
  isLoading: boolean
  reload: () => Promise<void>
  syncConfig: (nextConfig: SiteConfig) => void
}

const ConfigContext = createContext<ConfigContextValue>({
  config: defaultConfig,
  isLoading: true,
  reload: async () => undefined,
  syncConfig: () => undefined,
})

export function SiteConfigProvider({ children }: { children: ReactNode }) {
  const [config, setConfig] = useState(defaultConfig)
  const [isLoading, setIsLoading] = useState(true)

  const reload = useCallback(async () => {
    try {
      const response = await fetch("/api/config", { cache: "no-store" })
      if (response.ok) setConfig(await response.json())
    } finally {
      setIsLoading(false)
    }
  }, [])

  const syncConfig = useCallback((nextConfig: SiteConfig) => {
    setConfig(nextConfig)
    try {
      if (typeof BroadcastChannel !== "undefined") {
        const channel = new BroadcastChannel(SYNC_CHANNEL)
        channel.postMessage(nextConfig)
        channel.close()
      }
      window.localStorage.setItem("smas-config-updated-at", String(Date.now()))
    } catch {
      // Ignore broadcast/storage errors
    }
  }, [])

  useEffect(() => {
    void reload()

    let channel: BroadcastChannel | null = null
    try {
      if (typeof BroadcastChannel !== "undefined") {
        channel = new BroadcastChannel(SYNC_CHANNEL)
        channel.onmessage = (event) => {
          if (event.data && typeof event.data === "object") {
            setConfig(event.data as SiteConfig)
          }
        }
      }
    } catch {
      channel = null
    }

    const handleStorage = (event: StorageEvent) => {
      if (event.key === "smas-config-updated-at") void reload()
    }
    const handleVisibility = () => {
      if (document.visibilityState === "visible") void reload()
    }
    const handleFocus = () => {
      void reload()
    }

    window.addEventListener("storage", handleStorage)
    window.addEventListener("focus", handleFocus)
    document.addEventListener("visibilitychange", handleVisibility)

    return () => {
      channel?.close()
      window.removeEventListener("storage", handleStorage)
      window.removeEventListener("focus", handleFocus)
      document.removeEventListener("visibilitychange", handleVisibility)
    }
  }, [reload])

  return (
    <ConfigContext.Provider value={{ config, isLoading, reload, syncConfig }}>
      {children}
    </ConfigContext.Provider>
  )
}

export function useSiteConfig() {
  return useContext(ConfigContext)
}

export function useConfiguredPage(
  route: string,
  fallbackTitle: string,
  fallbackDescription: string,
) {
  const { config } = useSiteConfig()
  const configuredPage = config.pages?.find((page) => page.route === route)
  const item = config.sections
    .flatMap((section) => section.items)
    .find((link) => link.href === route || link.pageSlug === route)

  return {
    title: configuredPage?.title ?? item?.pageTitle ?? item?.title ?? fallbackTitle,
    description: configuredPage?.description ?? item?.pageDescription ?? item?.description ?? fallbackDescription,
    partitions: configuredPage?.partitions ?? [],
    items: configuredPage?.items ?? [],
  }
}
