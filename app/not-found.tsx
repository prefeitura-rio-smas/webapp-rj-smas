import Link from "next/link"
import { ArrowLeft } from "lucide-react"

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-xl flex-col items-start rounded-2xl border border-border bg-card p-8 shadow-sm sm:p-10 hc:border-2">
      <p className="text-sm font-semibold uppercase tracking-wider text-accent-foreground">
        Erro 404
      </p>
      <h1 className="mt-2 text-3xl font-bold text-foreground">Página não encontrada</h1>
      <p className="mt-3 text-base text-muted-foreground">
        O endereço acessado não existe ou foi movido dentro do Sistema Integrado SMAS-Rio.
      </p>
      <Link
        href="/"
        className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-xl bg-primary px-5 py-3 text-base font-semibold text-primary-foreground transition-opacity hover:opacity-90"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        <span>Voltar para o início</span>
      </Link>
    </div>
  )
}
