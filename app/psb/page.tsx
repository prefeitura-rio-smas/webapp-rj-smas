import type { Metadata } from "next"
import { getSectionById } from "@/lib/navigation"
import { SectionIndex } from "@/components/pages/section-index"

const section = getSectionById("psb")

export const metadata: Metadata = {
  title: section.title,
  description: section.description,
}

export default function PsbPage() {
  return <SectionIndex sectionId="psb" />
}
