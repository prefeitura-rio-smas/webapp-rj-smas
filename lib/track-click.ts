"use client"

export interface TrackClickPayload {
  title: string
  href: string
  external?: boolean
  sourcePath?: string
}

/**
 * Registra um clique apenas em links externos de forma assíncrona e sem bloquear a navegação.
 */
export function trackPanelClick({ title, href, external = false, sourcePath }: TrackClickPayload): void {
  if (typeof window === "undefined") return
  if (!external) return
  const trimmedHref = href.trim()
  if (!trimmedHref) return

  const payload = JSON.stringify({
    title: title.trim() || trimmedHref,
    href: trimmedHref,
    external: true,
    sourcePath: sourcePath ?? window.location.pathname,
  })

  try {
    if (typeof navigator !== "undefined" && typeof navigator.sendBeacon === "function") {
      const blob = new Blob([payload], { type: "application/json" })
      if (navigator.sendBeacon("/api/analytics/click", blob)) {
        return
      }
    }
    void fetch("/api/analytics/click", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: payload,
      keepalive: true,
    })
  } catch {
    // Falhas de telemetria nunca devem interromper a navegação do usuário.
  }
}
