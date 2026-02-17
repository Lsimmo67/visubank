export type AccountType = "checking" | "savings" | "business" | "cash";
export type TransactionType = "expense" | "income";
export type Frequency = "daily" | "weekly" | "biweekly" | "monthly" | "quarterly" | "yearly";

export interface Account {
  id: string;
  name: string;
  type: AccountType;
  balance: number; // initial balance in cents
  color: string;
  emoji: string; // emoji icon
  createdAt: Date;
}

export interface Transaction {
  id: string;
  accountId: string;
  description: string;
  amount: number; // in cents, negative for expense, positive for income
  category: string;
  type: TransactionType;
  date: Date;
  notes?: string;
  tags?: string[];
  createdAt: Date;
}

export interface RecurringTransaction {
  id: string;
  accountId: string;
  type: TransactionType;
  amount: number; // in cents, always positive
  category: string;
  label: string;
  frequency: Frequency;
  startDate: string; // ISO date string
  endDate?: string;
  dayOfMonth?: number;
  dayOfWeek?: number;
  isActive: boolean;
  createdAt: string; // ISO date string
}

export interface ForecastDay {
  date: string;
  movements: ForecastMovement[];
  dailyBalance: number;
  totalIncome: number;
  totalExpense: number;
  alert?: "negative" | "low" | null;
}

export interface ForecastMovement {
  label: string;
  amount: number;
  type: TransactionType;
  category: string;
  isRecurring: boolean;
}
