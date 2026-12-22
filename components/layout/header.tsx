"use client"

import Link from "next/link"
import { AnimatePresence, motion } from "framer-motion"
import { Menu, Moon, Settings, Sun } from "lucide-react"
import { usePreferences } from "@/components/preferences-provider"
import { AccessibilityMenu } from "@/components/layout/accessibility-menu"

interface HeaderProps {
  onOpenMobileNav: () => void
}

export function Header({ onOpenMobileNav }: HeaderProps) {
  const { theme, toggleTheme } = usePreferences()
  const isDark = theme === "dark"

  return (
    <header className="liquid-glass sticky top-0 z-40 h-16 border-b border-border/80 bg-card/80 hc:border-b-2 hc:bg-card">
      <div className="flex h-full items-center gap-3 px-4 sm:px-6">
        <button
          type="button"
          onClick={onOpenMobileNav}
          aria-label="Abrir menu"
          className="inline-flex size-11 items-center justify-center rounded-xl border border-border bg-card text-foreground transition-colors hover:bg-accent hover:text-accent-foreground lg:hidden hc:border-2"
        >
          <Menu className="size-5" aria-hidden="true" />
        </button>

        <Link
          href="/"
          aria-label="Página inicial — Sistema Integrado SMAS-Rio"
          className="flex items-center gap-3 rounded-lg py-1"
        >
          <img
            src="/logo-prefeitura.png"
            alt="Prefeitura do Rio de Janeiro"
            className="h-9 w-auto dark:hidden"
          />
          <img
            src="/logo-prefeitura-escuro.png"
            alt="Prefeitura do Rio de Janeiro"
            className="hidden h-9 w-auto dark:block"
          />
          <span className="hidden h-6 w-px bg-border md:block" aria-hidden="true" />
          <span className="hidden font-semibold text-foreground md:block">
            Sistema Integrado SMAS-Rio
          </span>
        </Link>

        <div className="ml-auto flex items-center gap-2">
          <AccessibilityMenu />
          <Link
            href="/configurar"
            aria-label="Acessar configuração"
            title="Configurar"
            className="inline-flex size-11 items-center justify-center rounded-xl border border-border bg-card text-foreground transition-colors hover:bg-accent hover:text-accent-foreground hc:border-2"
          >
            <Settings className="size-5" aria-hidden="true" />
          </Link>
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={isDark ? "Ativar tema claro" : "Ativar tema escuro"}
            aria-pressed={isDark}
            className="inline-flex size-11 items-center justify-center rounded-xl border border-border bg-card text-foreground transition-colors hover:bg-accent hover:text-accent-foreground hc:border-2"
          >
            {isDark ? (
              <AnimatePresence mode="wait" initial={false}>
                <motion.span
                  key="sun"
                  initial={{ rotate: -60, scale: 0.6, opacity: 0 }}
                  animate={{ rotate: 0, scale: 1, opacity: 1 }}
                  exit={{ rotate: 60, scale: 0.6, opacity: 0 }}
                  transition={{ duration: 0.18 }}
                  className="inline-flex"
                >
                  <Sun className="size-5" aria-hidden="true" />
                </motion.span>
              </AnimatePresence>
            ) : (
              <AnimatePresence mode="wait" initial={false}>
                <motion.span
                  key="moon"
                  initial={{ rotate: 60, scale: 0.6, opacity: 0 }}
                  animate={{ rotate: 0, scale: 1, opacity: 1 }}
                  exit={{ rotate: -60, scale: 0.6, opacity: 0 }}
                  transition={{ duration: 0.18 }}
                  className="inline-flex"
                >
                  <Moon className="size-5" aria-hidden="true" />
                </motion.span>
              </AnimatePresence>
            )}
          </button>
        </div>
      </div>
    </header>
  )
}
