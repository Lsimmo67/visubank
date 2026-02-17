"use client";

import * as React from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useFinanceStore } from "@/lib/store";
import { formatCurrency } from "@/lib/utils/currency";
import { formatDate } from "@/lib/utils/date";
import {
  getMonthRange,
  getLastMonthRange,
  getThreeMonthsRange,
  getYearRange,
} from "@/lib/utils/date";
import { TransactionDialog } from "./transaction-dialog";
import { TransactionSheet } from "./transaction-sheet";
import { getCategoryIcon } from "@/lib/icons";
import { Plus } from "lucide-react";
import { Transaction } from "@/lib/types";

interface TransactionListProps {
  type: "expense" | "income";
}

type Period = "month" | "lastMonth" | "threeMonths" | "year";

export function TransactionList({ type }: TransactionListProps) {
  const { transactions, accounts } = useFinanceStore();
  const [period, setPeriod] = React.useState<Period>("month");
  const [selectedAccounts, setSelectedAccounts] = React.useState<string[]>([]);
  const [sortBy, setSortBy] = React.useState<
    "date" | "label" | "category" | "account" | "amount"
  >("date");
  const [sortOrder, setSortOrder] = React.useState<"asc" | "desc">("desc");
  const [currentPage, setCurrentPage] = React.useState(1);
  const [selectedTransaction, setSelectedTransaction] = React.useState<Transaction | null>(null);
  const [sheetOpen, setSheetOpen] = React.useState(false);

  const itemsPerPage = 20;

  const getPeriodRange = React.useCallback(() => {
    const now = new Date();
    switch (period) {
      case "month":
        return getMonthRange(now);
      case "lastMonth":
        return getLastMonthRange(now);
      case "threeMonths":
        return getThreeMonthsRange(now);
      case "year":
        return getYearRange(now);
    }
  }, [period]);

  const filteredTransactions = React.useMemo(() => {
    const { start, end } = getPeriodRange();
    const activeAccounts =
      selectedAccounts.length > 0 ? selectedAccounts : accounts.map((a) => a.id);

    return transactions
      .filter((tx) => {
        const txDate = new Date(tx.date);
        return (
          tx.type === type &&
          txDate >= start &&
          txDate <= end &&
          activeAccounts.includes(tx.accountId)
        );
      })
      .sort((a, b) => {
        const key = sortBy === "label" ? "description" : sortBy === "account" ? "accountId" : sortBy;
        let aVal = a[key as keyof typeof a] as string | number | Date;
        let bVal = b[key as keyof typeof b] as string | number | Date;

        if (sortBy === "category" || sortBy === "label") {
          aVal = (aVal as string).toLowerCase();
          bVal = (bVal as string).toLowerCase();
        }

        if (aVal < bVal) return sortOrder === "asc" ? -1 : 1;
        if (aVal > bVal) return sortOrder === "asc" ? 1 : -1;
        return 0;
      });
  }, [transactions, type, getPeriodRange, selectedAccounts, sortBy, sortOrder, accounts]);

  const totalAmount = filteredTransactions.reduce(
    (sum, tx) => sum + Math.abs(tx.amount),
    0
  );

  const paginatedTransactions = filteredTransactions.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );
  const totalPages = Math.ceil(filteredTransactions.length / itemsPerPage);

  const toggleAccount = (accountId: string) => {
    setSelectedAccounts((prev) =>
      prev.includes(accountId)
        ? prev.filter((id) => id !== accountId)
        : [...prev, accountId]
    );
    setCurrentPage(1);
  };

  const toggleSort = (column: typeof sortBy) => {
    if (sortBy === column) {
      setSortOrder(sortOrder === "asc" ? "desc" : "asc");
    } else {
      setSortBy(column);
      setSortOrder("asc");
    }
  };

  const handleRefresh = () => {
    setCurrentPage(1);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">
          {type === "expense" ? "Dépenses" : "Recettes"}
        </h1>
        <TransactionDialog
          type={type}
          onSave={handleRefresh}
          trigger={
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              Ajouter
            </Button>
          }
        />
      </div>

      {/* Summary - mobile: single prominent number, desktop: 3 cards */}
      <div className="md:hidden text-center py-2">
        <p className="text-sm text-muted-foreground mb-1">Total</p>
        <p className={`text-3xl font-mono font-bold ${type === "expense" ? "text-red-500" : "text-green-500"}`}>
          {formatCurrency(totalAmount)}
        </p>
        <p className="text-xs text-muted-foreground mt-1">{filteredTransactions.length} transactions</p>
      </div>
      <div className="hidden md:grid gap-4 grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total</CardTitle>
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold ${type === "expense" ? "text-red-600" : "text-green-600"}`}>
              {formatCurrency(totalAmount)}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Transactions</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{filteredTransactions.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Moyenne</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {formatCurrency(filteredTransactions.length > 0 ? totalAmount / filteredTransactions.length : 0)}
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="space-y-4">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium">Période:</span>
            <Select value={period} onValueChange={(v) => {
              setPeriod(v as Period);
              setCurrentPage(1);
            }}>
              <SelectTrigger className="w-40">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="month">Ce mois</SelectItem>
                <SelectItem value="lastMonth">Mois dernier</SelectItem>
                <SelectItem value="threeMonths">3 mois</SelectItem>
                <SelectItem value="year">Année</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {accounts.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {accounts.map((acc) => (
                <Button
                  key={acc.id}
                  variant={
                    selectedAccounts.length === 0 ||
                    selectedAccounts.includes(acc.id)
                      ? "default"
                      : "outline"
                  }
                  size="sm"
                  onClick={() => toggleAccount(acc.id)}
                  className="text-xs"
                >
                  {acc.name}
                </Button>
              ))}
            </div>
          )}
        </div>

        {filteredTransactions.length === 0 ? (
          <div className="rounded-2xl bg-card p-6 text-center">
            <p className="text-muted-foreground">
              Aucune {type === "expense" ? "dépense" : "recette"} pour cette période
            </p>
          </div>
        ) : (
          <>
            {/* Mobile list view */}
            <div className="md:hidden rounded-2xl bg-card">
              {paginatedTransactions.map((tx, idx) => {
                const account = accounts.find((acc) => acc.id === tx.accountId);
                const { icon: CatIcon, color } = getCategoryIcon(tx.category);
                return (
                  <div
                    key={tx.id}
                    className={`flex items-center gap-3 py-3.5 px-4 cursor-pointer hover:bg-white/5 transition-colors ${idx < paginatedTransactions.length - 1 ? "border-b border-white/5" : ""}`}
                    onClick={() => {
                      setSelectedTransaction(tx);
                      setSheetOpen(true);
                    }}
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
                    <span className={`font-mono text-sm font-medium whitespace-nowrap ${type === "expense" ? "text-foreground" : "text-green-500"}`}>
                      {type === "expense" ? "-" : "+"}{formatCurrency(Math.abs(tx.amount))}
                    </span>
                  </div>
                );
              })}
            </div>

            {/* Desktop table view */}
            <Card className="hidden md:block">
              <CardContent className="p-0">
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="cursor-pointer hover:bg-muted" onClick={() => toggleSort("date")}>
                          Date {sortBy === "date" && (sortOrder === "asc" ? "↑" : "↓")}
                        </TableHead>
                        <TableHead className="cursor-pointer hover:bg-muted" onClick={() => toggleSort("label")}>
                          Libellé {sortBy === "label" && (sortOrder === "asc" ? "↑" : "↓")}
                        </TableHead>
                        <TableHead className="cursor-pointer hover:bg-muted" onClick={() => toggleSort("category")}>
                          Catégorie {sortBy === "category" && (sortOrder === "asc" ? "↑" : "↓")}
                        </TableHead>
                        <TableHead className="cursor-pointer hover:bg-muted" onClick={() => toggleSort("account")}>
                          Compte {sortBy === "account" && (sortOrder === "asc" ? "↑" : "↓")}
                        </TableHead>
                        <TableHead className="text-right cursor-pointer hover:bg-muted" onClick={() => toggleSort("amount")}>
                          Montant {sortBy === "amount" && (sortOrder === "asc" ? "↑" : "↓")}
                        </TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {paginatedTransactions.map((tx) => {
                        const account = accounts.find(
                          (acc) => acc.id === tx.accountId
                        );
                        return (
                          <TableRow
                            key={tx.id}
                            className="cursor-pointer hover:bg-muted/50 transition-colors"
                            onClick={() => {
                              setSelectedTransaction(tx);
                              setSheetOpen(true);
                            }}
                          >
                            <TableCell className="font-mono text-sm">
                              {formatDate(tx.date.toString())}
                            </TableCell>
                            <TableCell className="font-medium">
                              {tx.description}
                            </TableCell>
                            <TableCell>
                              <Badge variant="outline">{tx.category}</Badge>
                            </TableCell>
                            <TableCell>
                              {account?.name}
                            </TableCell>
                            <TableCell className="text-right font-mono font-semibold">
                              <span
                                className={
                                  type === "expense"
                                    ? "text-red-600"
                                    : "text-green-600"
                                }
                              >
                                {type === "expense" ? "-" : "+"}
                                {formatCurrency(Math.abs(tx.amount))}
                              </span>
                            </TableCell>
                          </TableRow>
                        );
                      })}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>
          </>
        )}

        {totalPages > 1 && (
          <div className="flex items-center justify-between">
            <div className="text-sm text-muted-foreground">
              Page {currentPage} sur {totalPages}
            </div>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                disabled={currentPage === 1}
              >
                Précédent
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                disabled={currentPage === totalPages}
              >
                Suivant
              </Button>
            </div>
          </div>
        )}
      </div>

      <TransactionSheet
        transaction={selectedTransaction}
        open={sheetOpen}
        onOpenChange={setSheetOpen}
        onTransactionUpdated={handleRefresh}
      />
    </div>
  );
}
