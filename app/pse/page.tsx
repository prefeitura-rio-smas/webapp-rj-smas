import type { Metadata } from "next"
import { getSectionById } from "@/lib/navigation"
import { SectionIndex } from "@/components/pages/section-index"

const section = getSectionById("pse")

export const metadata: Metadata = {
  title: section.title,
  description: section.description,
}

export default function PsePage() {
  return <SectionIndex sectionId="pse" />
}
