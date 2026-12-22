export type IconName =
  | "ShieldCheck"
  | "Shield"
  | "IdCard"
  | "LineChart"
  | "HeartPulse"
  | "CreditCard"
  | "Home"
  | "BookText"
  | "Users"
  | "ClipboardList"
  | "BarChart2"
  | "LayoutDashboard"
  | "Edit3"
  | "FileText"
  | "Download"

export type ConfigLink = {
  id: string
  title: string
  description: string
  href: string
  external: boolean
  targetType: "link" | "page"
  pageSlug?: string
  pageTitle?: string
  pageDescription?: string
  icon: IconName
  partitionId?: string
}

export type ConfigSection = {
  id: string
  title: string
  shortTitle: string
  description: string
  href: string
  icon: IconName
  items: ConfigLink[]
  partitions?: Partition[]
  partitionId?: string
}

export type ConfigPage = {
  id: string
  route: string
  title: string
  description: string
  eyebrow: string
  partitions: Partition[]
  items: ConfigLink[]
}

export type Partition = {
  id: string
  title: string
  showTitle: boolean
  layout: "cards" | "compact" | "wide"
  gridColumns: 1 | 2 | 3 | 4
}

export type SiteConfig = {
  layout: "cards" | "compact" | "wide"
  gridColumns: 1 | 2 | 3 | 4
  primaryColor: string
  accentColor: string
  surfaceColor: string
  cornerRadius: "small" | "medium" | "large"
  sections: ConfigSection[]
  partitions: Partition[]
  pages: ConfigPage[]
}

export const ICON_OPTIONS: IconName[] = [
  "ShieldCheck",
  "Shield",
  "IdCard",
  "LineChart",
  "HeartPulse",
  "CreditCard",
  "Home",
  "BookText",
  "Users",
  "ClipboardList",
  "BarChart2",
  "LayoutDashboard",
  "Edit3",
  "FileText",
  "Download",
]

export const ORIGINAL_THEME = {
  primaryColor: "#13335F",
  accentColor: "#006B99",
  surfaceColor: "#FFFFFF",
  layout: "cards" as const,
  gridColumns: 2 as const,
  cornerRadius: "large" as const,
}
