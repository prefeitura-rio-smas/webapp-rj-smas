"use client"

import { motion } from "framer-motion"
import { ExternalLink, type LucideIcon } from "lucide-react"
import { SNAPPY_SPRING } from "@/components/motion/primitives"

interface ActionItem {
  label: string
  href: string
}

interface ActionGroupCardProps {
  title: string
  description?: string
  icon: LucideIcon
  actions: ActionItem[]
}

export function ActionGroupCard({
  title,
  description,
  icon: Icon,
  actions,
}: ActionGroupCardProps) {
  return (
    <motion.div
      whileHover={{ y: -3 }}
      transition={SNAPPY_SPRING}
      className="group flex h-full flex-col justify-start gap-5 rounded-2xl border border-border bg-card p-5 shadow-sm transition-shadow duration-200 hover:shadow-lg hover:shadow-primary/5 sm:p-6 hc:border-2"
    >
      <div className="flex items-start gap-4">
        <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-accent text-accent-foreground transition-transform duration-200 group-hover:scale-105 hc:border hc:border-border">
          <Icon className="size-6" aria-hidden="true" />
        </div>
        <div className="min-w-0 flex-1">
          <h3 className="text-lg font-semibold leading-snug text-foreground">{title}</h3>
          {description && (
            <p className="mt-1 text-base text-muted-foreground">{description}</p>
          )}
        </div>
      </div>

      <ul role="list" className="space-y-2">
        {actions.map((action) => {
          if (!action.href) {
            return (
              <li key={action.label}>
                <div
                  aria-disabled="true"
                  className="flex min-h-11 items-center justify-between gap-3 rounded-lg border border-border px-4 py-2.5 text-[0.95rem] font-medium text-muted-foreground opacity-70 cursor-not-allowed hc:border-2"
                >
                  <span>{action.label}</span>
                  <span className="shrink-0 rounded-full bg-muted px-2.5 py-0.5 text-xs font-semibold text-muted-foreground">
                    Em breve
                  </span>
                </div>
              </li>
            )
          }

          return (
            <li key={action.label}>
              <a
                href={action.href}
                target="_blank"
                rel="noopener noreferrer"
                className="group/link flex min-h-11 items-center justify-between gap-3 rounded-lg border border-border px-4 py-2.5 text-[0.95rem] font-medium text-foreground transition-all duration-150 hover:border-primary/40 hover:bg-accent hover:text-accent-foreground hc:border-2"
              >
                <span>{action.label}</span>
                <ExternalLink
                  className="size-4 shrink-0 text-muted-foreground transition-transform duration-150 group-hover/link:translate-x-0.5 group-hover/link:text-accent-foreground"
                  aria-hidden="true"
                />
                <span className="sr-only">(abre em nova aba)</span>
              </a>
            </li>
          )
        })}
      </ul>
    </motion.div>
  )
}
