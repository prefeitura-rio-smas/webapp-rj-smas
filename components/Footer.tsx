import React from "react"

const Footer = () => {
  const year = new Date().getFullYear()

  return (
    <footer className="mt-auto border-t border-border bg-card text-foreground hc:border-t-2">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-10">
        <div className="grid gap-8 text-[0.95rem] md:grid-cols-3">
          <div>
            <p className="font-semibold text-foreground">
              Prefeitura da Cidade do Rio de Janeiro
            </p>
            <p className="mt-1 text-muted-foreground">
              Secretaria Municipal de Assistência Social
            </p>
          </div>

          <div>
            <p className="font-semibold text-foreground">Contatos</p>
            <div className="mt-1 flex flex-col gap-1">
              <a
                href="mailto:gdados.smas@prefeitura.rio"
                className="w-fit font-medium text-accent-foreground hover:underline"
              >
                gdados.smas@prefeitura.rio
              </a>
              <a
                href="tel:+552129761221"
                className="w-fit font-medium text-accent-foreground hover:underline"
              >
                (21) 2976-1221
              </a>
            </div>
          </div>

          <div>
            <p className="font-semibold text-foreground">Endereço</p>
            <p className="mt-1 text-muted-foreground">
              Rua Afonso Cavalcanti, 455 | Sala 548 | CASS - Cidade Nova
            </p>
          </div>
        </div>

        <div className="mt-8 border-t border-border pt-6 text-sm text-muted-foreground">
          © {year} Prefeitura da Cidade do Rio de Janeiro
        </div>
      </div>
    </footer>
  )
}

export default Footer
