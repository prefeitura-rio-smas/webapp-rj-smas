import type { Metadata } from "next"
import { EmergenciaPage } from "@/components/pages/emergencia-page"

export const metadata: Metadata = {
  title: "Emergência Socioassistencial",
}

export default function Emergencia() {
  return <EmergenciaPage />
}
