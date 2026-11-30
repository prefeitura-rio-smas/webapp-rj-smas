import type { Metadata } from "next"
import { CartaoProtegePage } from "@/components/pages/cartao-protege-page"

export const metadata: Metadata = {
  title: "Cartão Protege SUAS",
}

export default function CartaoProtege() {
  return <CartaoProtegePage />
}
