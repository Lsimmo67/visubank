"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Sheet, SheetContent } from "@/components/ui/sheet";
import { ChevronRight, Wallet, Receipt, Repeat, CalendarDays, Settings } from "lucide-react";
import { cn } from "@/lib/utils";

const menuItems = [
  { name: "Comptes", href: "/comptes", icon: Wallet, color: "bg-indigo-500/20 text-indigo-500" },
  { name: "Recettes", href: "/recettes", icon: Receipt, color: "bg-green-500/20 text-green-500" },
  { name: "Récurrents", href: "/recurrents", icon: Repeat, color: "bg-violet-500/20 text-violet-500" },
  { name: "Calendrier", href: "/calendrier", icon: CalendarDays, color: "bg-cyan-500/20 text-cyan-500" },
  { name: "Paramètres", href: "/parametres", icon: Settings, color: "bg-zinc-500/20 text-zinc-400" },
];

interface MoreMenuProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function MoreMenu({ open, onOpenChange }: MoreMenuProps) {
  const pathname = usePathname();

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="bottom" className="rounded-t-2xl px-0 pb-8 pt-0 border-white/5 bg-[#0A0A0B]">
        {/* Drag handle */}
        <div className="flex justify-center pt-3 pb-4">
          <div className="w-10 h-1 rounded-full bg-zinc-700" />
        </div>

        <div className="space-y-1">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => onOpenChange(false)}
                className={cn(
                  "flex items-center gap-3 py-3.5 px-4 border-b border-white/5 transition-colors",
                  isActive ? "bg-white/5" : "hover:bg-white/5"
                )}
              >
                <div className={cn("w-9 h-9 rounded-full flex items-center justify-center", item.color)}>
                  <Icon className="w-4.5 h-4.5" />
                </div>
                <span className="flex-1 text-sm font-medium text-foreground">{item.name}</span>
                <ChevronRight className="w-4 h-4 text-zinc-600" />
              </Link>
            );
          })}
        </div>
      </SheetContent>
    </Sheet>
  );
}
