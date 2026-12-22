"use client"

import Link from "next/link"
import { motion } from "framer-motion"
import { ArrowRight, ExternalLink, Star, type LucideIcon } from "lucide-react"
import { SNAPPY_SPRING } from "@/components/motion/primitives"
import { cn } from "@/lib/utils"
import { useFavorites } from "@/lib/use-favorites"
import { trackPanelClick } from "@/lib/track-click"

interface LinkCardProps {
  title: string
  description?: string
  href: string
  external?: boolean
  icon: LucideIcon
  badge?: string
  highlighted?: boolean
  comingSoon?: boolean
  iconName?: string
  allowFavorite?: boolean
}

export function LinkCard({
  title,
  description,
  href,
  external = false,
  icon: Icon,
  badge,
  highlighted = false,
  comingSoon = false,
  iconName,
  allowFavorite = true,
}: LinkCardProps) {
  const isDisabled = comingSoon || !href?.trim()
  const { isFavorite, toggleFavorite } = useFavorites()
  const favorited = !isDisabled && allowFavorite && isFavorite(href, title)

  const cardClasses = cn(
    "group relative flex h-full items-start gap-4 rounded-2xl border border-border/90 bg-card/95 p-5 shadow-[0_4px_20px_-8px_rgba(15,28,46,0.08)] ring-1 ring-black/[0.02] transition-all duration-200 sm:p-6 dark:ring-white/[0.04] hc:border-2 hc:bg-card hc:shadow-none",
    isDisabled
      ? "cursor-not-allowed opacity-70"
      : "hover:border-primary/45 hover:shadow-[0_16px_36px_-12px_rgba(0,107,153,0.18)]",
    highlighted && !isDisabled && "border-primary/40 bg-accent/30",
  )

  const content = (
    <>
      <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-accent to-accent/60 text-accent-foreground shadow-sm transition-transform duration-200 group-hover:scale-105 hc:border hc:border-border hc:bg-none">
        <Icon className="size-6" aria-hidden="true" />
      </div>

      <div className="min-w-0 flex-1 pr-14">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="text-lg font-semibold leading-snug text-foreground">{title}</h3>
          {isDisabled ? (
            <span className="rounded-full bg-muted px-2.5 py-0.5 text-xs font-semibold text-muted-foreground">
              Em breve
            </span>
          ) : (
            badge && (
              <span className="rounded-full bg-accent px-2.5 py-0.5 text-xs font-semibold text-accent-foreground">
                {badge}
              </span>
            )
          )}
        </div>
        {description && (
          <p className="mt-1 text-base text-muted-foreground">{description}</p>
        )}
      </div>

      {!isDisabled && (
        <div className="absolute right-4 top-4 flex items-center gap-1.5 sm:right-5 sm:top-5">
          {allowFavorite && (
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault()
                e.stopPropagation()
                toggleFavorite({
                  id: `${title}-${href}`,
                  title,
                  href,
                  external,
                  iconName,
                })
              }}
              aria-label={favorited ? `Remover ${title} dos favoritos` : `Fixar ${title} nos favoritos`}
              aria-pressed={favorited}
              title={favorited ? "Remover dos favoritos" : "Fixar nos favoritos"}
              className={cn(
                "flex size-7 items-center justify-center rounded-lg transition-all",
                favorited
                  ? "text-amber-500 opacity-100 hover:bg-amber-50 dark:hover:bg-amber-950/40"
                  : "text-muted-foreground/50 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 hover:bg-accent hover:text-amber-500",
              )}
            >
              <Star className={cn("size-4", favorited && "fill-amber-400")} aria-hidden="true" />
            </button>
          )}
          <span className="flex size-7 items-center justify-center text-muted-foreground transition-transform duration-200 group-hover:translate-x-0.5 group-hover:text-accent-foreground">
            {external ? (
              <>
                <ExternalLink className="size-5" aria-hidden="true" />
                <span className="sr-only">(abre em nova aba)</span>
              </>
            ) : (
              <ArrowRight className="size-5" aria-hidden="true" />
            )}
          </span>
        </div>
      )}
    </>
  )

  if (isDisabled) {
    return (
      <div aria-disabled="true" className={cardClasses}>
        {content}
      </div>
    )
  }

  if (external) {
    return (
      <motion.a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        onClick={() => trackPanelClick({ title, href, external: true })}
        whileHover={{ y: -3 }}
        whileTap={{ scale: 0.99 }}
        transition={SNAPPY_SPRING}
        className={cardClasses}
      >
        {content}
      </motion.a>
    )
  }

  return (
    <motion.div
      whileHover={{ y: -3 }}
      whileTap={{ scale: 0.99 }}
      transition={SNAPPY_SPRING}
      className="h-full"
    >
      <Link href={href} className={cardClasses}>
        {content}
      </Link>
    </motion.div>
  )
}
