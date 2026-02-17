"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { useFinanceStore, getBalanceAtDate } from "@/lib/store";
import { formatCurrency } from "@/lib/utils/currency";
import { SyncIndicator } from "@/components/layout/sync-indicator";
import {
  LayoutDashboard,
  Wallet,
  ArrowDownLeft,
  ArrowUpRight,
  Repeat,
  TrendingUp,
  CalendarDays,
  Settings,
  type LucideIcon,
} from "lucide-react";

const navigation: { name: string; href: string; icon: LucideIcon }[] = [
  { name: "Tableau de bord", href: "/", icon: LayoutDashboard },
  { name: "Comptes", href: "/comptes", icon: Wallet },
  { name: "Dépenses", href: "/depenses", icon: ArrowDownLeft },
  { name: "Recettes", href: "/recettes", icon: ArrowUpRight },
  { name: "Récurrents", href: "/recurrents", icon: Repeat },
  { name: "Prévisionnel", href: "/previsionnel", icon: TrendingUp },
  { name: "Calendrier", href: "/calendrier", icon: CalendarDays },
  { name: "Paramètres", href: "/parametres", icon: Settings },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="hidden lg:flex h-screen w-[260px] flex-col border-r border-border bg-sidebar shrink-0">
      {/* Logo */}
      <div className="flex h-16 items-center gap-2 px-6">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-accent-primary">
          <span className="text-sm font-bold text-white">S</span>
        </div>
        <span className="text-lg font-semibold text-foreground">
          STRAS Finance
        </span>
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-1 px-3 py-4">
        {navigation.map((item) => {
          const isActive = pathname === item.href;
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-all duration-200",
                isActive
                  ? "bg-sidebar-accent text-sidebar-accent-foreground font-medium"
                  : "text-muted-foreground hover:bg-sidebar-accent/50 hover:text-sidebar-foreground"
              )}
            >
              <Icon className="w-4 h-4" />
              <span>{item.name}</span>
            </Link>
          );
        })}
      </nav>

      {/* Sync + Solde total en bas */}
      <div className="border-t border-border p-4 space-y-3">
        <div className="flex justify-end">
          <SyncIndicator />
        </div>
        <SoldeTotal />
      </div>
    </aside>
  );
}

function SoldeTotal() {
  const { accounts, transactions } = useFinanceStore();
  const totalBalance = getBalanceAtDate(accounts, transactions, new Date());

  return (
    <div className="rounded-lg bg-card p-3">
      <p className="text-xs text-muted-foreground">Solde total</p>
      <p
        className={cn(
          "mt-1 text-xl font-semibold font-mono",
          totalBalance > 0
            ? "text-positive"
            : totalBalance < 0
              ? "text-negative"
              : "text-foreground"
        )}
      >
        {formatCurrency(totalBalance)}
      </p>
    </div>
  );
}
