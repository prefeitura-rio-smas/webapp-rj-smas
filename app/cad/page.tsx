import type { Metadata } from "next"
import { getSectionById } from "@/lib/navigation"
import { SectionIndex } from "@/components/pages/section-index"

const section = getSectionById("cad")

export const metadata: Metadata = {
  title: section.title,
  description: section.description,
}

export default function CadPage() {
  return <SectionIndex sectionId="cad" />
}
