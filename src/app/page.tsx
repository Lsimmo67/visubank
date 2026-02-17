"use client";

import { useMemo } from "react";
import Link from "next/link";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import { useFinanceStore, getTotalBalance } from "@/lib/store";
import { formatCurrency } from "@/lib/utils/currency";
import { formatDate } from "@/lib/utils/date";
import { getNextOccurrence } from "@/lib/utils/recurring";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ArrowUpRight, ArrowDownLeft, TrendingUp } from "lucide-react";

const CHART_COLORS = [
  "#6366F1",
  "#10B981",
  "#F59E0B",
  "#EF4444",
  "#8B5CF6",
  "#EC4899",
  "#06B6D4",
  "#F97316",
];

const CATEGORY_EMOJIS: Record<string, string> = {
  "Épicerie": "🛒",
  "Restaurants": "🍽️",
  "Transport": "🚗",
  "Loisirs": "🎮",
  "Santé": "💊",
  "Maison": "🏠",
  "Utilities": "💡",
  "Salaire": "💰",
  "Freelance": "💻",
  "Investissements": "📈",
  "Autres": "•",
};

export default function Dashboard() {
  const { accounts, transactions, recurringTransactions } = useFinanceStore();
  const now = new Date();
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
  const monthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0);

  // Calculate metrics
  const totalBalance = getTotalBalance(accounts, transactions);

  const currentMonthTransactions = transactions.filter((t) => {
    const transDate = new Date(t.date);
    return transDate >= monthStart && transDate <= monthEnd;
  });

  const monthlyIncome = currentMonthTransactions
    .filter((t) => t.type === "income")
    .reduce((sum, t) => sum + t.amount, 0);

  const monthlyExpenses = currentMonthTransactions
    .filter((t) => t.type === "expense")
    .reduce((sum, t) => sum + t.amount, 0);

  const monthlyBalance = monthlyIncome - monthlyExpenses;

  // Balance evolution data (last 6 months)
  const balanceEvolution = useMemo(() => {
    const data: Array<{ date: string; balance: number; displayDate: string }> =
      [];
    const endDate = new Date(now);
    endDate.setHours(23, 59, 59, 999);

    for (let i = 180; i >= 0; i--) {
      const date = new Date(endDate);
      date.setDate(date.getDate() - i);

      // Calculate balance at this date
      let balance = 0;
      for (const account of accounts) {
        let accountBalance = account.balance;
        for (const tx of transactions) {
          const txDate = new Date(tx.date);
          if (txDate <= date && tx.accountId === account.id) {
            if (tx.type === "income") {
              accountBalance += tx.amount;
            } else {
              accountBalance -= tx.amount;
            }
          }
        }
        balance += accountBalance;
      }

      const dateStr = date.toISOString().split("T")[0];
      const day = date.getDate();
      const monthStr = ["Jan", "Fév", "Mar", "Avr", "Mai", "Jun", "Jul", "Aoû", "Sep", "Oct", "Nov", "Déc"][
        date.getMonth()
      ];

      data.push({
        date: dateStr,
        balance: Math.round(balance / 100),
        displayDate: `${day} ${monthStr}`,
      });
    }

    return data;
  }, [accounts, transactions, now]);

  // Expense breakdown by category
  const expensesByCategory = useMemo(() => {
    const breakdown: Record<string, number> = {};

    currentMonthTransactions
      .filter((t) => t.type === "expense")
      .forEach((t) => {
        breakdown[t.category] = (breakdown[t.category] || 0) + t.amount;
      });

    return Object.entries(breakdown)
      .sort((a, b) => b[1] - a[1])
      .map(([category, amount], index) => ({
        name: category,
        value: Math.round(amount / 100),
        color: CHART_COLORS[index % CHART_COLORS.length],
      }));
  }, [currentMonthTransactions]);

  // Last 10 transactions
  const lastTransactions = useMemo(() => {
    return [...transactions]
      .sort(
        (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
      )
      .slice(0, 10);
  }, [transactions]);

  // Next 5 recurring transactions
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
      .slice(0, 5);
  }, [recurringTransactions]);

  // Empty state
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
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-4xl font-bold">Tableau de bord</h1>
        <p className="text-muted-foreground mt-2">
          Bienvenue sur STRAS Finance — {formatDate(new Date().toISOString())}
        </p>
      </div>

      {/* ROW 1: 4 Metric Cards */}
      <div className="grid grid-cols-4 gap-4">
        {/* Total Balance */}
        <Card className="bg-card border-border">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Solde total
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="font-mono text-2xl font-bold">
              {formatCurrency(totalBalance)}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              Tous les comptes
            </p>
          </CardContent>
        </Card>

        {/* Monthly Income */}
        <Card className="bg-card border-border">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center justify-between text-sm font-medium text-muted-foreground">
              Revenus ce mois
              <ArrowUpRight className="w-4 h-4 text-green-500" />
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="font-mono text-2xl font-bold text-green-500">
              {formatCurrency(monthlyIncome)}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              {currentMonthTransactions.filter((t) => t.type === "income").length} transactions
            </p>
          </CardContent>
        </Card>

        {/* Monthly Expenses */}
        <Card className="bg-card border-border">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center justify-between text-sm font-medium text-muted-foreground">
              Dépenses ce mois
              <ArrowDownLeft className="w-4 h-4 text-red-500" />
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="font-mono text-2xl font-bold text-red-500">
              {formatCurrency(monthlyExpenses)}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              {currentMonthTransactions.filter((t) => t.type === "expense").length} transactions
            </p>
          </CardContent>
        </Card>

        {/* Monthly Balance */}
        <Card className="bg-card border-border">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center justify-between text-sm font-medium text-muted-foreground">
              Bilan du mois
              <TrendingUp
                className={`w-4 h-4 ${monthlyBalance >= 0 ? "text-green-500" : "text-red-500"}`}
              />
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div
              className={`font-mono text-2xl font-bold ${
                monthlyBalance >= 0 ? "text-green-500" : "text-red-500"
              }`}
            >
              {formatCurrency(monthlyBalance)}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              {monthlyBalance >= 0 ? "Excédent" : "Déficit"}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* ROW 2: Charts (60/40) */}
      <div className="grid grid-cols-3 gap-6">
        {/* Balance Evolution Chart */}
        <div className="col-span-2">
          <Card className="bg-card border-border">
            <CardHeader>
              <CardTitle>Évolution du solde</CardTitle>
            </CardHeader>
            <CardContent>
              {balanceEvolution.length > 0 ? (
                <ResponsiveContainer width="100%" height={300}>
                  <AreaChart data={balanceEvolution}>
                    <defs>
                      <linearGradient id="colorBalance" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#6366F1" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="#6366F1" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke="#3f3f46"
                      vertical={false}
                    />
                    <XAxis
                      dataKey="displayDate"
                      stroke="#a1a1aa"
                      style={{ fontSize: "12px" }}
                      tick={{ fill: "#a1a1aa" }}
                    />
                    <YAxis
                      stroke="#a1a1aa"
                      style={{ fontSize: "12px" }}
                      tick={{ fill: "#a1a1aa" }}
                      tickFormatter={(value) => `${(value / 1000).toFixed(0)}k`}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "#27272a",
                        border: "1px solid #3f3f46",
                        borderRadius: "8px",
                        color: "#fafafa",
                      }}
                      formatter={(value) => formatCurrency(Number(value) * 100)}
                      labelStyle={{ color: "#a1a1aa" }}
                    />
                    <Area
                      type="monotone"
                      dataKey="balance"
                      stroke="#6366F1"
                      fillOpacity={1}
                      fill="url(#colorBalance)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-[300px] flex items-center justify-center text-muted-foreground">
                  Aucune donnée disponible
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Expense Breakdown */}
        <Card className="bg-card border-border">
          <CardHeader>
            <CardTitle>Répartition des dépenses</CardTitle>
          </CardHeader>
          <CardContent>
            {expensesByCategory.length > 0 ? (
              <div className="space-y-4">
                <ResponsiveContainer width="100%" height={200}>
                  <PieChart>
                    <Pie
                      data={expensesByCategory}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={80}
                      paddingAngle={2}
                      dataKey="value"
                    >
                      {expensesByCategory.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
                <div className="space-y-2 text-sm">
                  {expensesByCategory.map((cat, idx) => (
                    <div key={idx} className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div
                          className="w-3 h-3 rounded-full"
                          style={{ backgroundColor: cat.color }}
                        />
                        <span className="text-muted-foreground">{cat.name}</span>
                      </div>
                      <span className="font-mono font-medium text-foreground">
                        {formatCurrency(cat.value * 100)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="h-[200px] flex items-center justify-center text-muted-foreground">
                Aucune dépense ce mois
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* ROW 3: Transactions & Recurring */}
      <div className="grid grid-cols-2 gap-6">
        {/* Last Transactions */}
        <Card className="bg-card border-border">
          <CardHeader>
            <CardTitle>Dernières transactions</CardTitle>
          </CardHeader>
          <CardContent>
            {lastTransactions.length > 0 ? (
              <div className="space-y-3">
                {lastTransactions.map((tx) => {
                  const account = accounts.find((a) => a.id === tx.accountId);
                  const emoji = CATEGORY_EMOJIS[tx.category] || "•";
                  const isIncome = tx.type === "income";

                  return (
                    <div
                      key={tx.id}
                      className="flex items-center justify-between py-2 text-sm border-b border-border last:border-0"
                    >
                      <div className="flex items-center gap-3 flex-1">
                        <span className="text-lg">{emoji}</span>
                        <div className="flex-1 min-w-0">
                          <p className="text-foreground truncate">{tx.description}</p>
                          <p className="text-xs text-muted-foreground">
                            {formatDate(tx.date.toString())} • {account?.name}
                          </p>
                        </div>
                      </div>
                      <div
                        className={`font-mono font-medium text-right whitespace-nowrap ml-2 ${
                          isIncome ? "text-green-500" : "text-foreground"
                        }`}
                      >
                        {isIncome ? "+" : "-"}
                        {formatCurrency(tx.amount)}
                      </div>
                    </div>
                  );
                })}
                <Link
                  href="/depenses"
                  className="inline-flex items-center text-sm text-indigo-500 hover:text-indigo-400 mt-4"
                >
                  Voir tout →
                </Link>
              </div>
            ) : (
              <p className="text-muted-foreground">Aucune transaction</p>
            )}
          </CardContent>
        </Card>

        {/* Upcoming Recurring */}
        <Card className="bg-card border-border">
          <CardHeader>
            <CardTitle>Prochains prélèvements</CardTitle>
          </CardHeader>
          <CardContent>
            {nextRecurringTransactions.length > 0 ? (
              <div className="space-y-3">
                {nextRecurringTransactions.map((recurring) => {
                  const isIncome = recurring.type === "income";
                  const emoji = CATEGORY_EMOJIS[recurring.category] || "•";

                  return (
                    <div
                      key={recurring.id}
                      className="flex items-center justify-between py-2 text-sm border-b border-border last:border-0"
                    >
                      <div className="flex items-center gap-3 flex-1">
                        <span className="text-lg">{emoji}</span>
                        <div className="flex-1 min-w-0">
                          <p className="text-foreground truncate">
                            {recurring.label}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {recurring.nextOccurrence}
                          </p>
                        </div>
                      </div>
                      <div
                        className={`font-mono font-medium text-right whitespace-nowrap ml-2 ${
                          isIncome ? "text-green-500" : "text-foreground"
                        }`}
                      >
                        {isIncome ? "+" : "-"}
                        {formatCurrency(recurring.amount)}
                      </div>
                    </div>
                  );
                })}
                <Link
                  href="/recurrents"
                  className="inline-flex items-center text-sm text-indigo-500 hover:text-indigo-400 mt-4"
                >
                  Voir tout →
                </Link>
              </div>
            ) : (
              <p className="text-muted-foreground">Aucun prélèvement programmé</p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
