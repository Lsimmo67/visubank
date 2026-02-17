"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, ArrowLeftRight, TrendingUp, MoreHorizontal, Plus, ArrowDownLeft, ArrowUpRight, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { TransactionDialog } from "@/components/transactions/transaction-dialog";
import { MoreMenu } from "./more-menu";

const leftTabs = [
  { name: "Accueil", href: "/", icon: Home },
  { name: "Transactions", href: "/depenses", icon: ArrowLeftRight },
];

const rightTabs = [
  { name: "Prévisions", href: "/previsionnel", icon: TrendingUp },
];

export function BottomNav() {
  const pathname = usePathname();
  const [fabOpen, setFabOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);

  const isTransactionsActive = pathname === "/depenses" || pathname === "/recettes";
  const isMoreActive = ["/comptes", "/recettes", "/recurrents", "/calendrier", "/parametres"].includes(pathname);

  return (
    <>
      {/* Overlay when FAB menu is open */}
      {fabOpen && (
        <div
          className="lg:hidden fixed inset-0 z-40 bg-black/60 backdrop-blur-sm"
          onClick={() => setFabOpen(false)}
        />
      )}

      {/* FAB action buttons */}
      {fabOpen && (
        <div className="lg:hidden fixed bottom-24 left-1/2 -translate-x-1/2 z-50 flex flex-col items-center gap-3">
          <TransactionDialog
            type="income"
            trigger={
              <button className="flex items-center gap-3 rounded-full bg-green-600 pl-4 pr-5 py-3 shadow-lg shadow-green-600/25 active:scale-95 transition-transform">
                <ArrowUpRight className="w-5 h-5 text-white" />
                <span className="text-sm font-medium text-white">Recette</span>
              </button>
            }
          />
          <TransactionDialog
            type="expense"
            trigger={
              <button className="flex items-center gap-3 rounded-full bg-red-600 pl-4 pr-5 py-3 shadow-lg shadow-red-600/25 active:scale-95 transition-transform">
                <ArrowDownLeft className="w-5 h-5 text-white" />
                <span className="text-sm font-medium text-white">Dépense</span>
              </button>
            }
          />
        </div>
      )}

      <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-50 bg-[#0A0A0B]/95 backdrop-blur-xl border-t border-white/5">
        <div className="flex items-center justify-around h-16 pb-[env(safe-area-inset-bottom)]">
          {/* Left tabs */}
          {leftTabs.map((tab) => {
            const isActive = tab.href === "/depenses" ? isTransactionsActive : pathname === tab.href;
            const Icon = tab.icon;
            return (
              <Link
                key={tab.href}
                href={tab.href}
                className="flex flex-col items-center justify-center gap-1 flex-1 py-2"
              >
                <Icon className={cn("w-5 h-5", isActive ? "text-indigo-500" : "text-zinc-500")} />
                <span className={cn("text-[10px] font-medium", isActive ? "text-indigo-500" : "text-zinc-500")}>
                  {tab.name}
                </span>
              </Link>
            );
          })}

          {/* Center FAB */}
          <div className="flex flex-col items-center justify-center flex-1 -mt-6">
            <button
              onClick={() => setFabOpen(!fabOpen)}
              className={cn(
                "w-14 h-14 rounded-full flex items-center justify-center shadow-lg transition-all duration-200 active:scale-95",
                fabOpen
                  ? "bg-zinc-700 shadow-zinc-700/25"
                  : "bg-indigo-600 shadow-indigo-600/30"
              )}
            >
              {fabOpen ? (
                <X className="w-6 h-6 text-white" />
              ) : (
                <Plus className="w-7 h-7 text-white" />
              )}
            </button>
          </div>

          {/* Right tabs */}
          {rightTabs.map((tab) => {
            const isActive = pathname === tab.href;
            const Icon = tab.icon;
            return (
              <Link
                key={tab.href}
                href={tab.href}
                className="flex flex-col items-center justify-center gap-1 flex-1 py-2"
              >
                <Icon className={cn("w-5 h-5", isActive ? "text-indigo-500" : "text-zinc-500")} />
                <span className={cn("text-[10px] font-medium", isActive ? "text-indigo-500" : "text-zinc-500")}>
                  {tab.name}
                </span>
              </Link>
            );
          })}

          {/* More button */}
          <button
            onClick={() => setMoreOpen(true)}
            className="flex flex-col items-center justify-center gap-1 flex-1 py-2"
            aria-label="Plus de menu"
            aria-expanded={moreOpen}
          >
            <MoreHorizontal className={cn("w-5 h-5", isMoreActive ? "text-indigo-500" : "text-zinc-500")} />
            <span className={cn("text-[10px] font-medium", isMoreActive ? "text-indigo-500" : "text-zinc-500")}>
              Plus
            </span>
          </button>
        </div>
      </nav>

      <MoreMenu open={moreOpen} onOpenChange={setMoreOpen} />
    </>
  );
}
