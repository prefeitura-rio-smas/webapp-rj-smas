"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { AnimatePresence, LayoutGroup, motion } from "framer-motion"
import { ChevronDown, ExternalLink, Home } from "lucide-react"
import { HOME, NAV_SECTIONS, isActive, normalizePathname } from "@/lib/navigation"
import { LIQUID_EASE, LIQUID_SPRING } from "@/components/motion/primitives"
import { cn } from "@/lib/utils"
import { useSiteConfig } from "@/components/site-config-provider"
import { getIcon } from "@/lib/icon-map"
import { getOrderedSidebarSections } from "@/lib/sidebar-order"

interface SidebarNavProps {
  collapsed?: boolean
  onNavigate?: () => void
}

export function SidebarNav({ collapsed = false, onNavigate }: SidebarNavProps) {
  const pathname = usePathname()
  const { config } = useSiteConfig()
  const rawSections: Array<(typeof config.sections)[number] | (typeof NAV_SECTIONS)[number]> =
    config.sections.length > 0 ? config.sections : NAV_SECTIONS
  const sections = getOrderedSidebarSections(rawSections, config.sidebar)

  const [openSections, setOpenSections] = useState<Record<string, boolean>>(() => {
    const initial: Record<string, boolean> = {}
    for (const section of sections) {
      initial[section.id] = isActive(pathname, section.href)
    }
    return initial
  })

  useEffect(() => {
    setOpenSections((prev) => {
      const next = { ...prev }
      for (const section of sections) {
        if (isActive(pathname, section.href)) {
          next[section.id] = true
        }
      }
      return next
    })
  }, [pathname, config.sections])

  const toggleSection = (id: string) => {
    setOpenSections((prev) => ({ ...prev, [id]: !prev[id] }))
  }

  const homeActive = isActive(pathname, HOME.href)

  if (collapsed) {
    return (
      <LayoutGroup id="sidebar-collapsed">
        <nav aria-label="Menu lateral recolhido" className="flex flex-1 flex-col items-center gap-2 overflow-y-auto px-2 py-4">
          <Link
            href={HOME.href}
            onClick={onNavigate}
            title={HOME.title}
            aria-label={HOME.title}
            aria-current={homeActive ? "page" : undefined}
            className={cn(
              "relative flex size-11 items-center justify-center rounded-xl transition-colors",
              homeActive
                ? "text-accent-foreground font-semibold"
                : "text-foreground/85 hover:bg-accent/70 hover:text-accent-foreground",
            )}
          >
            {homeActive && (
              <motion.span
                layoutId="sidebar-collapsed-pill"
                transition={LIQUID_SPRING}
                aria-hidden="true"
                className="absolute inset-0 rounded-xl bg-accent"
              />
            )}
            {homeActive && (
              <motion.span
                layoutId="sidebar-collapsed-bar"
                transition={LIQUID_SPRING}
                className="absolute left-0 top-2 bottom-2 z-10 w-[3px] rounded-full bg-primary"
                aria-hidden="true"
              />
            )}
            <Home className="relative z-10 size-5" aria-hidden="true" />
          </Link>

          <div className="my-1 h-px w-8 bg-border" aria-hidden="true" />

          {sections.map((section) => {
            const Icon = typeof section.icon === "string" ? getIcon(section.icon) : section.icon
            const active = isActive(pathname, section.href)
            return (
              <Link
                key={section.id}
                href={section.href}
                onClick={onNavigate}
                title={section.title}
                aria-label={section.title}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "relative flex size-11 items-center justify-center rounded-xl transition-colors",
                  active
                    ? "text-accent-foreground font-semibold"
                    : "text-foreground/85 hover:bg-accent/70 hover:text-accent-foreground",
                )}
              >
                {active && (
                  <motion.span
                    layoutId="sidebar-collapsed-pill"
                    transition={LIQUID_SPRING}
                    aria-hidden="true"
                    className="absolute inset-0 rounded-xl bg-accent"
                  />
                )}
                {active && (
                  <motion.span
                    layoutId="sidebar-collapsed-bar"
                    transition={LIQUID_SPRING}
                    className="absolute left-0 top-2 bottom-2 z-10 w-[3px] rounded-full bg-primary"
                    aria-hidden="true"
                  />
                )}
                <Icon className="relative z-10 size-5" aria-hidden="true" />
              </Link>
            )
          })}
        </nav>
      </LayoutGroup>
    )
  }

  return (
    <LayoutGroup id="sidebar-expanded">
      <nav aria-label="Menu lateral" className="flex flex-1 flex-col gap-5 overflow-y-auto px-3 py-4">
      <div>
        <Link
          href={HOME.href}
          onClick={onNavigate}
          aria-current={homeActive ? "page" : undefined}
          className={cn(
            "relative flex min-h-11 items-center gap-3 rounded-lg px-3 py-2.5 text-[0.95rem] font-medium transition-colors",
            homeActive
              ? "text-accent-foreground font-semibold"
              : "text-foreground/90 hover:bg-accent/70 hover:text-accent-foreground",
          )}
        >
          {homeActive && (
            <motion.span
              layoutId="sidebar-active-pill"
              transition={LIQUID_SPRING}
              aria-hidden="true"
              className="absolute inset-0 rounded-lg bg-accent"
            />
          )}
          {homeActive && (
            <motion.span
              layoutId="sidebar-active-bar"
              transition={LIQUID_SPRING}
              className="absolute left-0 top-2 bottom-2 z-10 w-[3px] rounded-full bg-primary"
              aria-hidden="true"
            />
          )}
          <Home className="relative z-10 size-5 shrink-0" aria-hidden="true" />
          <span className="relative z-10">{HOME.title}</span>
        </Link>
      </div>

      <div className="space-y-1.5">
        <p className="px-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Serviços
        </p>

        <ul className="space-y-1">
          {sections.map((section) => {
            const Icon = typeof section.icon === "string" ? getIcon(section.icon) : section.icon
            const isOpen = Boolean(openSections[section.id])
            const sectionExactActive = normalizePathname(pathname) === section.href
            const sectionGroupActive = isActive(pathname, section.href)
            const panelId = `sidebar-section-${section.id}`

            return (
              <li key={section.id}>
                <button
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  onClick={() => toggleSection(section.id)}
                  className={cn(
                    "flex min-h-11 w-full items-center justify-between gap-2 rounded-lg px-3 py-2.5 text-left text-[0.95rem] font-medium transition-colors",
                    sectionGroupActive
                      ? "text-foreground font-semibold hover:bg-accent hover:text-accent-foreground"
                      : "text-foreground/90 hover:bg-accent hover:text-accent-foreground",
                  )}
                >
                  <span className="flex min-w-0 items-center gap-3">
                    <Icon className="size-5 shrink-0 text-accent-foreground" aria-hidden="true" />
                    <span className="truncate">{section.title}</span>
                  </span>
                  <ChevronDown
                    className={cn(
                      "size-4 shrink-0 text-muted-foreground transition-transform duration-200",
                      isOpen && "rotate-180",
                    )}
                    aria-hidden="true"
                  />
                </button>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.ul
                      id={panelId}
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.22, ease: LIQUID_EASE }}
                      className="mt-1 space-y-0.5 overflow-hidden pl-4"
                    >
                      <li>
                        <Link
                          href={section.href}
                          onClick={onNavigate}
                          aria-current={sectionExactActive ? "page" : undefined}
                          className={cn(
                            "relative flex min-h-11 items-center gap-3 rounded-lg px-3 py-2 text-[0.95rem] font-medium transition-colors",
                            sectionExactActive
                              ? "text-accent-foreground font-semibold"
                              : "text-foreground/90 hover:bg-accent/70 hover:text-accent-foreground",
                          )}
                        >
                          {sectionExactActive && (
                            <motion.span
                              layoutId="sidebar-active-pill"
                              transition={LIQUID_SPRING}
                              aria-hidden="true"
                              className="absolute inset-0 rounded-lg bg-accent"
                            />
                          )}
                          {sectionExactActive && (
                            <motion.span
                              layoutId="sidebar-active-bar"
                              transition={LIQUID_SPRING}
                              className="absolute left-0 top-2 bottom-2 z-10 w-[3px] rounded-full bg-primary"
                              aria-hidden="true"
                            />
                          )}
                          <span className="relative z-10">Visão geral</span>
                        </Link>
                      </li>

                      {section.items.map((item) => {
                        if (!item.href) {
                          return (
                            <li key={item.id}>
                              <div
                                aria-disabled="true"
                                className="flex min-h-11 items-center justify-between gap-2 rounded-lg px-3 py-2 text-[0.95rem] font-medium text-muted-foreground opacity-75 cursor-not-allowed"
                              >
                                <span className="truncate">{item.title}</span>
                                <span className="shrink-0 rounded-full bg-muted px-2 py-0.5 text-xs font-semibold text-muted-foreground">
                                  Em breve
                                </span>
                              </div>
                            </li>
                          )
                        }

                        if (item.external) {
                          return (
                            <li key={item.id}>
                              <a
                                href={item.href}
                                target="_blank"
                                rel="noopener noreferrer"
                                onClick={onNavigate}
                                className="flex min-h-11 items-center justify-between gap-2 rounded-lg px-3 py-2 text-[0.95rem] font-medium text-foreground/90 transition-colors hover:bg-accent/70 hover:text-accent-foreground"
                              >
                                <span className="truncate">{item.title}</span>
                                <ExternalLink className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                                <span className="sr-only">(abre em nova aba)</span>
                              </a>
                            </li>
                          )
                        }

                        const itemActive = isActive(pathname, item.href)
                        return (
                          <li key={item.id}>
                            <Link
                              href={item.href}
                              onClick={onNavigate}
                              aria-current={itemActive ? "page" : undefined}
                              className={cn(
                                "relative flex min-h-11 items-center gap-3 rounded-lg px-3 py-2 text-[0.95rem] font-medium transition-colors",
                                itemActive
                                  ? "text-accent-foreground font-semibold"
                                  : "text-foreground/90 hover:bg-accent/70 hover:text-accent-foreground",
                              )}
                            >
                              {itemActive && (
                                <motion.span
                                  layoutId="sidebar-active-pill"
                                  transition={LIQUID_SPRING}
                                  aria-hidden="true"
                                  className="absolute inset-0 rounded-lg bg-accent"
                                />
                              )}
                              {itemActive && (
                                <motion.span
                                  layoutId="sidebar-active-bar"
                                  transition={LIQUID_SPRING}
                                  className="absolute left-0 top-2 bottom-2 z-10 w-[3px] rounded-full bg-primary"
                                  aria-hidden="true"
                                />
                              )}
                              <span className="relative z-10 truncate">{item.title}</span>
                            </Link>
                          </li>
                        )
                      })}
                    </motion.ul>
                  )}
                </AnimatePresence>
              </li>
            )
          })}
        </ul>
      </div>
    </nav>
    </LayoutGroup>
  )
}
