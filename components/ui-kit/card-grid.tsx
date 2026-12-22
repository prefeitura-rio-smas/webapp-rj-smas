import React from "react"
import { cn } from "@/lib/utils"

interface CardGridProps {
  children: React.ReactNode
  cols?: 1 | 2 | 3 | 4
  className?: string
}

export function CardGrid({ children, cols = 3, className }: CardGridProps) {
  const items = React.Children.toArray(children)

  return (
    <ul
      role="list"
      className={cn(
        "grid gap-4 sm:gap-6",
        cols === 1 && "grid-cols-1",
        cols === 2 && "sm:grid-cols-2",
        cols === 3 && "sm:grid-cols-2 xl:grid-cols-3",
        cols === 4 && "sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4",
        className,
      )}
    >
      {items.map((child, idx) => (
        <li key={(React.isValidElement(child) && child.key) || idx} className="h-full">
          {child}
        </li>
      ))}
    </ul>
  )
}
