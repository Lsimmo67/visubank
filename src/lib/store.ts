"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { v4 as uuidv4 } from "uuid";
import { Account, Transaction, RecurringTransaction } from "./types";

interface FinanceStore {
  accounts: Account[];
  transactions: Transaction[];
  recurringTransactions: RecurringTransaction[];
  addAccount: (account: Account) => void;
  updateAccount: (id: string, updates: Partial<Account>) => void;
  deleteAccount: (id: string) => void;
  addTransaction: (transaction: Transaction) => void;
  updateTransaction: (id: string, updates: Partial<Transaction>) => void;
  deleteTransaction: (id: string) => void;
  addRecurring: (data: Omit<RecurringTransaction, "id" | "createdAt">) => void;
  updateRecurring: (id: string, updates: Partial<RecurringTransaction>) => void;
  deleteRecurring: (id: string) => void;
  resetAll: () => void;
  _replaceAll: (data: { accounts: Account[]; transactions: Transaction[]; recurringTransactions: RecurringTransaction[] }) => void;
}

export const useFinanceStore = create<FinanceStore>()(
  persist(
    (set) => ({
      accounts: [],
      transactions: [],
      recurringTransactions: [],

      addAccount: (account) =>
        set((state) => ({ accounts: [...state.accounts, account] })),

      updateAccount: (id, updates) =>
        set((state) => ({
          accounts: state.accounts.map((acc) =>
            acc.id === id ? { ...acc, ...updates } : acc
          ),
        })),

      deleteAccount: (id) =>
        set((state) => ({
          accounts: state.accounts.filter((acc) => acc.id !== id),
          transactions: state.transactions.filter((tx) => tx.accountId !== id),
          recurringTransactions: state.recurringTransactions.filter(
            (r) => r.accountId !== id
          ),
        })),

      addTransaction: (transaction) =>
        set((state) => ({
          transactions: [...state.transactions, transaction],
        })),

      updateTransaction: (id, updates) =>
        set((state) => ({
          transactions: state.transactions.map((tx) =>
            tx.id === id ? { ...tx, ...updates } : tx
          ),
        })),

      deleteTransaction: (id) =>
        set((state) => ({
          transactions: state.transactions.filter((tx) => tx.id !== id),
        })),

      addRecurring: (data) =>
        set((state) => ({
          recurringTransactions: [
            ...state.recurringTransactions,
            {
              ...data,
              id: uuidv4(),
              createdAt: new Date().toISOString(),
            },
          ],
        })),

      updateRecurring: (id, updates) =>
        set((state) => ({
          recurringTransactions: state.recurringTransactions.map((r) =>
            r.id === id ? { ...r, ...updates } : r
          ),
        })),

      deleteRecurring: (id) =>
        set((state) => ({
          recurringTransactions: state.recurringTransactions.filter(
            (r) => r.id !== id
          ),
        })),

      resetAll: () =>
        set({ accounts: [], transactions: [], recurringTransactions: [] }),

      _replaceAll: (data) =>
        set({
          accounts: data.accounts,
          transactions: data.transactions,
          recurringTransactions: data.recurringTransactions,
        }),
    }),
    {
      name: "stras-finance-storage",
    }
  )
);

// Standalone selector functions
export function getAccountBalance(
  accounts: Account[],
  transactions: Transaction[],
  accountId: string
): number {
  const account = accounts.find((acc) => acc.id === accountId);
  if (!account) return 0;
  const txTotal = transactions
    .filter((tx) => tx.accountId === accountId)
    .reduce((sum, tx) => sum + tx.amount, 0);
  return account.balance + txTotal;
}

export function getTotalBalance(
  accounts: Account[],
  transactions: Transaction[]
): number {
  return accounts.reduce(
    (sum, acc) => sum + getAccountBalance(accounts, transactions, acc.id),
    0
  );
}

export function getAccountBalanceAtDate(
  accounts: Account[],
  transactions: Transaction[],
  accountId: string,
  date: Date
): number {
  const account = accounts.find((acc) => acc.id === accountId);
  if (!account) return 0;
  const endOfDay = new Date(date);
  endOfDay.setHours(23, 59, 59, 999);
  const txTotal = transactions
    .filter((tx) => tx.accountId === accountId && new Date(tx.date) <= endOfDay)
    .reduce((sum, tx) => sum + tx.amount, 0);
  return account.balance + txTotal;
}

export function getBalanceAtDate(
  accounts: Account[],
  transactions: Transaction[],
  date: Date
): number {
  const endOfDay = new Date(date);
  endOfDay.setHours(23, 59, 59, 999);
  const filteredTx = transactions.filter((tx) => new Date(tx.date) <= endOfDay);
  return accounts.reduce((sum, acc) => {
    const txTotal = filteredTx
      .filter((tx) => tx.accountId === acc.id)
      .reduce((s, tx) => s + tx.amount, 0);
    return sum + acc.balance + txTotal;
  }, 0);
}

export function getMonthlyRecurringTotal(
  recurringTransactions: RecurringTransaction[],
  type: "expense" | "income"
): number {
  return recurringTransactions
    .filter((r) => r.type === type && r.isActive)
    .reduce((sum, r) => {
      const multipliers: Record<string, number> = {
        daily: 30,
        weekly: 4.33,
        biweekly: 2.17,
        monthly: 1,
        quarterly: 1 / 3,
        yearly: 1 / 12,
      };
      return sum + r.amount * (multipliers[r.frequency] || 1);
    }, 0);
}
