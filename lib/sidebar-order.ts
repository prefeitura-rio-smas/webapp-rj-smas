import type { SidebarConfig } from "@/lib/site-config"

type SectionLike<TItem extends { id: string }> = {
  id: string
  items: TItem[]
}

/**
 * Aplica a ordem personalizada e visibilidade configurada para o menu lateral (sidebar),
 * preservando automaticamente quaisquer seções ou itens novos que ainda não estejam na lista.
 */
export function getOrderedSidebarSections<
  TItem extends { id: string },
  TSection extends SectionLike<TItem>,
>(
  sections: TSection[],
  sidebar?: SidebarConfig,
  options?: { includeHidden?: boolean },
): TSection[] {
  if (!sidebar) return sections

  const includeHidden = Boolean(options?.includeHidden)
  const hiddenSections = new Set(sidebar.hiddenSectionIds ?? [])
  const hiddenItems = new Set(sidebar.hiddenItemIds ?? [])
  const sectionOrder = sidebar.sectionOrder ?? []
  const sectionRank = new Map(sectionOrder.map((id, idx) => [id, idx]))

  const orderedSections = [...sections].sort((a, b) => {
    const ra = sectionRank.get(a.id)
    const rb = sectionRank.get(b.id)
    if (ra !== undefined && rb !== undefined) return ra - rb
    if (ra !== undefined) return -1
    if (rb !== undefined) return 1
    return 0
  })

  const result: TSection[] = []
  for (const section of orderedSections) {
    if (!includeHidden && hiddenSections.has(section.id)) continue

    const itemOrder = sidebar.itemOrderBySection?.[section.id] ?? []
    const itemRank = new Map(itemOrder.map((id, idx) => [id, idx]))

    const orderedItems = [...section.items].sort((a, b) => {
      const ra = itemRank.get(a.id)
      const rb = itemRank.get(b.id)
      if (ra !== undefined && rb !== undefined) return ra - rb
      if (ra !== undefined) return -1
      if (rb !== undefined) return 1
      return 0
    })

    const visibleItems = includeHidden
      ? orderedItems
      : orderedItems.filter((item) => !hiddenItems.has(`${section.id}:${item.id}`) && !hiddenItems.has(item.id))

    result.push({
      ...section,
      items: visibleItems,
    })
  }

  return result
}
