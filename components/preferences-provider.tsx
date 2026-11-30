"use client"

import type React from "react"
import { createContext, useCallback, useContext, useEffect, useState } from "react"

export type ThemeMode = "light" | "dark"

export const FONT_STEPS = [100, 106.25, 112.5, 125, 137.5, 150] as const
const DEFAULT_FONT_STEP = 1
const STORAGE_KEY = "smas-prefs"

interface StoredPrefs {
  theme?: ThemeMode
  highContrast?: boolean
  fontStep?: number
}

interface PreferencesContextValue {
  theme: ThemeMode
  highContrast: boolean
  fontStep: number
  fontScalePercent: number
  setTheme: (theme: ThemeMode) => void
  toggleTheme: () => void
  toggleHighContrast: () => void
  increaseFont: () => void
  decreaseFont: () => void
  resetPreferences: () => void
}

const PreferencesContext = createContext<PreferencesContextValue | undefined>(undefined)

function applyPreferencesToDom(theme: ThemeMode, highContrast: boolean, fontStep: number) {
  const root = window.document.documentElement
  root.classList.toggle("dark", theme === "dark")
  root.classList.toggle("hc", highContrast)
  const scale = FONT_STEPS[fontStep] ?? FONT_STEPS[DEFAULT_FONT_STEP]
  root.style.setProperty("--font-scale", `${scale}%`)
}

function clampFontStep(step: unknown): number {
  if (typeof step !== "number" || Number.isNaN(step)) return DEFAULT_FONT_STEP
  return Math.max(0, Math.min(FONT_STEPS.length - 1, Math.round(step)))
}

export function PreferencesProvider({ children }: { children: React.ReactNode }) {
  const [theme, setThemeState] = useState<ThemeMode>("light")
  const [highContrast, setHighContrast] = useState(false)
  const [fontStep, setFontStep] = useState<number>(DEFAULT_FONT_STEP)
  const [initialized, setInitialized] = useState(false)

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY)
      if (raw) {
        const parsed = JSON.parse(raw) as StoredPrefs
        const nextTheme: ThemeMode = parsed.theme === "dark" ? "dark" : "light"
        const nextHc = Boolean(parsed.highContrast)
        const nextStep = clampFontStep(parsed.fontStep)
        setThemeState(nextTheme)
        setHighContrast(nextHc)
        setFontStep(nextStep)
        applyPreferencesToDom(nextTheme, nextHc, nextStep)
      } else {
        const prefersMoreContrast = window.matchMedia("(prefers-contrast: more)").matches
        setThemeState("light")
        setHighContrast(prefersMoreContrast)
        setFontStep(DEFAULT_FONT_STEP)
        applyPreferencesToDom("light", prefersMoreContrast, DEFAULT_FONT_STEP)
      }
    } catch {
      applyPreferencesToDom("light", false, DEFAULT_FONT_STEP)
    } finally {
      setInitialized(true)
    }
  }, [])

  useEffect(() => {
    if (!initialized) return
    applyPreferencesToDom(theme, highContrast, fontStep)
    try {
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ theme, highContrast, fontStep }),
      )
    } catch {
      // Ignore storage failures (e.g., private browsing quota)
    }
  }, [theme, highContrast, fontStep, initialized])

  const setTheme = useCallback((nextTheme: ThemeMode) => {
    setThemeState(nextTheme)
  }, [])

  const toggleTheme = useCallback(() => {
    setThemeState((prev) => (prev === "dark" ? "light" : "dark"))
  }, [])

  const toggleHighContrast = useCallback(() => {
    setHighContrast((prev) => !prev)
  }, [])

  const increaseFont = useCallback(() => {
    setFontStep((prev) => Math.min(FONT_STEPS.length - 1, prev + 1))
  }, [])

  const decreaseFont = useCallback(() => {
    setFontStep((prev) => Math.max(0, prev - 1))
  }, [])

  const resetPreferences = useCallback(() => {
    setThemeState("light")
    setHighContrast(false)
    setFontStep(DEFAULT_FONT_STEP)
  }, [])

  return (
    <PreferencesContext.Provider
      value={{
        theme,
        highContrast,
        fontStep,
        fontScalePercent: FONT_STEPS[fontStep] ?? FONT_STEPS[DEFAULT_FONT_STEP],
        setTheme,
        toggleTheme,
        toggleHighContrast,
        increaseFont,
        decreaseFont,
        resetPreferences,
      }}
    >
      {children}
    </PreferencesContext.Provider>
  )
}

export function usePreferences() {
  const ctx = useContext(PreferencesContext)
  if (!ctx) {
    throw new Error("usePreferences must be used within a PreferencesProvider")
  }
  return ctx
}
