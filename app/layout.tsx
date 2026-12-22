import type React from "react"
import type { Metadata, Viewport } from "next"
import { PreferencesProvider } from "@/components/preferences-provider"
import { AppShell } from "@/components/layout/app-shell"
import { MotionProvider } from "@/components/motion/primitives"
import { SiteConfigProvider } from "@/components/site-config-provider"
import "./globals.css"

export const metadata: Metadata = {
  title: {
    default: "Sistema Integrado SMAS-Rio",
    template: "%s | SMAS-Rio",
  },
  description: "Sistema Integrado da Secretaria Municipal de Assistência Social do Rio de Janeiro",
  icons: {
    icon: "/favicon.ico",
  },
}

export const viewport: Viewport = {
  themeColor: "#13335F",
}

const PREFS_INIT_SCRIPT = `(function(){try{var s=[100,106.25,112.5,125,137.5,150];var d=document.documentElement;var raw=localStorage.getItem('smas-prefs');if(raw){var p=JSON.parse(raw);if(p.theme==='dark')d.classList.add('dark');if(p.highContrast)d.classList.add('hc');var idx=typeof p.fontStep==='number'?Math.max(0,Math.min(s.length-1,Math.round(p.fontStep))):1;d.style.setProperty('--font-scale',s[idx]+'%');}else{if(window.matchMedia&&window.matchMedia('(prefers-contrast: more)').matches)d.classList.add('hc');d.style.setProperty('--font-scale',s[1]+'%');}}catch(e){}})();`

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" suppressHydrationWarning>
      <head>
        <link rel="icon" href="/favicon.ico" sizes="any" />
        <script dangerouslySetInnerHTML={{ __html: PREFS_INIT_SCRIPT }} />
      </head>
      <body className="min-h-screen bg-background text-foreground font-sans">
        <MotionProvider>
          <PreferencesProvider>
            <SiteConfigProvider>
              <AppShell>{children}</AppShell>
            </SiteConfigProvider>
          </PreferencesProvider>
        </MotionProvider>
      </body>
    </html>
  )
}
