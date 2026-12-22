"use client"

import { useCallback, useEffect, useState } from "react"

export type FavoriteItem = {
  id: string
  title: string
  href: string
  external: boolean
  iconName?: string
}

const STORAGE_KEY = "smas-user-favorites"
const SYNC_EVENT = "smas-favorites-sync"

function readFavorites(): FavoriteItem[] {
  if (typeof window === "undefined") return []
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

export function useFavorites() {
  const [favorites, setFavorites] = useState<FavoriteItem[]>([])

  useEffect(() => {
    setFavorites(readFavorites())
    const onSync = () => setFavorites(readFavorites())
    window.addEventListener(SYNC_EVENT, onSync)
    window.addEventListener("storage", onSync)
    return () => {
      window.removeEventListener(SYNC_EVENT, onSync)
      window.removeEventListener("storage", onSync)
    }
  }, [])

  const toggleFavorite = useCallback((item: FavoriteItem) => {
    const current = readFavorites()
    const exists = current.some((fav) => fav.href === item.href && fav.title === item.title)
    const next = exists
      ? current.filter((fav) => !(fav.href === item.href && fav.title === item.title))
      : [item, ...current].slice(0, 12)
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
    } catch {
      // Ignore storage quota errors
    }
    setFavorites(next)
    window.dispatchEvent(new Event(SYNC_EVENT))
  }, [])

  const isFavorite = useCallback(
    (href: string, title: string) => favorites.some((fav) => fav.href === href && fav.title === title),
    [favorites],
  )

  return { favorites, toggleFavorite, isFavorite }
}
