"use client";

import { useMemo } from "react";
import Link from "next/link";
import {
  AreaChart,
  Area,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { useFinanceStore, getBalanceAtDate, getAccountBalanceAtDate } from "@/lib/store";
import { formatCurrency } from "@/lib/utils/currency";
import { formatDate } from "@/lib/utils/date";
import { getNextOccurrence } from "@/lib/utils/recurring";
import { calculateForecast } from "@/lib/utils/forecast";
import { getCategoryIcon, getAccountIcon } from "@/lib/icons";
import { ArrowDownLeft, ArrowUpRight, TrendingUp } from "lucide-react";

export default function Dashboard() {
  const { accounts, transactions, recurringTransactions } = useFinanceStore();
  const now = new Date();
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
  const monthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0);

  const totalBalance = getBalanceAtDate(accounts, transactions, new Date());

  const currentMonthTransactions = transactions.filter((t) => {
    const transDate = new Date(t.date);
    return transDate >= monthStart && transDate <= monthEnd;
  });

  const monthlyIncome = currentMonthTransactions
    .filter((t) => t.type === "income")
    .reduce((sum, t) => sum + t.amount, 0);

  const monthlyExpenses = currentMonthTransactions
    .filter((t) => t.type === "expense")
    .reduce((sum, t) => sum + Math.abs(t.amount), 0);

  const monthlyBalance = monthlyIncome - monthlyExpenses;

  const accountBalances = accounts.map((account) => ({
    ...account,
    currentBalance: getAccountBalanceAtDate(accounts, transactions, account.id, now),
  }));

  const balanceEvolution = useMemo(() => {
    const data: Array<{ date: string; balanceReal?: number; balanceForecast?: number }> = [];
    const todayDate = new Date();
    todayDate.setHours(0, 0, 0, 0);

    for (let i = 30; i >= 0; i--) {
      const date = new Date(todayDate);
      date.setDate(date.getDate() - i);
      date.setHours(23, 59, 59, 999);

      let balance = 0;
      for (const account of accounts) {
        let accountBalance = account.balance;
        for (const tx of transactions) {
          const txDate = new Date(tx.date);
          if (txDate <= date && tx.accountId === account.id) {
            accountBalance += tx.amount;
          }
        }
        balance += accountBalance;
      }

      data.push({
        date: date.toISOString().split("T")[0],
        balanceReal: Math.round(balance / 100),
      });
    }

    if (data.length > 0) {
      data[data.length - 1].balanceForecast = data[data.length - 1].balanceReal;
    }

    const forecastData = calculateForecast(accounts, transactions, recurringTransactions, 31);
    for (let i = 1; i < forecastData.length; i++) {
      const day = forecastData[i];
      data.push({
        date: day.date,
        balanceForecast: Math.round(day.dailyBalance / 100),
      });
    }

    return data;
  }, [accounts, transactions, recurringTransactions]);

  const lastTransactions = useMemo(() => {
    return [...transactions]
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      .slice(0, 5);
  }, [transactions]);

  const nextRecurringTransactions = useMemo(() => {
    return recurringTransactions
      .filter((r) => r.isActive)
      .map((r) => ({
        ...r,
        nextOccurrence: getNextOccurrence(r),
      }))
      .filter((r) => r.nextOccurrence !== "Terminé")
      .sort((a, b) => {
        const dateA = a.nextOccurrence.split("/").reverse().join("-");
        const dateB = b.nextOccurrence.split("/").reverse().join("-");
        return dateA.localeCompare(dateB);
      })
      .slice(0, 3);
  }, [recurringTransactions]);

  if (accounts.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <h2 className="text-2xl font-semibold mb-2">Bienvenue sur STRAS Finance</h2>
          <p className="text-muted-foreground mb-6">
            Créez votre premier compte pour commencer
          </p>
          <Link
            href="/comptes"
            className="inline-flex items-center justify-center px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
          >
            Créer un compte
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Accueil</h1>

      {/* Total balance centered */}
      <div className="text-center py-2">
        <p className="text-sm text-muted-foreground mb-1">Solde total</p>
        <p className="text-4xl font-mono font-bold">{formatCurrency(totalBalance)}</p>
        <p className={`text-sm mt-1 ${monthlyBalance >= 0 ? "text-green-500" : "text-red-500"}`}>
          {monthlyBalance >= 0 ? "+" : ""}{formatCurrency(monthlyBalance)} ce mois
        </p>
      </div>

      {/* Compact chart */}
      {balanceEvolution.length > 0 && (
        <div className="rounded-2xl bg-card p-3">
          <ResponsiveContainer width="100%" height={180}>
            <AreaChart data={balanceEvolution}>
              <defs>
                <linearGradient id="colorBalanceDash" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#6366F1" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#6366F1" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="colorForecastDash" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#6366F1" stopOpacity={0.15} />
                  <stop offset="95%" stopColor="#6366F1" stopOpacity={0} />
                </linearGradient>
              </defs>
              <Tooltip
                contentStyle={{
                  backgroundColor: "#27272a",
                  border: "1px solid #3f3f46",
                  borderRadius: "8px",
                  color: "#fafafa",
                  fontSize: "12px",
                }}
                formatter={(value, name) => [
                  formatCurrency(Number(value ?? 0) * 100),
                  name === "balanceForecast" ? "Prévision" : "Solde",
                ]}
              />
              <Area
                type="monotone"
                dataKey="balanceReal"
                stroke="#6366F1"
                strokeWidth={2}
                fillOpacity={1}
                fill="url(#colorBalanceDash)"
                connectNulls={false}
              />
              <Area
                type="monotone"
                dataKey="balanceForecast"
                stroke="#6366F1"
                strokeWidth={2}
                strokeDasharray="5 5"
                fillOpacity={1}
                fill="url(#colorForecastDash)"
                connectNulls={false}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Account cards grid */}
      <div>
        <h2 className="text-sm font-medium text-muted-foreground mb-3">Mes comptes</h2>
        <div className="grid grid-cols-2 gap-3">
          {accountBalances.map((account) => {
            const AccountIcon = getAccountIcon(account.emoji);
            return (
              <Link
                key={account.id}
                href="/comptes"
                className="rounded-2xl p-4 h-24 flex flex-col justify-between transition-transform hover:scale-[1.02]"
                style={{ backgroundColor: account.color }}
              >
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-full bg-white/20 flex items-center justify-center">
                    <AccountIcon className="w-3.5 h-3.5 text-white" />
                  </div>
                  <span className="text-sm font-medium text-white/90 truncate">{account.name}</span>
                </div>
                <p className="text-lg font-mono font-bold text-white">
                  {formatCurrency(account.currentBalance)}
                </p>
              </Link>
            );
          })}
        </div>
      </div>

      {/* Action buttons */}
      <div className="flex justify-center gap-6">
        <Link href="/depenses" className="flex flex-col items-center gap-2">
          <div className="w-[52px] h-[52px] rounded-full bg-red-500 flex items-center justify-center">
            <ArrowDownLeft className="w-5 h-5 text-white" />
          </div>
          <span className="text-xs text-muted-foreground">Dépense</span>
        </Link>
        <Link href="/recettes" className="flex flex-col items-center gap-2">
          <div className="w-[52px] h-[52px] rounded-full bg-green-500 flex items-center justify-center">
            <ArrowUpRight className="w-5 h-5 text-white" />
          </div>
          <span className="text-xs text-muted-foreground">Recette</span>
        </Link>
        <Link href="/previsionnel" className="flex flex-col items-center gap-2">
          <div className="w-[52px] h-[52px] rounded-full bg-indigo-500 flex items-center justify-center">
            <TrendingUp className="w-5 h-5 text-white" />
          </div>
          <span className="text-xs text-muted-foreground">Prévisions</span>
        </Link>
      </div>

      {/* Recent transactions */}
      {lastTransactions.length > 0 && (
        <div>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-medium text-muted-foreground">Transactions récentes</h2>
            <Link href="/depenses" className="text-xs text-indigo-500">Voir tout</Link>
          </div>
          <div className="rounded-2xl bg-card">
            {lastTransactions.map((tx, idx) => {
              const account = accounts.find((a) => a.id === tx.accountId);
              const { icon: CatIcon, color } = getCategoryIcon(tx.category);
              const isIncome = tx.type === "income";

              return (
                <div
                  key={tx.id}
                  className={`flex items-center gap-3 py-3.5 px-4 ${idx < lastTransactions.length - 1 ? "border-b border-white/5" : ""}`}
                >
                  <div
                    className="w-10 h-10 rounded-full flex items-center justify-center shrink-0"
                    style={{ backgroundColor: color + "20" }}
                  >
                    <CatIcon className="w-4.5 h-4.5" style={{ color }} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-foreground truncate">{tx.description}</p>
                    <p className="text-xs text-muted-foreground">
                      {formatDate(tx.date.toString())} {account && `· ${account.name}`}
                    </p>
                  </div>
                  <span
                    className={`font-mono text-sm font-medium whitespace-nowrap ${isIncome ? "text-green-500" : "text-foreground"}`}
                  >
                    {isIncome ? "+" : "-"}{formatCurrency(Math.abs(tx.amount))}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Upcoming recurring */}
      {nextRecurringTransactions.length > 0 && (
        <div>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-medium text-muted-foreground">Prochains prélèvements</h2>
            <Link href="/recurrents" className="text-xs text-indigo-500">Voir tout</Link>
          </div>
          <div className="rounded-2xl bg-card">
            {nextRecurringTransactions.map((recurring, idx) => {
              const isIncome = recurring.type === "income";
              const { icon: CatIcon, color } = getCategoryIcon(recurring.category);

              return (
                <div
                  key={recurring.id}
                  className={`flex items-center gap-3 py-3.5 px-4 ${idx < nextRecurringTransactions.length - 1 ? "border-b border-white/5" : ""}`}
                >
                  <div
                    className="w-10 h-10 rounded-full flex items-center justify-center shrink-0"
                    style={{ backgroundColor: color + "20" }}
                  >
                    <CatIcon className="w-4.5 h-4.5" style={{ color }} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-foreground truncate">{recurring.label}</p>
                    <p className="text-xs text-muted-foreground">{recurring.nextOccurrence}</p>
                  </div>
                  <span
                    className={`font-mono text-sm font-medium whitespace-nowrap ${isIncome ? "text-green-500" : "text-foreground"}`}
                  >
                    {isIncome ? "+" : "-"}{formatCurrency(recurring.amount)}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
