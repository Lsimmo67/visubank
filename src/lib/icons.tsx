import {
  ShoppingCart,
  UtensilsCrossed,
  Car,
  Gamepad2,
  HeartPulse,
  Home,
  Lightbulb,
  Smartphone,
  Package,
  Shirt,
  Briefcase,
  Building2,
  TrendingUp,
  Banknote,
  Gift,
  ReceiptText,
  HelpCircle,
  Wallet,
  CreditCard,
  Landmark,
  Gem,
  Star,
  Target,
  Coins,
  PiggyBank,
  GraduationCap,
  CircleDollarSign,
  type LucideIcon,
} from "lucide-react";

// ── Category icon + color mappings ──────────────────────────────────
export const CATEGORY_ICONS: Record<string, { icon: LucideIcon; color: string }> = {
  "Épicerie":        { icon: ShoppingCart,     color: "#10B981" },
  "Alimentation":    { icon: ShoppingCart,     color: "#10B981" },
  "Restaurants":     { icon: UtensilsCrossed,  color: "#F59E0B" },
  "Transport":       { icon: Car,              color: "#3B82F6" },
  "Loisirs":         { icon: Gamepad2,         color: "#8B5CF6" },
  "Santé":           { icon: HeartPulse,       color: "#EC4899" },
  "Maison":          { icon: Home,             color: "#6366F1" },
  "Logement":        { icon: Home,             color: "#6366F1" },
  "Utilities":       { icon: Lightbulb,        color: "#F97316" },
  "Énergie":         { icon: Lightbulb,        color: "#F97316" },
  "Télécom":         { icon: Smartphone,       color: "#06B6D4" },
  "Abonnements":     { icon: Package,          color: "#A855F7" },
  "Shopping":        { icon: Shirt,            color: "#F43F5E" },
  "Salaire":         { icon: Banknote,         color: "#10B981" },
  "Freelance":       { icon: Briefcase,        color: "#6366F1" },
  "Professionnel":   { icon: Briefcase,        color: "#64748B" },
  "Investissements": { icon: TrendingUp,       color: "#F59E0B" },
  "Remboursements":  { icon: ReceiptText,      color: "#14B8A6" },
  "Plus-values":     { icon: TrendingUp,       color: "#EAB308" },
  "Banque":          { icon: Landmark,         color: "#64748B" },
  "Formation":       { icon: GraduationCap,    color: "#A855F7" },
  "Loyers":          { icon: Home,             color: "#6366F1" },
  "Cadeaux":         { icon: Gift,             color: "#F43F5E" },
  "Autre":           { icon: HelpCircle,       color: "#71717A" },
  "Autres":          { icon: HelpCircle,       color: "#71717A" },
};

const DEFAULT_CATEGORY = { icon: HelpCircle, color: "#71717A" };

export function getCategoryIcon(category: string) {
  return CATEGORY_ICONS[category] || DEFAULT_CATEGORY;
}

// ── Account icon mappings (by icon key stored in account.emoji) ─────
export const ACCOUNT_ICON_OPTIONS: { key: string; icon: LucideIcon; label: string }[] = [
  { key: "landmark",     icon: Landmark,         label: "Banque" },
  { key: "credit-card",  icon: CreditCard,       label: "Carte" },
  { key: "wallet",       icon: Wallet,           label: "Portefeuille" },
  { key: "piggy-bank",   icon: PiggyBank,        label: "Épargne" },
  { key: "briefcase",    icon: Briefcase,        label: "Pro" },
  { key: "coins",        icon: Coins,            label: "Monnaie" },
  { key: "building",     icon: Building2,        label: "Entreprise" },
  { key: "gem",          icon: Gem,              label: "Premium" },
  { key: "star",         icon: Star,             label: "Favori" },
  { key: "target",       icon: Target,           label: "Objectif" },
  { key: "trending-up",  icon: TrendingUp,       label: "Invest" },
  { key: "dollar",       icon: CircleDollarSign, label: "Dollar" },
];

const ACCOUNT_ICON_MAP: Record<string, LucideIcon> = Object.fromEntries(
  ACCOUNT_ICON_OPTIONS.map((o) => [o.key, o.icon])
);

/** Resolves an account's emoji/icon-key to a Lucide icon component. Falls back for legacy emojis. */
export function getAccountIcon(emojiOrKey: string): LucideIcon {
  // If it's a known icon key, return directly
  if (ACCOUNT_ICON_MAP[emojiOrKey]) return ACCOUNT_ICON_MAP[emojiOrKey];
  // Legacy emoji fallback mapping
  const LEGACY: Record<string, LucideIcon> = {
    "🏦": Landmark,
    "💳": CreditCard,
    "💰": Coins,
    "🏠": Home,
    "🚗": Car,
    "📱": Smartphone,
    "💼": Briefcase,
    "🎯": Target,
    "🏢": Building2,
    "💎": Gem,
    "🌟": Star,
    "🎪": Star,
  };
  return LEGACY[emojiOrKey] || Wallet;
}
