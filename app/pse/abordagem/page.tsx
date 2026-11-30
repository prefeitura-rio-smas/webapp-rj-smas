import type { Metadata } from "next"
import { AbordagemSocialPage } from "@/components/pages/abordagem-social-page"

export const metadata: Metadata = {
  title: "Abordagem Social",
}

export default function AbordagemSocial() {
  return <AbordagemSocialPage />
}
