"use client";

import { useState } from "react";
import { AuthProvider, useAuth } from "@/lib/supabase/auth";
import { useSupabaseSync } from "@/lib/supabase/use-sync";
import { useFinanceStore } from "@/lib/store";
import { LoginScreen } from "@/components/auth/login-screen";
import { Sidebar } from "@/components/layout/sidebar";
import { BottomNav } from "@/components/layout/bottom-nav";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Toaster } from "@/components/ui/sonner";
import { LogIn } from "lucide-react";

function AppContent({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  const { isSyncing } = useSupabaseSync();
  const [skipped, setSkipped] = useState(false);
  const hasLocalData = useFinanceStore((s) => s.accounts.length > 0);

  // Show loading while auth initializes
  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-background">
        <div className="animate-pulse text-muted-foreground">Chargement...</div>
      </div>
    );
  }

  // No user, no local data, hasn't skipped → show login
  if (!user && !hasLocalData && !skipped) {
    return <LoginScreen onSkip={() => setSkipped(true)} />;
  }

  return (
    <>
      {/* Banner if not logged in but has data */}
      {!user && hasLocalData && (
        <div className="bg-indigo-600/10 border-b border-indigo-600/20 px-4 py-2 flex items-center justify-center gap-2">
          <LogIn className="w-3.5 h-3.5 text-indigo-400" />
          <span className="text-xs text-indigo-300">
            <a href="/parametres" className="underline hover:text-indigo-200">
              Se connecter
            </a>{" "}
            pour synchroniser vos données entre appareils
          </span>
        </div>
      )}
      <div className="flex h-screen overflow-hidden">
        <Sidebar />
        <main className="flex-1 overflow-y-auto pb-20 lg:pb-0">
          <div className="p-4 md:p-6 lg:p-8">
            {isSyncing ? (
              <div className="flex items-center justify-center py-12">
                <div className="animate-pulse text-muted-foreground">Synchronisation...</div>
              </div>
            ) : (
              children
            )}
          </div>
        </main>
      </div>
      <BottomNav />
      <Toaster />
    </>
  );
}

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <AuthProvider>
      <TooltipProvider>
        <AppContent>{children}</AppContent>
      </TooltipProvider>
    </AuthProvider>
  );
}
