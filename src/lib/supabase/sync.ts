import { supabase } from "./client";
import { useFinanceStore } from "../store";
import {
  dbToAccount, accountToDb,
  dbToTransaction, transactionToDb,
  dbToRecurring, recurringToDb,
  DbAccount, DbTransaction, DbRecurring,
} from "./mappers";
import { Account, Transaction, RecurringTransaction } from "../types";
import { RealtimeChannel } from "@supabase/supabase-js";

let storeUnsubscribe: (() => void) | null = null;
let realtimeChannel: RealtimeChannel | null = null;
let skipSync = false;

// --- Load all data from Supabase ---

export async function loadFromSupabase(userId: string) {
  const [accountsRes, transactionsRes, recurringRes] = await Promise.all([
    supabase.from("accounts").select("*").eq("user_id", userId),
    supabase.from("transactions").select("*").eq("user_id", userId),
    supabase.from("recurring_transactions").select("*").eq("user_id", userId),
  ]);

  if (accountsRes.error) throw accountsRes.error;
  if (transactionsRes.error) throw transactionsRes.error;
  if (recurringRes.error) throw recurringRes.error;

  const accounts = (accountsRes.data as DbAccount[]).map(dbToAccount);
  const transactions = (transactionsRes.data as DbTransaction[]).map(dbToTransaction);
  const recurringTransactions = (recurringRes.data as DbRecurring[]).map(dbToRecurring);

  skipSync = true;
  useFinanceStore.getState()._replaceAll({ accounts, transactions, recurringTransactions });
  skipSync = false;
}

// --- Migrate local data to Supabase on first login ---

export async function migrateLocalData(userId: string) {
  const { accounts, transactions, recurringTransactions } = useFinanceStore.getState();

  if (accounts.length === 0 && transactions.length === 0 && recurringTransactions.length === 0) {
    return;
  }

  if (accounts.length > 0) {
    await supabase.from("accounts").upsert(
      accounts.map((a) => accountToDb(a, userId)),
      { onConflict: "id" }
    );
  }

  if (transactions.length > 0) {
    await supabase.from("transactions").upsert(
      transactions.map((t) => transactionToDb(t, userId)),
      { onConflict: "id" }
    );
  }

  if (recurringTransactions.length > 0) {
    await supabase.from("recurring_transactions").upsert(
      recurringTransactions.map((r) => recurringToDb(r, userId)),
      { onConflict: "id" }
    );
  }
}

// --- Store subscription: push local changes to Supabase ---

export function setupStoreSubscription(userId: string) {
  let prev = {
    accounts: useFinanceStore.getState().accounts,
    transactions: useFinanceStore.getState().transactions,
    recurringTransactions: useFinanceStore.getState().recurringTransactions,
  };

  storeUnsubscribe = useFinanceStore.subscribe((state) => {
    if (skipSync) return;

    const curr = {
      accounts: state.accounts,
      transactions: state.transactions,
      recurringTransactions: state.recurringTransactions,
    };

    // Diff accounts
    syncCollection(
      prev.accounts, curr.accounts,
      (a) => accountToDb(a, userId),
      "accounts"
    );

    // Diff transactions
    syncCollection(
      prev.transactions, curr.transactions,
      (t) => transactionToDb(t, userId),
      "transactions"
    );

    // Diff recurring
    syncCollection(
      prev.recurringTransactions, curr.recurringTransactions,
      (r) => recurringToDb(r, userId),
      "recurring_transactions"
    );

    prev = curr;
  });
}

function syncCollection<T extends { id: string }>(
  prev: T[],
  curr: T[],
  toDb: (item: T) => Record<string, unknown>,
  table: string
) {
  const prevIds = new Set(prev.map((i) => i.id));
  const currIds = new Set(curr.map((i) => i.id));

  // Upsert new or changed items
  const upserts: Record<string, unknown>[] = [];
  for (const item of curr) {
    if (!prevIds.has(item.id)) {
      upserts.push(toDb(item));
    } else {
      const prevItem = prev.find((p) => p.id === item.id);
      if (prevItem && JSON.stringify(prevItem) !== JSON.stringify(item)) {
        upserts.push(toDb(item));
      }
    }
  }

  if (upserts.length > 0) {
    supabase.from(table).upsert(upserts, { onConflict: "id" }).then();
  }

  // Delete removed items
  const deleted = prev.filter((i) => !currIds.has(i.id));
  if (deleted.length > 0) {
    supabase.from(table).delete().in("id", deleted.map((i) => i.id)).then();
  }
}

// --- Realtime subscription: listen for remote changes ---

export function setupRealtimeSubscription(userId: string) {
  realtimeChannel = supabase
    .channel("sync")
    .on(
      "postgres_changes",
      { event: "*", schema: "public", table: "accounts", filter: `user_id=eq.${userId}` },
      (payload) => handleRealtimeChange("accounts", payload)
    )
    .on(
      "postgres_changes",
      { event: "*", schema: "public", table: "transactions", filter: `user_id=eq.${userId}` },
      (payload) => handleRealtimeChange("transactions", payload)
    )
    .on(
      "postgres_changes",
      { event: "*", schema: "public", table: "recurring_transactions", filter: `user_id=eq.${userId}` },
      (payload) => handleRealtimeChange("recurring_transactions", payload)
    )
    .subscribe();
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function handleRealtimeChange(table: string, payload: { eventType: string; new: any; old: any }) {
  skipSync = true;
  const store = useFinanceStore.getState();

  if (table === "accounts") {
    if (payload.eventType === "DELETE") {
      const id = (payload.old as { id: string }).id;
      useFinanceStore.setState({
        accounts: store.accounts.filter((a) => a.id !== id),
      });
    } else {
      const account = dbToAccount(payload.new as DbAccount);
      const exists = store.accounts.find((a) => a.id === account.id);
      useFinanceStore.setState({
        accounts: exists
          ? store.accounts.map((a) => (a.id === account.id ? account : a))
          : [...store.accounts, account],
      });
    }
  }

  if (table === "transactions") {
    if (payload.eventType === "DELETE") {
      const id = (payload.old as { id: string }).id;
      useFinanceStore.setState({
        transactions: store.transactions.filter((t) => t.id !== id),
      });
    } else {
      const tx = dbToTransaction(payload.new as DbTransaction);
      const exists = store.transactions.find((t) => t.id === tx.id);
      useFinanceStore.setState({
        transactions: exists
          ? store.transactions.map((t) => (t.id === tx.id ? tx : t))
          : [...store.transactions, tx],
      });
    }
  }

  if (table === "recurring_transactions") {
    if (payload.eventType === "DELETE") {
      const id = (payload.old as { id: string }).id;
      useFinanceStore.setState({
        recurringTransactions: store.recurringTransactions.filter((r) => r.id !== id),
      });
    } else {
      const rec = dbToRecurring(payload.new as DbRecurring);
      const exists = store.recurringTransactions.find((r) => r.id === rec.id);
      useFinanceStore.setState({
        recurringTransactions: exists
          ? store.recurringTransactions.map((r) => (r.id === rec.id ? rec : r))
          : [...store.recurringTransactions, rec],
      });
    }
  }

  skipSync = false;
}

// --- Reconnection handler ---

export function setupReconnectionHandler(userId: string) {
  const handler = () => {
    loadFromSupabase(userId).catch(console.error);
  };
  window.addEventListener("online", handler);
  return () => window.removeEventListener("online", handler);
}

// --- Cleanup ---

export function cleanupSync() {
  if (storeUnsubscribe) {
    storeUnsubscribe();
    storeUnsubscribe = null;
  }
  if (realtimeChannel) {
    supabase.removeChannel(realtimeChannel);
    realtimeChannel = null;
  }
}
