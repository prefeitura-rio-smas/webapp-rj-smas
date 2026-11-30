import type { Metadata } from "next"
import { FormulariosPage } from "@/components/pages/formularios-page"

export const metadata: Metadata = {
  title: "Formulários — Cadastro Único",
}

export default function Formularios() {
  return <FormulariosPage />
}
