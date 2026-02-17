"use client";

import React, { useMemo, useState } from "react";
import { Card } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine } from "recharts";
import { useFinanceStore, getBalanceAtDate } from "@/lib/store";
import { formatCurrency } from "@/lib/utils/currency";
import { calculateForecast } from "@/lib/utils/forecast";
import { getAccountIcon } from "@/lib/icons";

type PeriodOption = "30" | "60" | "90" | "180" | "365";

const PERIOD_LABELS: Record<PeriodOption, string> = {
  "30": "30 jours",
  "60": "60 jours",
  "90": "90 jours",
  "180": "6 mois",
  "365": "1 an",
};

const FRENCH_DAYS = ["Dim", "Lun", "Mar", "Mer", "Jeu", "Ven", "Sam"];
const FRENCH_MONTHS = ["jan", "fév", "mar", "avr", "mai", "juin", "juil", "aoû", "sep", "oct", "nov", "déc"];

function formatDateFrench(dateStr: string): string {
  const date = new Date(dateStr + "T00:00:00");
  const dayName = FRENCH_DAYS[date.getDay()];
  const day = date.getDate();
  const month = FRENCH_MONTHS[date.getMonth()];
  return `${dayName} ${day} ${month}`;
}

export default function ForecastPage() {
  const { accounts, transactions, recurringTransactions } = useFinanceStore();
  const [period, setPeriod] = useState<PeriodOption>("30");
  const [accountFilter, setAccountFilter] = useState<string>("all");

  const daysCount = parseInt(period);
  const lowBalanceThreshold = 200000;

  const forecast = useMemo(() => {
    if (accounts.length === 0) return [];
    return calculateForecast(
      accounts,
      transactions,
      recurringTransactions,
      daysCount,
      accountFilter === "all" ? undefined : accountFilter,
      lowBalanceThreshold
    );
  }, [accounts, transactions, recurringTransactions, daysCount, accountFilter]);

  const currentBalance = useMemo(() => {
    if (accountFilter === "all") return getBalanceAtDate(accounts, transactions, new Date());
    const filteredAccounts = accounts.filter(a => a.id === accountFilter);
    return getBalanceAtDate(filteredAccounts, transactions.filter(t => t.accountId === accountFilter), new Date());
  }, [accounts, transactions, accountFilter]);

  const endDayBalance = forecast.length > 0 ? forecast[forecast.length - 1].dailyBalance : currentBalance;

  const minBalance = useMemo(() => {
    if (forecast.length === 0) return { balance: currentBalance, date: "" };
    let min = { balance: currentBalance, date: forecast[0].date };
    for (const day of forecast) {
      if (day.dailyBalance < min.balance) {
        min = { balance: day.dailyBalance, date: day.date };
      }
    }
    return min;
  }, [forecast, currentBalance]);

  const negativeAlert = useMemo(() => {
    for (const day of forecast) {
      if (day.alert === "negative") {
        return day.date;
      }
    }
    return null;
  }, [forecast]);

  const chartData = useMemo(() => {
    return forecast.map(day => ({
      date: formatDateFrench(day.date),
      balance: Math.round(day.dailyBalance / 100),
      fullDate: day.date,
    }));
  }, [forecast]);

  if (accounts.length === 0) {
    return (
      <div>
        <div className="text-center py-12">
          <h1 className="text-3xl font-bold mb-2">Prévisionnel financier</h1>
          <p className="text-muted-foreground">Aucun compte configuré. Créez un compte pour voir vos prévisions.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-6">Prévisionnel financier</h1>
          <div className="flex flex-col sm:flex-row gap-4 sm:items-end">
            <div className="flex-1">
              <label className="text-sm font-medium text-muted-foreground mb-2 block">Période</label>
              <Select value={period} onValueChange={(value) => setPeriod(value as PeriodOption)}>
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="30">{PERIOD_LABELS["30"]}</SelectItem>
                  <SelectItem value="60">{PERIOD_LABELS["60"]}</SelectItem>
                  <SelectItem value="90">{PERIOD_LABELS["90"]}</SelectItem>
                  <SelectItem value="180">{PERIOD_LABELS["180"]}</SelectItem>
                  <SelectItem value="365">{PERIOD_LABELS["365"]}</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex-1">
              <label className="text-sm font-medium text-muted-foreground mb-2 block">Compte</label>
              <Select value={accountFilter} onValueChange={setAccountFilter}>
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tous les comptes</SelectItem>
                  {accounts.map(acc => {
                    const AccIcon = getAccountIcon(acc.emoji);
                    return (
                      <SelectItem key={acc.id} value={acc.id}>
                        <span className="flex items-center gap-2">
                          <AccIcon className="w-3.5 h-3.5" style={{ color: acc.color }} />
                          {acc.name}
                        </span>
                      </SelectItem>
                    );
                  })}
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4 mb-6 md:mb-8">
          <Card className="p-4 rounded-2xl bg-card border-border">
            <p className="text-xs font-medium text-muted-foreground mb-1">Solde actuel</p>
            <p className="text-2xl font-bold">{formatCurrency(currentBalance)}</p>
          </Card>
          <Card className="p-4 rounded-2xl bg-card border-border">
            <p className="text-xs font-medium text-muted-foreground mb-1">Solde dans {period} j</p>
            <p className="text-2xl font-bold">{formatCurrency(endDayBalance)}</p>
          </Card>
          <Card className="p-4 rounded-2xl bg-card border-border">
            <p className="text-xs font-medium text-muted-foreground mb-1">Solde minimum</p>
            <p className="text-2xl font-bold">{formatCurrency(minBalance.balance)}</p>
            <p className="text-xs text-muted-foreground mt-1">{formatDateFrench(minBalance.date)}</p>
          </Card>
          <Card className={`p-4 rounded-2xl border ${negativeAlert ? "bg-red-950/20 border-red-700/30" : "bg-card border-border"}`}>
            <p className="text-xs font-medium mb-1">{negativeAlert ? "Attention" : "État"}</p>
            {negativeAlert ? (
              <p className="text-sm font-medium text-red-500">Solde négatif prévu le {formatDateFrench(negativeAlert)}</p>
            ) : (
              <p className="text-2xl font-bold text-green-600">Stable</p>
            )}
          </Card>
        </div>

        {/* Chart */}
        <Card className="p-4 md:p-6 rounded-2xl bg-card border-border mb-6 md:mb-8">
          <h2 className="text-lg font-semibold mb-4">Évolution du solde</h2>
          <ResponsiveContainer width="100%" height={280}>
            <AreaChart data={chartData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="colorBalance" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#6366f1" stopOpacity={0.8} />
                  <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
              <XAxis
                dataKey="date"
                stroke="#9ca3af"
                style={{ fontSize: "12px" }}
                tick={{ fill: "#9ca3af" }}
              />
              <YAxis
                stroke="#9ca3af"
                style={{ fontSize: "12px" }}
                tick={{ fill: "#9ca3af" }}
                label={{ value: "Balance (€)", angle: -90, position: "insideLeft", style: { fill: "#9ca3af" } }}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: "#1f2937",
                  border: "1px solid #374151",
                  borderRadius: "8px",
                  color: "#e5e7eb",
                }}
                formatter={(value) => `${value}€`}
                labelStyle={{ color: "#e5e7eb" }}
              />
              <ReferenceLine
                y={0}
                stroke="#ef4444"
                strokeDasharray="5 5"
                label={{ value: "0€", position: "right", fill: "#ef4444" }}
              />
              <ReferenceLine
                y={lowBalanceThreshold / 100}
                stroke="#f97316"
                strokeDasharray="5 5"
                label={{ value: "2000€", position: "right", fill: "#f97316" }}
              />
              <Area
                type="monotone"
                dataKey="balance"
                stroke="#6366f1"
                fillOpacity={1}
                fill="url(#colorBalance)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </Card>

        {/* Timeline Table */}
        <Card className="p-4 md:p-6 rounded-2xl bg-card border-border">
          <h2 className="text-lg font-semibold mb-4">Timeline détaillée</h2>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="text-muted-foreground">Date</TableHead>
                  <TableHead className="text-muted-foreground">Mouvements du jour</TableHead>
                  <TableHead className="text-right text-muted-foreground">Solde fin de journée</TableHead>
                  <TableHead className="text-right text-muted-foreground">Variation</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {forecast.map((day, idx) => {
                  const isToday = idx === 0;
                  const prevBalance = idx === 0 ? currentBalance : forecast[idx - 1].dailyBalance;
                  const variation = day.dailyBalance - prevBalance;
                  const hasMovements = day.movements.length > 0;

                  return (
                    <TableRow
                      key={day.date}
                      className={`${isToday ? "border-l-4 border-l-indigo-500 bg-indigo-950/20" : ""} ${!hasMovements ? "text-muted-foreground" : ""}`}
                    >
                      <TableCell className="font-medium">{formatDateFrench(day.date)}</TableCell>
                      <TableCell>
                        {hasMovements ? (
                          <div className="space-y-1">
                            {day.movements.map((mv, i) => (
                              <div key={i} className="flex items-center gap-2 text-sm">
                                <Badge
                                  variant="outline"
                                  className={mv.type === "income" ? "bg-green-950/30 text-green-400" : "bg-red-950/30 text-red-400"}
                                >
                                  {mv.type === "income" ? "+" : "-"}{formatCurrency(mv.amount)}
                                </Badge>
                                <span className="text-muted-foreground text-xs">{mv.label}</span>
                                {mv.isRecurring && <Badge variant="secondary" className="text-xs">Récurrent</Badge>}
                              </div>
                            ))}
                          </div>
                        ) : (
                          <span className="text-muted-foreground text-sm">Aucun mouvement</span>
                        )}
                      </TableCell>
                      <TableCell className="text-right">
                        <span
                          className={`font-mono font-bold ${
                            day.dailyBalance < 0
                              ? "text-red-500"
                              : day.dailyBalance < 200000
                              ? "text-orange-500"
                              : "text-green-500"
                          }`}
                        >
                          {formatCurrency(day.dailyBalance)}
                        </span>
                      </TableCell>
                      <TableCell className="text-right">
                        <span className={`font-mono ${variation >= 0 ? "text-green-500" : "text-red-500"}`}>
                          {variation >= 0 ? "+" : ""}{formatCurrency(variation)}
                        </span>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        </Card>
      </div>
    </div>
  );
}
