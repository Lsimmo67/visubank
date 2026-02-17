"use client";

import { useAuth } from "@/lib/supabase/auth";
import { useSupabaseSync } from "@/lib/supabase/use-sync";
import { Cloud, CloudOff, Loader2 } from "lucide-react";

export function SyncIndicator() {
  const { user } = useAuth();
  const { isSyncing, syncError } = useSupabaseSync();

  if (!user) {
    return (
      <div className="flex items-center gap-1.5 text-muted-foreground" title="Non connecté">
        <CloudOff className="w-4 h-4" />
        <span className="text-xs hidden sm:inline">Hors ligne</span>
      </div>
    );
  }

  if (isSyncing) {
    return (
      <div className="flex items-center gap-1.5 text-muted-foreground" title="Synchronisation...">
        <Loader2 className="w-4 h-4 animate-spin" />
        <span className="text-xs hidden sm:inline">Sync...</span>
      </div>
    );
  }

  if (syncError) {
    return (
      <div className="flex items-center gap-1.5 text-red-500" title={syncError}>
        <CloudOff className="w-4 h-4" />
        <span className="text-xs hidden sm:inline">Erreur</span>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-1.5 text-green-500" title="Synchronisé">
      <Cloud className="w-4 h-4" />
      <span className="text-xs hidden sm:inline">Synchronisé</span>
    </div>
  );
}
