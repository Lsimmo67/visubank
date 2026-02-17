import { Account, Transaction, RecurringTransaction } from "../types";

// --- Account mappers ---

export interface DbAccount {
  id: string;
  user_id: string;
  name: string;
  type: string;
  balance: number;
  color: string;
  emoji: string;
  created_at: string;
  updated_at: string;
}

export function dbToAccount(row: DbAccount): Account {
  return {
    id: row.id,
    name: row.name,
    type: row.type as Account["type"],
    balance: row.balance,
    color: row.color,
    emoji: row.emoji,
    createdAt: new Date(row.created_at),
  };
}

export function accountToDb(account: Account, userId: string): Omit<DbAccount, "updated_at"> {
  return {
    id: account.id,
    user_id: userId,
    name: account.name,
    type: account.type,
    balance: account.balance,
    color: account.color,
    emoji: account.emoji,
    created_at: account.createdAt instanceof Date
      ? account.createdAt.toISOString()
      : account.createdAt,
  };
}

// --- Transaction mappers ---

export interface DbTransaction {
  id: string;
  user_id: string;
  account_id: string;
  description: string;
  amount: number;
  category: string;
  type: string;
  date: string;
  notes: string | null;
  tags: string[] | null;
  created_at: string;
  updated_at: string;
}

export function dbToTransaction(row: DbTransaction): Transaction {
  return {
    id: row.id,
    accountId: row.account_id,
    description: row.description,
    amount: row.amount,
    category: row.category,
    type: row.type as Transaction["type"],
    date: new Date(row.date),
    notes: row.notes ?? undefined,
    tags: row.tags ?? undefined,
    createdAt: new Date(row.created_at),
  };
}

export function transactionToDb(tx: Transaction, userId: string): Omit<DbTransaction, "updated_at"> {
  return {
    id: tx.id,
    user_id: userId,
    account_id: tx.accountId,
    description: tx.description,
    amount: tx.amount,
    category: tx.category,
    type: tx.type,
    date: tx.date instanceof Date ? tx.date.toISOString() : tx.date,
    notes: tx.notes ?? null,
    tags: tx.tags ?? null,
    created_at: tx.createdAt instanceof Date
      ? tx.createdAt.toISOString()
      : tx.createdAt,
  };
}

// --- Recurring transaction mappers ---

export interface DbRecurring {
  id: string;
  user_id: string;
  account_id: string;
  type: string;
  amount: number;
  category: string;
  label: string;
  frequency: string;
  start_date: string;
  end_date: string | null;
  day_of_month: number | null;
  day_of_week: number | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export function dbToRecurring(row: DbRecurring): RecurringTransaction {
  return {
    id: row.id,
    accountId: row.account_id,
    type: row.type as RecurringTransaction["type"],
    amount: row.amount,
    category: row.category,
    label: row.label,
    frequency: row.frequency as RecurringTransaction["frequency"],
    startDate: row.start_date,
    endDate: row.end_date ?? undefined,
    dayOfMonth: row.day_of_month ?? undefined,
    dayOfWeek: row.day_of_week ?? undefined,
    isActive: row.is_active,
    createdAt: row.created_at,
  };
}

export function recurringToDb(r: RecurringTransaction, userId: string): Omit<DbRecurring, "updated_at"> {
  return {
    id: r.id,
    user_id: userId,
    account_id: r.accountId,
    type: r.type,
    amount: r.amount,
    category: r.category,
    label: r.label,
    frequency: r.frequency,
    start_date: r.startDate,
    end_date: r.endDate ?? null,
    day_of_month: r.dayOfMonth ?? null,
    day_of_week: r.dayOfWeek ?? null,
    is_active: r.isActive,
    created_at: r.createdAt,
  };
}
