"use client"

import { useEffect, useRef, useState } from "react"
import { motion } from "framer-motion"
import { LIQUID_SPRING } from "@/components/motion/primitives"

declare global {
  interface Window {
    google?: {
      accounts: {
        id: {
          initialize: (config: Record<string, unknown>) => void
          renderButton: (element: HTMLElement, config: Record<string, unknown>) => void
        }
      }
    }
  }
}

export default function LoginPage() {
  const buttonRef = useRef<HTMLDivElement>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID
    if (!clientId) {
      setError("O login institucional ainda não está configurado neste ambiente.")
      setLoading(false)
      return
    }

    const exchangeCredential = async (credential: string) => {
      setLoading(true)
      setError(null)
      const response = await fetch("/api/auth/google", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ credential }),
      })
      const data = await response.json().catch(() => ({}))
      if (!response.ok) {
        setError(data.error ?? "Falha ao entrar.")
        setLoading(false)
        return
      }
      const next = new URL(window.location.href).searchParams.get("next")
      window.location.assign(next?.startsWith("/") ? next : "/configurar")
    }

    const initialize = () => {
      if (!window.google || !buttonRef.current) return
      window.google.accounts.id.initialize({
        client_id: clientId,
        callback: (response: { credential?: string }) => {
          if (response.credential) void exchangeCredential(response.credential)
        },
        auto_select: false,
        cancel_on_tap_outside: false,
      })
      window.google.accounts.id.renderButton(buttonRef.current, {
        type: "standard",
        theme: "outline",
        size: "large",
        text: "continue_with",
        locale: "pt-BR",
      })
      setLoading(false)
    }

    if (window.google) {
      initialize()
      return
    }

    const script = document.createElement("script")
    script.src = "https://accounts.google.com/gsi/client"
    script.async = true
    script.onload = initialize
    script.onerror = () => {
      setError("Não foi possível carregar o login do Google.")
      setLoading(false)
    }
    document.head.appendChild(script)
  }, [])

  return (
    <main className="ambient-canvas flex min-h-screen items-center justify-center px-4">
      <motion.section
        initial={{ opacity: 0, y: 14, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={LIQUID_SPRING}
        className="w-full max-w-md rounded-2xl border border-border bg-card/95 p-8 shadow-xl backdrop-blur-xl hc:border-2 hc:bg-card"
      >
        <img src="/logo-prefeitura.png" alt="Prefeitura do Rio de Janeiro" className="h-10 dark:hidden" />
        <img src="/logo-prefeitura-escuro.png" alt="Prefeitura do Rio de Janeiro" className="hidden h-10 dark:block" />
        <h1 className="mt-8 text-2xl font-bold text-foreground">Acesso a Configurações</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Entre com sua conta Google autorizada da Prefeitura do Rio.
        </p>
        {error && (
          <div role="alert" className="mt-5 rounded-lg border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive">
            {error}
            {error.includes("não está configurado") && (
              <div className="mt-3 text-foreground">
                <p>Configure um OAuth 2.0 Client ID do Google:</p>
                <ol className="mt-2 list-decimal space-y-1 pl-5">
                  <li>
                    <a
                      className="underline underline-offset-4"
                      href="https://console.cloud.google.com/apis/credentials"
                      target="_blank"
                      rel="noreferrer"
                    >
                      Abrir credenciais do Google Cloud
                    </a>
                  </li>
                  <li>Adicionar <strong>http://localhost:3000</strong> em Origens JavaScript autorizadas.</li>
                  <li>Preencher as duas variaveis no <code>.env.local</code> com o mesmo Client ID.</li>
                </ol>
                <pre className="mt-3 overflow-x-auto rounded-lg bg-background p-3 text-xs text-foreground">
                  {`GOOGLE_CLIENT_ID=SEU_CLIENT_ID.apps.googleusercontent.com
NEXT_PUBLIC_GOOGLE_CLIENT_ID=SEU_CLIENT_ID.apps.googleusercontent.com`}
                </pre>
                <p className="mt-3">Depois reinicie o servidor com <strong>npm run dev</strong>.</p>
              </div>
            )}
          </div>
        )}
        {loading && (
          <p className="mt-6 text-center text-sm text-muted-foreground">Carregando login seguro...</p>
        )}
        <div ref={buttonRef} className="mt-4 flex min-h-11 items-center justify-center" />
        <p className="mt-6 text-xs text-muted-foreground">
          Somente a conta gdados.smas@prefeitura.rio pode acessar as configurações.
        </p>
      </motion.section>
    </main>
  )
}
