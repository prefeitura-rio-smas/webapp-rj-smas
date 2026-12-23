"use client"

import { useState } from "react"
import { createRoot } from "react-dom/client"
import {
  AlertTriangle,
  ArrowLeft,
  BarChart3,
  BookOpen,
  Check,
  ChevronRight,
  ClipboardList,
  Copy,
  Edit3,
  ExternalLink,
  Eye,
  FileText,
  GitBranch,
  GripVertical,
  HelpCircle,
  History,
  LayoutDashboard,
  LayoutGrid,
  Maximize2,
  Minimize2,
  Monitor,
  Moon,
  PanelLeftClose,
  Pencil,
  Plus,
  RotateCcw,
  Save,
  SlidersHorizontal,
  Trash2,
  Users,
  X,
  ZoomIn,
  ZoomOut,
} from "lucide-react"
import { LinkCard } from "@/components/ui-kit/link-card"
import { ActionGroupCard } from "@/components/ui-kit/action-group-card"
import { SegmentedControl } from "@/components/ui-kit/segmented-control"

interface TrainingManualModalProps {
  open: boolean
  onClose: () => void
}

const CHAPTERS = [
  { id: "visao-geral", title: "1. Visão geral do Construtor" },
  { id: "particoes", title: "2. Partições e grades" },
  { id: "seletores", title: "3. Seletores de abas" },
  { id: "cards", title: "4. Cards, Destaque e Em breve" },
  { id: "mapa", title: "5. Mapa de rotas e Tela cheia" },
  { id: "publicacao", title: "6. Salvar, Auditoria e Métricas" },
] as const

type ChapterId = (typeof CHAPTERS)[number]["id"]

export function TrainingManualModal({ open, onClose }: TrainingManualModalProps) {
  if (!open) return null

  const openInNewTab = () => {
    onClose()
    const win = window.open("", "_blank")
    if (!win) return
    win.document.title = "Manual do Construtor — SMAS-Rio"
    win.document.documentElement.className = document.documentElement.className
    // Copy stylesheets so Tailwind and theme variables render identically in the standalone tab
    document.querySelectorAll('link[rel="stylesheet"], style').forEach((node) => {
      win.document.head.appendChild(node.cloneNode(true))
    })
    win.document.body.className = "configurar-shell bg-slate-50 text-slate-900 antialiased"
    const mount = win.document.createElement("div")
    mount.id = "manual-root"
    win.document.body.appendChild(mount)
    const root = createRoot(mount)
    root.render(<TrainingManualBody standalone />)
  }

  return (
    <div
      className="fixed inset-0 z-[120] flex items-center justify-center bg-slate-950/45 p-3 backdrop-blur-sm sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-label="Manual de treinamento do Construtor de Interface"
    >
      <button type="button" className="absolute inset-0 cursor-default" aria-label="Fechar manual" onClick={onClose} />

      <div className="relative z-10 flex h-[92vh] w-full max-w-[94vw] flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl xl:max-w-7xl">
        <header className="flex shrink-0 items-center justify-between gap-3 border-b border-slate-200 bg-white px-5 py-4">
          <div className="flex items-center gap-3">
            <span className="flex size-10 items-center justify-center rounded-xl bg-[#13335F] text-white shadow-sm">
              <BookOpen className="size-5" />
            </span>
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider text-[#006B99]">Guia de Treinamento</p>
              <h2 className="text-base font-bold text-slate-950 sm:text-lg">Manual Completo do Construtor SMAS-Rio</h2>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={openInNewTab}
              title="Abrir manual em uma nova aba"
              aria-label="Abrir manual em uma nova aba"
              className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-slate-200 px-3 text-xs font-bold text-slate-700 hover:border-[#006B99] hover:bg-sky-50 hover:text-[#006B99]"
            >
              <ExternalLink className="size-4" />
              <span className="hidden sm:inline">Abrir em nova aba</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Fechar manual"
              className="flex size-10 items-center justify-center rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-50 hover:text-slate-900"
            >
              <X className="size-5" />
            </button>
          </div>
        </header>

        <TrainingManualBody />
      </div>
    </div>
  )
}

function TrainingManualBody({ standalone = false }: { standalone?: boolean }) {
  const [chapter, setChapter] = useState<ChapterId>("visao-geral")
  const [demoYear, setDemoYear] = useState("2025")

  return (
    <div className={standalone ? "mx-auto flex min-h-screen max-w-7xl flex-col bg-white shadow-sm" : "flex min-h-0 flex-1 flex-col"}>
      {standalone && (
        <header className="flex shrink-0 items-center gap-3 border-b border-slate-200 bg-white px-6 py-4">
          <span className="flex size-10 items-center justify-center rounded-xl bg-[#13335F] text-white shadow-sm">
            <BookOpen className="size-5" />
          </span>
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wider text-[#006B99]">Guia de Treinamento</p>
            <h1 className="text-lg font-bold text-slate-950">Manual Completo do Construtor SMAS-Rio</h1>
          </div>
        </header>
      )}
      <div className="flex min-h-0 flex-1 flex-col md:flex-row">
        <nav
          aria-label="Capítulos do manual"
          className="flex shrink-0 gap-1 overflow-x-auto border-b border-slate-200 bg-slate-50/70 p-3 md:w-64 md:flex-col md:overflow-y-auto md:border-b-0 md:border-r"
        >
            {CHAPTERS.map((item) => {
              const active = chapter === item.id
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setChapter(item.id)}
                  className={`flex shrink-0 items-center justify-between gap-2 rounded-xl px-3 py-2.5 text-left text-xs font-bold transition-colors ${
                    active
                      ? "bg-[#13335F] text-white shadow-sm"
                      : "text-slate-600 hover:bg-white hover:text-slate-900"
                  }`}
                >
                  <span>{item.title}</span>
                  <ChevronRight className={`hidden size-3.5 md:block ${active ? "text-white" : "text-slate-400"}`} />
                </button>
              )
            })}
          </nav>

          <div className="flex-1 overflow-y-auto p-5 sm:p-7">
            {chapter === "visao-geral" && (
              <div className="space-y-5">
                <div>
                  <h3 className="text-lg font-bold text-slate-950">1. Visão geral do Construtor (Passo a Passo)</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                    Esta é a tela principal onde você monta todo o sistema sem precisar saber programação. A tela é dividida em <strong>Barra Superior</strong> + <strong>3 Colunas</strong> (Esquerda, Centro e Direita).
                  </p>
                </div>

                {/* Barra Superior */}
                <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-4 space-y-3">
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-500">1. Barra Superior (Topo da tela)</p>
                  <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2">
                    <div className="flex items-center gap-2">
                      <span className="inline-flex size-8 items-center justify-center rounded-lg border border-slate-200 text-slate-600">
                        <ArrowLeft className="size-4" />
                      </span>
                      <span className="text-xs font-bold text-slate-900">Construtor</span>
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700">
                        <span className="size-1.5 rounded-full bg-emerald-500" /> Todas as alterações salvas
                      </span>
                    </div>
                    <div className="inline-flex rounded-lg border border-slate-200 bg-slate-100 p-0.5 text-[11px] font-bold">
                      <span className="inline-flex items-center gap-1 rounded-md bg-white px-2.5 py-1 text-slate-900 shadow-sm">
                        <LayoutGrid className="size-3" /> Editor
                      </span>
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 text-slate-600">
                        <GitBranch className="size-3" /> Todas as páginas
                      </span>
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 text-slate-600">
                        <History className="size-3" /> Auditoria
                      </span>
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 text-slate-600">
                        <BarChart3 className="size-3" /> Métricas
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span className="inline-flex size-8 items-center justify-center rounded-lg border border-slate-200 text-slate-600">
                        <HelpCircle className="size-3.5" />
                      </span>
                      <span className="inline-flex size-8 items-center justify-center rounded-lg border border-slate-200 text-slate-600">
                        <Moon className="size-3.5" />
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-lg border border-amber-300 bg-amber-50 px-2 py-1 text-[10px] font-bold text-amber-800">
                        <AlertTriangle className="size-3" /> Alertas
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-lg bg-[#13335F] px-2.5 py-1.5 text-[11px] font-bold text-white">
                        <Save className="size-3" /> Salvar
                      </span>
                    </div>
                  </div>
                  <ul className="space-y-1.5 text-xs leading-relaxed text-slate-600">
                    <li><strong>Seta (←):</strong> sai do construtor e volta para o portal público.</li>
                    <li><strong>Bolinha verde / amarela:</strong> avisa se tudo já está salvo ou se há edições pendentes.</li>
                    <li><strong>Editor / Todas as páginas / Auditoria / Métricas:</strong> alterna entre editar a tela, ver o mapa geral de rotas, consultar o histórico de alterações ou acompanhar os acessos por painel.</li>
                    <li><strong>Alertas (amarelo):</strong> aparece quando há links sem destino ou rotas duplicadas, permitindo revisar antes de salvar.</li>
                    <li><strong>Lua / Sol:</strong> ativa o modo noturno no painel e simula como o site fica no escuro.</li>
                    <li><strong>Salvar:</strong> grava tudo no banco de dados. Nada vai para o ar antes de clicar aqui.</li>
                  </ul>
                </div>

                {/* Coluna Esquerda */}
                <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-bold uppercase tracking-wider text-[#006B99]">2. Coluna da Esquerda — Aparência</p>
                    <span className="inline-flex items-center gap-1 rounded-md border border-slate-200 px-2 py-0.5 text-[10px] font-semibold text-slate-500">
                      <PanelLeftClose className="size-3" /> Recolher
                    </span>
                  </div>
                  <div className="grid gap-3 sm:grid-cols-3">
                    <div className="rounded-lg border border-slate-100 bg-slate-50/70 p-3">
                      <p className="text-xs font-bold text-slate-800">Partições</p>
                      <p className="mt-1 text-[11px] leading-relaxed text-slate-600">
                        Clique em qual &ldquo;andar&rdquo; (ex.: <em>Geral</em>) você quer mexer. Cada partição tem seu próprio formato e número de colunas, sem misturar com as outras.
                      </p>
                    </div>
                    <div className="rounded-lg border border-slate-100 bg-slate-50/70 p-3">
                      <p className="text-xs font-bold text-slate-800">Modelo da página</p>
                      <div className="mt-1.5 flex gap-1.5 text-[10px] font-bold">
                        <span className="rounded-md border border-[#006B99] bg-sky-50 px-2 py-1 text-[#006B99]">Cards</span>
                        <span className="rounded-md border border-slate-200 bg-white px-2 py-1 text-slate-600">Lista</span>
                        <span className="rounded-md border border-slate-200 bg-white px-2 py-1 text-slate-600">Faixa</span>
                      </div>
                      <p className="mt-1.5 text-[11px] text-slate-600">Escolhe o visual dos botões daquela partição.</p>
                    </div>
                    <div className="rounded-lg border border-slate-100 bg-slate-50/70 p-3">
                      <p className="text-xs font-bold text-slate-800">Grade da página</p>
                      <div className="mt-1.5 flex gap-1 text-[10px] font-bold">
                        <span className="rounded border border-slate-200 bg-white px-2 py-1 text-slate-600">1 col</span>
                        <span className="rounded border border-[#006B99] bg-sky-50 px-2 py-1 text-[#006B99]">2 col</span>
                        <span className="rounded border border-slate-200 bg-white px-2 py-1 text-slate-600">3 col</span>
                        <span className="rounded border border-slate-200 bg-white px-2 py-1 text-slate-600">4 col</span>
                      </div>
                      <p className="mt-1.5 text-[11px] text-slate-600">Quantos cards cabem lado a lado no computador.</p>
                    </div>
                  </div>
                </div>

                {/* Coluna Central */}
                <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-2.5">
                  <p className="text-xs font-bold uppercase tracking-wider text-[#006B99]">3. Centro — Visualização ao Vivo (Preview)</p>
                  <ul className="space-y-1.5 text-xs leading-relaxed text-slate-600">
                    <li><strong>Seletor de tela (<code className="rounded bg-slate-100 px-1">Início ▾</code>):</strong> troque rapidamente entre a página inicial e qualquer página interna do portal.</li>
                    <li><strong>Desktop / Tablet / Mobile:</strong> teste como a página se adapta a telas grandes, tablets ou celulares.</li>
                    <li><strong>Arrastar os cards (<GripVertical className="inline size-3.5 text-slate-400" />):</strong> clique e segure um card para mudar a ordem dele ou arrastá-lo para outra partição. Ao clicar em um card, ele fica selecionado na coluna da direita.</li>
                    <li><strong>Canto azul inferior direito:</strong> puxe para aumentar ou diminuir o tamanho da janela de preview.</li>
                  </ul>
                </div>

                {/* Coluna Direita */}
                <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-3">
                  <p className="text-xs font-bold uppercase tracking-wider text-[#006B99]">4. Coluna da Direita — Editar Textos, Partições e Botões</p>
                  <div className="space-y-2 text-xs leading-relaxed text-slate-600">
                    <p>
                      <strong>Banner e aviso do Início:</strong> quando você está editando a tela inicial, o primeiro bloco da direita permite mudar o subtítulo, título e descrição do banner azul, além de publicar um <em>Aviso global</em> no topo (Informativo azul ou Alerta amarelo).
                    </p>
                    <p>
                      <strong>Barra de caminho no topo (<code className="rounded bg-slate-100 px-1">Início &gt; ...</code> + <code className="rounded bg-slate-100 px-1">← Voltar</code>):</strong> aparece nas páginas internas para mostrar onde você está e voltar um nível.
                    </p>
                    <p>
                      <strong>Detalhes (<Edit3 className="inline size-3.5 text-slate-600" />) e Excluir (<Trash2 className="inline size-3.5 text-red-500" />):</strong> o botão <em>Detalhes</em> abre a janela para trocar título, descrição, endereço (rota) e ícone da página atual. A lixeira apaga a página inteira (pedindo confirmação antes).
                    </p>
                    <p>
                      <strong>Partições desta página:</strong> onde você renomeia os andares, cria novos andares (<em>+ Adicionar partição</em>), mostra/esconde o título do andar ou ativa o <em>Seletor de abas</em>.
                    </p>
                    <div className="rounded-lg border border-slate-100 bg-slate-50/70 p-3">
                      <p className="font-bold text-slate-800">Botões e links (+ Criar novo)</p>
                      <p className="mt-1 text-[11px] text-slate-600">Cada item da lista tem 3 ícones na direita:</p>
                      <div className="mt-2 flex flex-wrap gap-3 text-[11px]">
                        <span className="inline-flex items-center gap-1.5 font-medium text-slate-700">
                          <Copy className="size-3.5 text-[#006B99]" /> <strong>Duplicar:</strong> cria uma cópia pronta para editar
                        </span>
                        <span className="inline-flex items-center gap-1.5 font-medium text-slate-700">
                          <Edit3 className="size-3.5 text-[#006B99]" /> <strong>Editar:</strong> muda título, link, ícone, Destaque ou Em breve
                        </span>
                        <span className="inline-flex items-center gap-1.5 font-medium text-slate-700">
                          <Trash2 className="size-3.5 text-red-500" /> <strong>Excluir:</strong> apaga o botão
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {chapter === "particoes" && (
              <div className="space-y-5">
                <div>
                  <h3 className="text-lg font-bold text-slate-950">2. Partições e grades (Andares da Página)</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                    Imagine uma página como um prédio dividido em <strong>andares</strong> chamados de <strong>Partições</strong>. Cada partição pode ter seu próprio título, seu próprio modelo e sua própria quantidade de colunas — permitindo misturar um card largo (1 coluna) no topo com vários cards menores (3 colunas) logo abaixo.
                  </p>
                </div>

                <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-4 space-y-3">
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Exemplo visual de mistura de grades na mesma tela</p>
                  <div className="space-y-2 rounded-xl border border-slate-200 bg-white p-3">
                    <div className="rounded-lg border border-sky-200 bg-sky-50/50 px-3 py-2 text-xs font-semibold text-[#006B99]">
                      Partição 1 (1 coluna, sem título) — Ex.: Formulário principal em largura total
                    </div>
                    <div className="flex items-center gap-2 pt-1">
                      <span className="text-[11px] font-bold text-slate-700">Partição 2 (3 colunas, com título visível)</span>
                      <span className="h-px flex-1 bg-slate-200" />
                    </div>
                    <div className="grid grid-cols-3 gap-2 text-center text-[11px] font-medium text-slate-600">
                      <div className="rounded-lg border border-slate-200 bg-slate-50 py-2">Card 1</div>
                      <div className="rounded-lg border border-slate-200 bg-slate-50 py-2">Card 2</div>
                      <div className="rounded-lg border border-slate-200 bg-slate-50 py-2">Card 3</div>
                    </div>
                  </div>
                </div>

                <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-3">
                  <p className="text-xs font-bold uppercase tracking-wider text-[#006B99]">Passo a passo para configurar</p>
                  <ol className="list-decimal space-y-2 pl-5 text-xs leading-relaxed text-slate-600">
                    <li>
                      <strong>Criar um novo andar:</strong> na coluna da direita, abra <em>Partições desta página</em> e clique em <span className="inline-flex items-center gap-1 rounded border border-dashed border-slate-300 px-1.5 py-0.5 font-bold text-slate-700"><Plus className="size-3" /> Adicionar partição</span>.
                    </li>
                    <li>
                      <strong>Nome e título visível:</strong> digite o nome da partição. Se quiser que apareça uma linha separadora e o título na tela, marque <span className="inline-flex items-center gap-1 font-semibold text-slate-800"><Check className="size-3.5 text-[#006B99]" /> Exibir título e separador</span>. A partição <em>Geral</em> vem desmarcada por padrão para não mostrar linha à toa.
                    </li>
                    <li>
                      <strong>Escolher colunas só daquela partição:</strong> na coluna da <strong>esquerda</strong> (<em>Aparência &gt; Partições</em>), clique no nome da partição desejada e depois escolha o <em>Modelo</em> (Cards, Lista, Faixa) e a <em>Grade</em> (1, 2, 3 ou 4 colunas).
                    </li>
                    <li>
                      <strong>Mover botões entre partições:</strong> no preview central, arraste qualquer card e solte dentro de outro andar, ou abra a edição do botão e mude o campo <em>Partição desta página</em>.
                    </li>
                    <li>
                      <strong>Excluir partição (<Trash2 className="inline size-3.5 text-red-500" />):</strong> apaga o andar e todos os botões dentro dele (o sistema pede confirmação antes).
                    </li>
                  </ol>
                </div>
              </div>
            )}

            {chapter === "seletores" && (
              <div className="space-y-5">
                <div>
                  <h3 className="text-lg font-bold text-slate-950">3. Seletores de abas (Ano, Público, Gênero...)</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                    Permite alternar os botões exibidos dentro de uma partição sem duplicar a página inteira. Teste abaixo clicando entre <strong>2025</strong> e <strong>2024</strong>:
                  </p>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-slate-50/50 p-4">
                  <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <p className="text-sm font-bold text-slate-900">Painéis de Monitoramento (Exemplo)</p>
                      <p className="text-xs text-slate-500">Clique nas abas ao lado para ver os cards mudarem.</p>
                    </div>
                    <SegmentedControl
                      label="Ano dos painéis"
                      options={["2025", "2024"]}
                      value={demoYear}
                      onChange={setDemoYear}
                    />
                  </div>
                  <div className="grid gap-3 sm:grid-cols-2">
                    {demoYear === "2025" ? (
                      <>
                        <LinkCard title="Abordagem Social 2025" href="#demo" external icon={LayoutDashboard} />
                        <LinkCard title="Painel Geral 2025" href="#demo" external icon={ClipboardList} />
                      </>
                    ) : (
                      <>
                        <LinkCard title="Abordagem Social 2024" href="" comingSoon icon={LayoutDashboard} />
                        <LinkCard title="Painel Geral 2024" href="" comingSoon icon={ClipboardList} />
                      </>
                    )}
                  </div>
                </div>

                <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-3">
                  <p className="text-xs font-bold uppercase tracking-wider text-[#006B99]">Passo a passo completo</p>
                  <ol className="list-decimal space-y-2 pl-5 text-xs leading-relaxed text-slate-600">
                    <li>
                      <strong>Ative o seletor:</strong> na barra direita, dentro da partição desejada, marque a caixinha <strong>Seletor de abas</strong>.
                    </li>
                    <li>
                      <strong>Dê um nome e crie as opções:</strong> preencha o <em>Rótulo do seletor</em> (ex.: <em>Ano dos painéis</em> ou <em>Público</em>) e cadastre cada botão do seletor usando <strong>+ Adicionar opção</strong> (ex.: <code className="rounded bg-slate-100 px-1">2025</code>, <code className="rounded bg-slate-100 px-1">2024</code>).
                    </li>
                    <li>
                      <strong>Duplique o botão existente:</strong> na lista <em>Botões e links</em>, clique no ícone <Copy className="inline size-3.5 text-[#006B99]" /> <strong>Duplicar</strong> para criar uma cópia rápida sem precisar digitar tudo de novo.
                    </li>
                    <li>
                      <strong>Vincule cada botão à sua aba:</strong> abra a edição (<Edit3 className="inline size-3.5 text-[#006B99]" />) e no campo <strong>Aba / Variante</strong> escolha em qual opção o botão deve aparecer (ou deixe em <em>Todas as abas</em> para ele ficar sempre visível).
                    </li>
                    <li>
                      <strong>Teste na hora:</strong> o seletor já funciona ao vivo no preview central e no mapa de rotas!
                    </li>
                  </ol>
                </div>
              </div>
            )}

            {chapter === "cards" && (
              <div className="space-y-5">
                <div>
                  <h3 className="text-lg font-bold text-slate-950">4. Cards, Destaque, Em breve e Blocos Agrupados</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                    Estes são os componentes reais renderizados no portal e configuráveis no modal <strong>Editar botão ou link</strong>:
                  </p>
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                  <div className="flex flex-col gap-2">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Perfil Destaque + Selo</p>
                    <div className="flex-1 pt-1">
                      <LinkCard
                        title="Preenchimento 2025"
                        description="Fundo realçado e selo configurável no título."
                        href="#demo"
                        external
                        highlighted
                        badge="Formulário ativo"
                        icon={ClipboardList}
                      />
                    </div>
                  </div>
                  <div className="flex flex-col gap-2">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Estado Em breve (sem clique)</p>
                    <div className="flex-1 pt-1">
                      <LinkCard
                        title="Documentação"
                        description="Marque 'Em breve' ou deixe o destino vazio."
                        href=""
                        comingSoon
                        icon={FileText}
                      />
                    </div>
                  </div>
                </div>

                <div className="flex flex-col gap-2 pt-1">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Bloco com Sub-botões agrupados</p>
                  <div className="pt-1">
                    <ActionGroupCard
                      title="Abordagem Social"
                      description="Use '+ Adicionar botão interno' no modal do botão."
                      icon={Users}
                      actions={[
                        { label: "Painel de Vagas", href: "#demo" },
                        { label: "Série Histórica", href: "" },
                      ]}
                    />
                  </div>
                </div>

                <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-2.5">
                  <p className="text-xs font-bold uppercase tracking-wider text-[#006B99]">O que cada opção dentro do modal faz</p>
                  <ul className="space-y-1.5 text-xs leading-relaxed text-slate-600">
                    <li><strong>Link externo vs Página:</strong> escolha <em>Link externo</em> para abrir um site/formulário (SIURB, Drive, Survey123) em nova aba, ou <em>Página</em> para criar automaticamente uma nova tela interna do portal (ex.: <code className="rounded bg-slate-100 px-1">/pagina/meu-painel</code>).</li>
                    <li><strong>Marcar como &ldquo;Em breve&rdquo;:</strong> desabilita o clique e exibe o selo cinza <em>Em breve</em> — ótimo porque preserva o link digitado caso você queira reativar depois.</li>
                    <li><strong>Perfil &ldquo;Destaque&rdquo;:</strong> dá fundo azulado suave ao card e exibe um selo personalizável (como <em>Formulário ativo</em>, <em>Novo</em> ou qualquer texto livre).</li>
                    <li><strong>Sub-botões agrupados:</strong> clicando em <em>+ Adicionar botão interno</em>, o card vira um bloco agrupador com vários botões dentro (cada um com seu próprio link e opção de <em>Em breve</em>).</li>
                  </ul>
                </div>
              </div>
            )}

            {chapter === "mapa" && (
              <div className="space-y-5">
                <div>
                  <h3 className="text-lg font-bold text-slate-950">5. Mapa de rotas, Recursos Globais e Tela cheia</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                    Em <strong>Todas as páginas → Exibir mapa</strong>, você visualiza toda a árvore do sistema do <em>Início</em> até cada botão final.
                  </p>
                </div>

                <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-4 space-y-3">
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Cores do Mapa</p>
                  <div className="flex flex-wrap gap-2 text-xs">
                    <span className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 font-semibold text-slate-700">
                      <span className="size-3 rounded-sm bg-[#13335F]" /> Início
                    </span>
                    <span className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 font-semibold text-slate-700">
                      <span className="size-3 rounded-sm bg-[#006B99]" /> Tela
                    </span>
                    <span className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 font-semibold text-slate-700">
                      <span className="size-3 rounded-sm bg-indigo-600" /> Seletor
                    </span>
                    <span className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 font-semibold text-slate-700">
                      <span className="size-3 rounded-sm bg-slate-400" /> Bloco
                    </span>
                    <span className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 font-semibold text-slate-700">
                      <span className="size-3 rounded-sm bg-amber-500" /> Link
                    </span>
                    <span className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1.5 font-semibold text-emerald-800">
                      <span className="size-3 rounded-sm bg-emerald-600" /> Recurso global
                    </span>
                  </div>
                </div>

                <div className="grid gap-3 sm:grid-cols-2 text-xs text-slate-600">
                  <div className="rounded-xl border border-slate-200 p-3.5 space-y-2">
                    <p className="font-bold text-slate-900">Conectar, Desligar e Recursos Globais</p>
                    <p className="leading-relaxed">
                      Arraste pelo botão azul <span className="inline-flex size-4 items-center justify-center rounded-full bg-[#006B99] text-[10px] text-white">+</span> até um destino destacado em verde. Ao ligar um botão já existente a outra página, ele vira um <strong>Recurso global</strong> (verde) acessível pelas duas telas.
                    </p>
                    <p className="leading-relaxed">
                      Para remover uma ligação, passe o mouse sobre a linha, clique no <strong>×</strong> e em <strong>Desligar</strong>: apenas a linha some, o card continua no mapa para você religar onde quiser. Para apagar o card de vez, use a lixeira <Trash2 className="inline size-3.5 text-red-500" />.
                    </p>
                  </div>
                  <div className="rounded-xl border border-slate-200 p-3.5 space-y-2">
                    <p className="font-bold text-slate-900">Navegação, Zoom e Tela cheia</p>
                    <p className="leading-relaxed">
                      Use os botões <ZoomOut className="mx-0.5 inline size-3.5 align-text-bottom text-slate-700" /> / <ZoomIn className="mx-0.5 inline size-3.5 align-text-bottom text-slate-700" /> ou <code className="rounded bg-slate-100 px-1.5 py-0.5">Ctrl + Roda</code> para dar zoom, e arraste o fundo pontilhado para mover o mapa.
                    </p>
                    <p className="leading-relaxed">
                      Em <strong>Tela cheia</strong> (<Maximize2 className="mx-0.5 inline size-3.5 align-text-bottom text-slate-700" />), a legenda vira uma ilha flutuante na base. O ícone <Eye className="mx-0.5 inline size-3.5 align-text-bottom text-[#006B99]" /> abre o resumo lateral e o botão <Pencil className="mx-0.5 inline size-3.5 align-text-bottom text-[#13335F]" /> abre o editor sem sair da tela cheia. Para sair, clique em <Minimize2 className="mx-0.5 inline size-3.5 align-text-bottom text-slate-700" /> ou pressione <code className="rounded bg-slate-100 px-1.5 py-0.5">Esc</code>.
                    </p>
                  </div>
                </div>

                <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-2">
                  <p className="text-xs font-bold uppercase tracking-wider text-[#006B99]">Botões da barra superior do mapa</p>
                  <ul className="grid gap-1.5 text-xs text-slate-600 sm:grid-cols-2">
                    <li><strong>+ Nova seção no Início:</strong> cria um novo bloco ligado direto à página inicial.</li>
                    <li><strong>+ Nova tela no mapa:</strong> cria uma tela livre para você conectar onde quiser.</li>
                    <li><strong>+ Novo recurso compartilhado:</strong> cria um item global (verde) para várias páginas.</li>
                    <li><strong>Organizar nós:</strong> restaura o alinhamento automático limpo de toda a árvore.</li>
                  </ul>
                </div>
              </div>
            )}

            {chapter === "publicacao" && (
              <div className="space-y-5">
                <div>
                  <h3 className="text-lg font-bold text-slate-950">6. Salvar, Rascunho, Auditoria e Métricas</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                    Todas as alterações feitas no Editor ou no Mapa ficam pendentes até você clicar em <strong>Salvar</strong> no canto superior direito. Enquanto edita, um rascunho automático é guardado localmente no navegador para evitar perda de trabalho.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3 rounded-xl border border-slate-200 bg-slate-50/60 p-4">
                  <span className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600">
                    <RotateCcw className="size-3.5" /> Desfazer
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#13335F] px-4 py-2 text-xs font-bold text-white">
                    <Save className="size-3.5" /> Salvar
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700">
                    <Monitor className="size-3.5" /> Banco SQLite atualizado na hora
                  </span>
                </div>

                <ul className="space-y-2 text-xs leading-relaxed text-slate-600">
                  <li><strong>Rascunho automático e aviso ao sair:</strong> qualquer edição não salva é salva localmente em rascunho no navegador; se você fechar ou recarregar a aba antes de publicar, o navegador pede confirmação e, ao voltar, oferece os botões <strong>Restaurar rascunho</strong> ou <strong>Descartar</strong>.</li>
                  <li><strong>Desfazer:</strong> descarta todas as edições não salvas e volta para a última versão gravada no banco.</li>
                  <li><strong>Salvar e Validador:</strong> grava no SQLite (<code className="rounded bg-slate-100 px-1">data/smas.sqlite</code>), limpa o rascunho, sincroniza todas as telas abertas e registra a operação na aba <strong>Auditoria</strong>. Se houver links vazios ou rotas duplicadas, o botão amarelo de <strong>Alertas</strong> avisa antes de publicar.</li>
                  <li><strong>Ordem do menu lateral (Sidebar):</strong> ao editar o <em>Início</em>, o bloco <em>Ordem do menu lateral (Sidebar)</em> na coluna direita permite subir, descer ou ocultar seções e subitens na barra lateral sem alterar os cards da página inicial.</li>
                  <li><strong>Auditoria completa e Restauração:</strong> mostra exatamente cada campo alterado (<em>Antes → Depois</em>), permite buscar por texto, filtrar por tipo ou data, clicar em <strong>Restaurar</strong> para desfazer a alteração e voltar ao estado original anterior (<em>Antes</em>, marcando a data da restauração no próprio registro sem duplicar histórico) e <strong>Exportar/Importar</strong> backups <code className="rounded bg-slate-100 px-1">.json</code> ou <code className="rounded bg-slate-100 px-1">.sql</code>.</li>
                  <li><strong>Métricas de acesso:</strong> a aba <strong>Métricas</strong> contabiliza cliques em links externos agrupados por painel, com gráfico dos últimos 14 dias, filtro de <em>7 dias</em>, <em>30 dias</em>, <em>Tudo</em> ou <strong>Data / Período</strong> (calendário para um dia específico ou intervalo), filtro por painel ao clicar na barra, botão <strong>Copiar link</strong> no ranking, <strong>Exportar .csv</strong> e opção para zerar contadores.</li>
                  <li><strong>Acesso restrito e portal público:</strong> a tela de login (<code className="rounded bg-slate-100 px-1">/login</code>) é restrita à equipe de dados (<code className="rounded bg-slate-100 px-1">gdados.smas@prefeitura.rio</code>). Visitantes públicos não precisam de login e contam com busca rápida no topo, botão de estrela nos cards para fixar <em>Meus favoritos</em> localmente no navegador e o atalho de <em>Configurações</em> no rodapé da barra lateral.</li>
                </ul>

                <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-2.5">
                  <p className="text-xs font-bold uppercase tracking-wider text-[#006B99]">Checklist rápido antes de publicar</p>
                  <ol className="list-decimal space-y-1.5 pl-5 text-xs leading-relaxed text-slate-600">
                    <li>Confira no preview se os cards estão alinhados em <strong>Desktop</strong> e <strong>Mobile</strong>.</li>
                    <li>Se houver seletores (ex.: <em>2025 / 2024</em>), clique nas duas abas no preview para confirmar que os botões certos aparecem.</li>
                    <li>Clique em <strong>Salvar</strong> no canto superior direito e aguarde a bolinha verde <em>Todas as alterações salvas</em>.</li>
                    <li>Se precisar conferir quem fez uma mudança antiga, abra a aba <strong>Auditoria</strong> no topo da tela.</li>
                  </ol>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
  )
}
