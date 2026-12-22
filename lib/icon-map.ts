import {
  BarChart2,
  BookText,
  ClipboardList,
  CreditCard,
  Download,
  Edit3,
  FileText,
  HeartPulse,
  Home,
  IdCard,
  LayoutDashboard,
  LineChart,
  Shield,
  ShieldCheck,
  Users,
} from "lucide-react"
import type { IconName } from "@/lib/site-config"

export const ICON_MAP = {
  BarChart2,
  BookText,
  ClipboardList,
  CreditCard,
  Download,
  Edit3,
  FileText,
  HeartPulse,
  Home,
  IdCard,
  LayoutDashboard,
  LineChart,
  Shield,
  ShieldCheck,
  Users,
}

export function getIcon(name: string) {
  return ICON_MAP[name as IconName] ?? Home
}
