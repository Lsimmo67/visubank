"use client";

import { useMemo, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useFinanceStore, getBalanceAtDate } from "@/lib/store";
import { formatCurrency } from "@/lib/utils/currency";
import { calculateForecast } from "@/lib/utils/forecast";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

const DAYS_HEADER = ["Lun", "Mar", "Mer", "Jeu", "Ven", "Sam", "Dim"];
const MONTH_NAMES = [
  "Janvier", "Février", "Mars", "Avril", "Mai", "Juin",
  "Juillet", "Août", "Septembre", "Octobre", "Novembre", "Décembre",
];

const LOW_THRESHOLD = 200000;

export default function CalendrierPage() {
  const { accounts, transactions, recurringTransactions } = useFinanceStore();
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const [currentMonth, setCurrentMonth] = useState(today.getMonth());
  const [currentYear, setCurrentYear] = useState(today.getFullYear());

  const goToPreviousMonth = () => {
    if (currentMonth === 0) {
      setCurrentMonth(11);
      setCurrentYear(currentYear - 1);
    } else {
      setCurrentMonth(currentMonth - 1);
    }
  };

  const goToNextMonth = () => {
    if (currentMonth === 11) {
      setCurrentMonth(0);
      setCurrentYear(currentYear + 1);
    } else {
      setCurrentMonth(currentMonth + 1);
    }
  };

  const calendarDays = useMemo(() => {
    if (accounts.length === 0) return [];

    const firstDay = new Date(currentYear, currentMonth, 1);
    const lastDay = new Date(currentYear, currentMonth + 1, 0);
    const daysInMonth = lastDay.getDate();

    let startWeekday = firstDay.getDay() - 1;
    if (startWeekday < 0) startWeekday = 6;

    const cells: Array<{ day: number; date: Date; balance: number; isCurrentMonth: boolean; isToday: boolean } | null> = [];

    for (let i = 0; i < startWeekday; i++) {
      cells.push(null);
    }

    const todayBalance = getBalanceAtDate(accounts, transactions, today);

    const maxDaysAhead = Math.max(0, Math.ceil((lastDay.getTime() - today.getTime()) / 86400000)) + 1;
    const forecastDays = maxDaysAhead > 0
      ? calculateForecast(accounts, transactions, recurringTransactions, maxDaysAhead + 1)
      : [];

    for (let day = 1; day <= daysInMonth; day++) {
      const date = new Date(currentYear, currentMonth, day);
      date.setHours(0, 0, 0, 0);

      const isToday = date.getTime() === today.getTime();
      let balance: number;

      if (date <= today) {
        balance = getBalanceAtDate(accounts, transactions, date);
      } else {
        const daysFromToday = Math.round((date.getTime() - today.getTime()) / 86400000);
        if (daysFromToday < forecastDays.length) {
          balance = forecastDays[daysFromToday].dailyBalance;
        } else {
          balance = todayBalance;
        }
      }

      cells.push({
        day,
        date,
        balance,
        isCurrentMonth: true,
        isToday,
      });
    }

    return cells;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [accounts, transactions, recurringTransactions, currentMonth, currentYear]);

  if (accounts.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <h2 className="text-2xl font-semibold mb-2">Calendrier financier</h2>
          <p className="text-muted-foreground">Créez un compte pour voir votre calendrier.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold">Calendrier</h1>
        <p className="text-muted-foreground mt-2">Vue jour par jour de votre solde</p>
      </div>

      <Card className="rounded-2xl bg-card border-border">
        <CardHeader>
          <div className="flex items-center justify-between">
            <Button variant="ghost" size="icon" onClick={goToPreviousMonth}>
              <ChevronLeft className="w-5 h-5" />
            </Button>
            <CardTitle className="text-xl">
              {MONTH_NAMES[currentMonth]} {currentYear}
            </CardTitle>
            <Button variant="ghost" size="icon" onClick={goToNextMonth}>
              <ChevronRight className="w-5 h-5" />
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {/* Day headers */}
          <div className="grid grid-cols-7 gap-1 mb-1">
            {DAYS_HEADER.map((d) => (
              <div key={d} className="text-center text-xs font-medium text-muted-foreground py-2">
                {d}
              </div>
            ))}
          </div>

          {/* Calendar grid */}
          <div className="grid grid-cols-7 gap-1">
            {calendarDays.map((cell, idx) => {
              if (!cell) {
                return <div key={`empty-${idx}`} className="h-14 sm:h-20" />;
              }

              const { day, balance, isToday } = cell;
              const balanceColor = balance < 0
                ? "text-red-500"
                : balance < LOW_THRESHOLD
                  ? "text-orange-400"
                  : "text-green-500";

              return (
                <div
                  key={day}
                  className={cn(
                    "h-14 sm:h-20 rounded-lg p-1.5 sm:p-2 flex flex-col justify-between transition-colors",
                    "bg-card hover:bg-sidebar-accent/30",
                    isToday && "ring-2 ring-indigo-500 bg-indigo-950/20"
                  )}
                >
                  <span className={cn(
                    "text-sm font-medium",
                    isToday ? "text-indigo-400" : "text-foreground"
                  )}>
                    {day}
                  </span>
                  <span className={cn("text-[10px] sm:text-xs font-mono font-medium", balanceColor)}>
                    {formatCurrency(balance)}
                  </span>
                </div>
              );
            })}
          </div>

          {/* Legend */}
          <div className="flex flex-wrap items-center gap-3 sm:gap-6 mt-4 text-xs text-muted-foreground">
            <div className="flex items-center gap-1.5">
              <div className="w-3 h-3 rounded-full bg-green-500" />
              <span>&gt; 2 000 €</span>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="w-3 h-3 rounded-full bg-orange-400" />
              <span>Solde bas</span>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="w-3 h-3 rounded-full bg-red-500" />
              <span>Négatif</span>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="w-3 h-3 rounded border-2 border-indigo-500" />
              <span>Aujourd&apos;hui</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
