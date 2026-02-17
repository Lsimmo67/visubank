"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Wallet, ArrowLeftRight, TrendingUp, MoreHorizontal } from "lucide-react";
import { cn } from "@/lib/utils";
import { MoreMenu } from "./more-menu";

const tabs = [
  { name: "Accueil", href: "/", icon: Home },
  { name: "Comptes", href: "/comptes", icon: Wallet },
  { name: "Transactions", href: "/depenses", icon: ArrowLeftRight },
  { name: "Prévisions", href: "/previsionnel", icon: TrendingUp },
];

export function BottomNav() {
  const pathname = usePathname();
  const [moreOpen, setMoreOpen] = useState(false);

  const isMoreActive = ["/recettes", "/recurrents", "/calendrier", "/parametres"].includes(pathname);

  return (
    <>
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-50 bg-[#0A0A0B]/95 backdrop-blur-xl border-t border-white/5">
        <div className="flex items-center justify-around h-16 pb-[env(safe-area-inset-bottom)]">
          {tabs.map((tab) => {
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
