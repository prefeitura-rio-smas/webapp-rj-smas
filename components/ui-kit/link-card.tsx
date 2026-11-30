import Link from "next/link"
import { ArrowRight, ExternalLink, type LucideIcon } from "lucide-react"
import { cn } from "@/lib/utils"

interface LinkCardProps {
  title: string
  description?: string
  href: string
  external?: boolean
  icon: LucideIcon
  badge?: string
  highlighted?: boolean
}

export function LinkCard({
  title,
  description,
  href,
  external = false,
  icon: Icon,
  badge,
  highlighted = false,
}: LinkCardProps) {
  const isDisabled = !href

  const cardClasses = cn(
    "group relative flex h-full items-start gap-4 rounded-2xl border border-border bg-card p-5 shadow-sm transition-colors sm:p-6 hc:border-2",
    isDisabled
      ? "cursor-not-allowed opacity-70"
      : "hover:border-primary/50 hover:shadow-md",
    highlighted && !isDisabled && "border-primary/40 bg-accent/30",
  )

  const content = (
    <>
      <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-accent text-accent-foreground hc:border hc:border-border">
        <Icon className="size-6" aria-hidden="true" />
      </div>

      <div className="min-w-0 flex-1 pr-6">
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
        <span className="absolute right-5 top-5 text-muted-foreground transition-colors group-hover:text-accent-foreground sm:right-6 sm:top-6">
          {external ? (
            <>
              <ExternalLink className="size-5" aria-hidden="true" />
              <span className="sr-only">(abre em nova aba)</span>
            </>
          ) : (
            <ArrowRight className="size-5" aria-hidden="true" />
          )}
        </span>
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
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className={cardClasses}
      >
        {content}
      </a>
    )
  }

  return (
    <Link href={href} className={cardClasses}>
      {content}
    </Link>
  )
}
