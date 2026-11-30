import type { Metadata } from "next"
import { DocumentacaoPage } from "@/components/pages/documentacao-page"

export const metadata: Metadata = {
  title: "Documentação — Proteção Social Básica",
}

export default function Documentacao() {
  return <DocumentacaoPage />
}
