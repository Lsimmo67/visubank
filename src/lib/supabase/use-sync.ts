"use client";

import { useEffect, useState, useRef } from "react";
import { useAuth } from "./auth";
import {
  loadFromSupabase,
  migrateLocalData,
  setupStoreSubscription,
  setupRealtimeSubscription,
  setupReconnectionHandler,
  cleanupSync,
} from "./sync";

export function useSupabaseSync() {
  const { user } = useAuth();
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncError, setSyncError] = useState<string | null>(null);
  const initializedRef = useRef(false);

  useEffect(() => {
    if (!user) {
      initializedRef.current = false;
      cleanupSync();
      return;
    }

    if (initializedRef.current) return;
    initializedRef.current = true;

    let removeReconnection: (() => void) | null = null;

    async function init() {
      setIsSyncing(true);
      setSyncError(null);

      try {
        // Migrate local data first (no-op if empty)
        await migrateLocalData(user!.id);

        // Load full state from Supabase
        await loadFromSupabase(user!.id);

        // Setup bidirectional sync
        setupStoreSubscription(user!.id);
        setupRealtimeSubscription(user!.id);
        removeReconnection = setupReconnectionHandler(user!.id);
      } catch (err) {
        console.error("Sync error:", err);
        setSyncError(err instanceof Error ? err.message : "Erreur de synchronisation");
      } finally {
        setIsSyncing(false);
      }
    }

    init();

    return () => {
      cleanupSync();
      removeReconnection?.();
    };
  }, [user]);

  return { isSyncing, syncError };
}
