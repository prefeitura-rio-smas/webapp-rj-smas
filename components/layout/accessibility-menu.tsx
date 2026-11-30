"use client"

import { Accessibility, RotateCcw } from "lucide-react"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Switch } from "@/components/ui/switch"
import { FONT_STEPS, usePreferences } from "@/components/preferences-provider"

export function AccessibilityMenu() {
  const {
    theme,
    highContrast,
    fontStep,
    fontScalePercent,
    setTheme,
    toggleHighContrast,
    increaseFont,
    decreaseFont,
    resetPreferences,
  } = usePreferences()

  const isMinFont = fontStep <= 0
  const isMaxFont = fontStep >= FONT_STEPS.length - 1
  const displayPercent = Math.round(fontScalePercent)

  return (
    <Popover>
      <PopoverTrigger asChild>
        <button
          type="button"
          aria-label="Opções de acessibilidade"
          className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-border bg-card px-3 text-sm font-medium text-foreground transition-colors hover:bg-accent hover:text-accent-foreground hc:border-2"
        >
          <Accessibility className="size-5 shrink-0" aria-hidden="true" />
          <span className="hidden sm:inline">Acessibilidade</span>
        </button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-72 space-y-4 rounded-2xl border-border p-4 shadow-lg hc:border-2">
        <div className="border-b border-border pb-2">
          <h2 className="text-base font-semibold text-foreground">Acessibilidade</h2>
          <p className="text-xs text-muted-foreground">Ajuste a leitura e o contraste da tela.</p>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm font-medium text-foreground">
            <span>Tamanho do texto</span>
            <span aria-live="polite" className="font-semibold text-accent-foreground tabular-nums">
              {displayPercent}%
            </span>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={decreaseFont}
              disabled={isMinFont}
              aria-label="Diminuir texto"
              className="inline-flex min-h-11 items-center justify-center rounded-xl border border-border bg-secondary px-3 text-base font-semibold text-secondary-foreground transition-colors hover:bg-accent hover:text-accent-foreground disabled:cursor-not-allowed disabled:opacity-45 hc:border-2"
            >
              A−
            </button>
            <button
              type="button"
              onClick={increaseFont}
              disabled={isMaxFont}
              aria-label="Aumentar texto"
              className="inline-flex min-h-11 items-center justify-center rounded-xl border border-border bg-secondary px-3 text-base font-semibold text-secondary-foreground transition-colors hover:bg-accent hover:text-accent-foreground disabled:cursor-not-allowed disabled:opacity-45 hc:border-2"
            >
              A+
            </button>
          </div>
        </div>

        <div className="flex min-h-11 items-center justify-between gap-3 rounded-xl border border-border px-3 py-2 hc:border-2">
          <label htmlFor="pref-high-contrast" className="cursor-pointer text-sm font-medium text-foreground">
            Alto contraste
          </label>
          <Switch
            id="pref-high-contrast"
            checked={highContrast}
            onCheckedChange={toggleHighContrast}
            className="data-[state=checked]:bg-primary data-[state=unchecked]:bg-input"
          />
        </div>

        <div className="flex min-h-11 items-center justify-between gap-3 rounded-xl border border-border px-3 py-2 hc:border-2">
          <label htmlFor="pref-dark-theme" className="cursor-pointer text-sm font-medium text-foreground">
            Tema escuro
          </label>
          <Switch
            id="pref-dark-theme"
            checked={theme === "dark"}
            onCheckedChange={(checked) => setTheme(checked ? "dark" : "light")}
            className="data-[state=checked]:bg-primary data-[state=unchecked]:bg-input"
          />
        </div>

        <button
          type="button"
          onClick={resetPreferences}
          className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-border bg-card px-3 text-sm font-medium text-foreground transition-colors hover:bg-accent hover:text-accent-foreground hc:border-2"
        >
          <RotateCcw className="size-4" aria-hidden="true" />
          <span>Restaurar padrão</span>
        </button>
      </PopoverContent>
    </Popover>
  )
}
