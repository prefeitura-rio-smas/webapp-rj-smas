"use client"

import { useId, useRef } from "react"
import { LayoutGroup, motion } from "framer-motion"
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
  const groupId = useId()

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
      <LayoutGroup id={groupId}>
        <div
          role="radiogroup"
          aria-label={label}
          className="inline-flex w-fit flex-wrap rounded-xl border border-border bg-muted/90 p-1 hc:border-2"
        >
          {options.map((option, index) => {
            const selected = option === value
            return (
              <motion.button
                key={option}
                ref={(el) => {
                  buttonRefs.current[index] = el
                }}
                type="button"
                role="radio"
                aria-checked={selected}
                tabIndex={selected ? 0 : -1}
                whileTap={{ scale: 0.96 }}
                onClick={() => onChange(option)}
                onKeyDown={(e) => handleKeyDown(e, index)}
                className={cn(
                  "relative min-h-11 rounded-lg px-4 text-[0.95rem] font-medium transition-colors duration-200",
                  selected
                    ? "text-foreground"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                {selected && (
                  <motion.span
                    layoutId={`segmented-pill-${groupId}`}
                    transition={{ type: "spring", stiffness: 320, damping: 26, mass: 0.85 }}
                    aria-hidden="true"
                    className="absolute inset-0 rounded-lg bg-card shadow-sm ring-1 ring-black/[0.04] dark:ring-white/[0.08] hc:ring-2 hc:ring-foreground"
                  />
                )}
                <span className="relative z-10">{option}</span>
              </motion.button>
            )
          })}
        </div>
      </LayoutGroup>
    </div>
  )
}
