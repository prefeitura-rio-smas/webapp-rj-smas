import type { Metadata } from "next"
import { HomePage } from "@/components/pages/home-page"

export const metadata: Metadata = {
  title: "Início",
}

export default function Home() {
  return <HomePage />
}
