interface SectionHeadingProps {
  title: string
  description?: string
  className?: string
}

export function SectionHeading({ title, description, className }: SectionHeadingProps) {
  return (
    <div className={className ?? "mt-12 mb-5 first:mt-0"}>
      <h2 className="text-xl font-semibold text-foreground sm:text-2xl">{title}</h2>
      {description && (
        <p className="mt-1 text-base text-muted-foreground">{description}</p>
      )}
    </div>
  )
}
