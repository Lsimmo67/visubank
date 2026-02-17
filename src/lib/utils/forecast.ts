import { Account, Transaction, RecurringTransaction, ForecastDay, ForecastMovement } from "@/lib/types";

export function calculateForecast(
  accounts: Account[],
  transactions: Transaction[],
  recurringTransactions: RecurringTransaction[],
  days: number,
  accountFilter?: string,
  lowBalanceThreshold: number = 200000 // 2000€ in cents
): ForecastDay[] {
  // 1. Calculate initial balance
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const filteredAccounts = accountFilter
    ? accounts.filter(a => a.id === accountFilter)
    : accounts;

  let currentBalance = filteredAccounts.reduce((sum, acc) => {
    const txTotal = transactions
      .filter(tx => {
        if (tx.accountId !== acc.id) return false;
        const txDate = new Date(tx.date);
        txDate.setHours(0, 0, 0, 0);
        return txDate <= today;
      })
      .reduce((s, tx) => s + tx.amount, 0);
    return sum + acc.balance + txTotal;
  }, 0);

  const activeRecurring = recurringTransactions.filter(r =>
    r.isActive && (!accountFilter || r.accountId === accountFilter)
  );

  const result: ForecastDay[] = [];

  for (let i = 0; i < days; i++) {
    const date = new Date(today);
    date.setDate(date.getDate() + i);
    const dateStr = date.toISOString().split("T")[0];

    const movements: ForecastMovement[] = [];
    let dayIncome = 0;
    let dayExpense = 0;

    // Check each active recurring transaction
    for (const recurring of activeRecurring) {
      if (isRecurringOnDate(recurring, date)) {
        const amount = recurring.type === "expense" ? -recurring.amount : recurring.amount;
        movements.push({
          label: recurring.label,
          amount: recurring.amount,
          type: recurring.type,
          category: recurring.category,
          isRecurring: true,
        });
        if (recurring.type === "income") dayIncome += recurring.amount;
        else dayExpense += recurring.amount;
        currentBalance += amount;
      }
    }

    // Check future one-time transactions for this date
    const dayTransactions = transactions.filter(tx => {
      const txDate = new Date(tx.date);
      txDate.setHours(0, 0, 0, 0);
      return txDate.getTime() === date.getTime() &&
        txDate.getTime() > today.getTime() &&
        (!accountFilter || tx.accountId === accountFilter);
    });

    for (const tx of dayTransactions) {
      movements.push({
        label: tx.description,
        amount: Math.abs(tx.amount),
        type: tx.type,
        category: tx.category,
        isRecurring: false,
      });
      if (tx.type === "income") dayIncome += Math.abs(tx.amount);
      else dayExpense += Math.abs(tx.amount);
      currentBalance += tx.amount;
    }

    result.push({
      date: dateStr,
      movements,
      dailyBalance: currentBalance,
      totalIncome: dayIncome,
      totalExpense: dayExpense,
      alert: currentBalance < 0 ? "negative" : currentBalance < lowBalanceThreshold ? "low" : null,
    });
  }

  return result;
}

export function isRecurringOnDate(recurring: RecurringTransaction, date: Date): boolean {
  const start = new Date(recurring.startDate);
  start.setHours(0, 0, 0, 0);
  if (date < start) return false;

  if (recurring.endDate) {
    const end = new Date(recurring.endDate);
    end.setHours(0, 0, 0, 0);
    if (date > end) return false;
  }

  switch (recurring.frequency) {
    case "daily":
      return true;
    case "weekly":
      return date.getDay() === (recurring.dayOfWeek ?? 0);
    case "biweekly": {
      const diffDays = Math.floor((date.getTime() - start.getTime()) / (86400000));
      return diffDays % 14 === 0;
    }
    case "monthly":
      return date.getDate() === (recurring.dayOfMonth ?? 1);
    case "quarterly": {
      const monthDiff = (date.getFullYear() - start.getFullYear()) * 12 + date.getMonth() - start.getMonth();
      return monthDiff % 3 === 0 && date.getDate() === (recurring.dayOfMonth ?? 1);
    }
    case "yearly": {
      return date.getMonth() === start.getMonth() && date.getDate() === (recurring.dayOfMonth ?? start.getDate());
    }
    default:
      return false;
  }
}
