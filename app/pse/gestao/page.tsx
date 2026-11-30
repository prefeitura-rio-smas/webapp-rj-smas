import type { Metadata } from "next"
import { GestaoVagasPage } from "@/components/pages/gestao-vagas-page"

export const metadata: Metadata = {
  title: "Gestão de Vagas",
}

export default function Page() {
  return <GestaoVagasPage />
}
