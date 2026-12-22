"use client"

import type React from "react"
import { useEffect, useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { PanelLeftClose, PanelLeftOpen, Settings } from "lucide-react"
import { Header } from "@/components/layout/header"
import { SidebarNav } from "@/components/layout/sidebar-nav"
import Footer from "@/components/Footer"
import { PageTransition } from "@/components/motion/primitives"
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import { cn } from "@/lib/utils"

const SIDEBAR_STORAGE_KEY = "smas-sidebar-collapsed"

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [collapsed, setCollapsed] = useState(false)

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(SIDEBAR_STORAGE_KEY)
      if (saved === "true") setCollapsed(true)
    } catch {
      // Ignore storage errors
    }
  }, [])

  useEffect(() => {
    setMobileOpen(false)
  }, [pathname])

  if (pathname === "/login") {
    return (
      <div className="min-h-screen bg-background text-foreground">
        {children}
      </div>
    )
  }

  if (pathname === "/configurar") {
    return (
      <div className="min-h-screen bg-background text-foreground">
        {children}
      </div>
    )
  }

  const toggleCollapsed = () => {
    setCollapsed((prev) => {
      const next = !prev
      try {
        window.localStorage.setItem(SIDEBAR_STORAGE_KEY, String(next))
      } catch {
        // Ignore storage errors
      }
      return next
    })
  }

  return (
    <div className="ambient-canvas flex min-h-screen flex-col bg-background text-foreground">
      <a
        href="#conteudo"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-lg focus:bg-primary focus:px-4 focus:py-2 focus:text-primary-foreground focus:font-semibold"
      >
        Pular para o conteúdo
      </a>

      <Header onOpenMobileNav={() => setMobileOpen(true)} />

      <div className="flex flex-1">
        <aside
          aria-label="Navegação principal"
          className={cn(
            "hidden lg:flex sticky top-16 h-[calc(100dvh-4rem)] shrink-0 flex-col border-r border-border bg-card/85 backdrop-blur-xl transition-[width] duration-300 ease-out hc:border-r-2 hc:bg-card",
            collapsed ? "w-[4.5rem]" : "w-72",
          )}
        >
          <SidebarNav collapsed={collapsed} />

          <div className="space-y-1 border-t border-border p-2">
            <Link
              href="/configurar"
              aria-label="Configurações do sistema"
              title="Configurações"
              className={cn(
                "flex min-h-11 w-full items-center rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground",
                collapsed ? "justify-center px-0" : "gap-3",
              )}
            >
              <Settings className="size-5 shrink-0" aria-hidden="true" />
              {!collapsed && <span>Configurações</span>}
            </Link>
            <button
              type="button"
              onClick={toggleCollapsed}
              aria-expanded={!collapsed}
              aria-label={collapsed ? "Expandir menu" : "Recolher menu"}
              title={collapsed ? "Expandir menu" : "Recolher menu"}
              className={cn(
                "flex min-h-11 w-full items-center rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground",
                collapsed ? "justify-center px-0" : "gap-3",
              )}
            >
              {collapsed ? (
                <PanelLeftOpen className="size-5 shrink-0" aria-hidden="true" />
              ) : (
                <>
                  <PanelLeftClose className="size-5 shrink-0" aria-hidden="true" />
                  <span>Recolher menu</span>
                </>
              )}
            </button>
          </div>
        </aside>

        <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
          <SheetContent side="left" className="flex w-[85vw] max-w-xs flex-col bg-card p-0 text-foreground">
            <SheetHeader className="border-b border-border px-4 py-4 text-left">
              <SheetTitle className="text-base font-semibold text-foreground">Menu</SheetTitle>
            </SheetHeader>
            <SidebarNav onNavigate={() => setMobileOpen(false)} />
            <div className="border-t border-border p-2">
              <Link
                href="/configurar"
                onClick={() => setMobileOpen(false)}
                className="flex min-h-11 w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground"
              >
                <Settings className="size-5 shrink-0" aria-hidden="true" />
                <span>Configurações</span>
              </Link>
            </div>
          </SheetContent>
        </Sheet>

        <main id="conteudo" tabIndex={-1} className="min-w-0 flex-1 focus:outline-none">
          <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-10 lg:py-10">
            <PageTransition>{children}</PageTransition>
          </div>
        </main>
      </div>

      <Footer />
    </div>
  )
}
