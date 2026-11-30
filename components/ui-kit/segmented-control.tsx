"use client"

import { useRef } from "react"
import { cn } from "@/lib/utils"

interface SegmentedControlProps {
  label: string
  options: string[]
  value: string
  onChange: (value: string) => void
  className?: string
}

export function SegmentedControl({
  label,
  options,
  value,
  onChange,
  className,
}: SegmentedControlProps) {
  const buttonRefs = useRef<(HTMLButtonElement | null)[]>([])

  const handleKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>, index: number) => {
    let nextIndex: number | null = null
    if (e.key === "ArrowRight" || e.key === "ArrowDown") {
      e.preventDefault()
      nextIndex = (index + 1) % options.length
    } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
      e.preventDefault()
      nextIndex = (index - 1 + options.length) % options.length
    } else if (e.key === "Home") {
      e.preventDefault()
      nextIndex = 0
    } else if (e.key === "End") {
      e.preventDefault()
      nextIndex = options.length - 1
    }

    if (nextIndex !== null) {
      onChange(options[nextIndex])
      buttonRefs.current[nextIndex]?.focus()
    }
  }

  return (
    <div className={cn("flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-4", className)}>
      <span className="text-sm font-semibold text-foreground">{label}</span>
      <div
        role="radiogroup"
        aria-label={label}
        className="inline-flex w-fit flex-wrap rounded-xl border border-border bg-muted p-1 hc:border-2"
      >
        {options.map((option, index) => {
          const selected = option === value
          return (
            <button
              key={option}
              ref={(el) => {
                buttonRefs.current[index] = el
              }}
              type="button"
              role="radio"
              aria-checked={selected}
              tabIndex={selected ? 0 : -1}
              onClick={() => onChange(option)}
              onKeyDown={(e) => handleKeyDown(e, index)}
              className={cn(
                "min-h-11 rounded-lg px-4 text-[0.95rem] font-medium transition-colors",
                selected
                  ? "bg-card text-foreground shadow-sm hc:ring-2 hc:ring-foreground"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              {option}
            </button>
          )
        })}
      </div>
    </div>
  )
}
