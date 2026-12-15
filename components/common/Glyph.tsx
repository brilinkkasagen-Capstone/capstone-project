import {
  ArrowRight, Banknote, BarChart3, Bot, Briefcase, Building2, Check, CircleCheck, CircleX, Coins,
  CreditCard, Crown, CalendarDays, ClipboardList, Database, DoorOpen, Droplet, Eraser, FilePen,
  FolderOpen, HandCoins, HardDrive, HardHat, House, Landmark, Lightbulb, Lock, Monitor, Printer,
  Receipt, RefreshCw, Rocket, Scale, ScrollText, Settings, ShoppingCart, SlidersHorizontal,
  SlidersVertical, Smartphone, Sparkles, Sprout, Store, Tag, Target, Trash2, TrendingDown,
  TrendingUp, TriangleAlert, User, UserRound, Users, Wallet, WalletCards, X, Zap,
  type LucideIcon,
} from 'lucide-react'

/** Pemetaan karakter emoji lama ke ikon lucide, supaya semua ikon antarmuka bergaya sama. */
const ICONS: Record<string, LucideIcon> = {
  '💳': CreditCard, '🏦': Landmark, '⚠': TriangleAlert, '📊': BarChart3, '💵': Banknote,
  '💰': Wallet, '🧾': Receipt, '🔒': Lock, '📈': TrendingUp, '📉': TrendingDown, '👥': Users,
  '⚡': Zap, '🗄': Database, '✨': Sparkles, '🖨': Printer, '⚙': Settings, '🤖': Bot,
  '🚀': Rocket, '📱': Smartphone, '📲': Smartphone, '💸': HandCoins, '💡': Lightbulb,
  '👤': User, '🏪': Store, '🎯': Target, '🎚': SlidersHorizontal, '🎛': SlidersVertical,
  '🧹': Eraser, '🧑‍💼': UserRound, '🚪': DoorOpen, '🗓': CalendarDays, '🖴': HardDrive,
  '🔄': RefreshCw, '📜': ScrollText, '📋': ClipboardList, '💼': Briefcase, '👑': Crown,
  '🏠': House, '🌱': Sprout, '🪙': Coins, '🛒': ShoppingCart, '🗑': Trash2, '🗂': FolderOpen,
  '📝': FilePen, '💻': Monitor, '💧': Droplet, '👛': WalletCards, '👷': HardHat, '🏷': Tag,
  '🏢': Building2, '⚖': Scale, '✓': Check, '✕': X, '➔': ArrowRight, '✅': CircleCheck,
  '❌': CircleX,
}

const DOTS: Record<string, string> = {
  '🔴': 'bg-danger', '🟡': 'bg-warning', '🟢': 'bg-success', '⚪': 'bg-slate-300',
}

/** Ikon dari emoji. Ukuran mengikuti font-size induk (1em) dan warna mengikuti teks (currentColor). */
export function Glyph({ e, className = '' }: { e: string; className?: string }) {
  const key = e.replace(/️/g, '')
  if (DOTS[key]) {
    return <span aria-hidden className={`inline-block h-[0.6em] w-[0.6em] rounded-full ${DOTS[key]} ${className}`} />
  }
  const Icon = ICONS[key]
  if (!Icon) return <>{e}</>
  return <Icon aria-hidden strokeWidth={1.75} className={`inline-block h-[1.1em] w-[1.1em] shrink-0 align-[-0.15em] ${className}`} />
}
