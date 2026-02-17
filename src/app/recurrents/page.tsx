"use client";

import { useState } from "react";
import { useFinanceStore, getMonthlyRecurringTotal } from "@/lib/store";
import { RecurringTransaction, Account } from "@/lib/types";
import { formatCurrency } from "@/lib/utils/currency";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { MoreVertical } from "lucide-react";
import RecurringDialog from "@/components/recurring/recurring-dialog";
import { getNextOccurrence, getFrequencyLabel } from "@/lib/utils/recurring";

export default function RecurrentsPage() {
  const {
    recurringTransactions,
    accounts,
    updateRecurring,
    deleteRecurring,
  } = useFinanceStore();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedRecurring, setSelectedRecurring] =
    useState<RecurringTransaction | null>(null);

  const expenses = recurringTransactions.filter((r) => r.type === "expense");
  const income = recurringTransactions.filter((r) => r.type === "income");

  const monthlyExpenses = getMonthlyRecurringTotal(recurringTransactions, "expense");
  const monthlyIncome = getMonthlyRecurringTotal(recurringTransactions, "income");
  const monthlyBalance = monthlyIncome - monthlyExpenses;

  const handleEdit = (recurring: RecurringTransaction) => {
    setSelectedRecurring(recurring);
    setIsDialogOpen(true);
  };

  const handleDelete = (id: string) => {
    deleteRecurring(id);
  };

  const handleToggleActive = (id: string, currentState: boolean) => {
    updateRecurring(id, { isActive: !currentState });
  };

  const handleDialogClose = () => {
    setIsDialogOpen(false);
    setSelectedRecurring(null);
  };

  const getAccountName = (accountId: string): string => {
    return accounts.find((a) => a.id === accountId)?.name || "Unknown";
  };

  const getAccountColor = (accountId: string): string => {
    return accounts.find((a) => a.id === accountId)?.color || "#000000";
  };

  const RecurringCard = ({ recurring }: { recurring: RecurringTransaction }) => {
    const categoryEmoji = getCategoryEmoji(recurring.category);

    return (
      <Card className="p-4 hover:shadow-lg transition-shadow">
        <div className="flex justify-between items-start mb-3">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-1">
              <span className="text-lg">{categoryEmoji}</span>
              <h3 className="font-semibold text-sm">{recurring.label}</h3>
            </div>
            <div className="text-xs text-muted-foreground">
              {getAccountName(recurring.accountId)}
            </div>
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                <MoreVertical className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => handleEdit(recurring)}>
                Modifier
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => handleDelete(recurring.id)}
                className="text-red-600"
              >
                Supprimer
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        <div className="space-y-2 mb-3">
          <div className="flex justify-between items-center">
            <span
              className={`font-semibold text-sm ${
                recurring.type === "expense" ? "text-red-600" : "text-green-600"
              }`}
            >
              {recurring.type === "expense" ? "-" : "+"}
              {formatCurrency(recurring.amount)}
            </span>
            <Badge variant="secondary" className="text-xs">
              {getFrequencyLabel(recurring.frequency)}
            </Badge>
          </div>

          <div className="flex items-center justify-between">
            <div className="flex gap-2">
              <Badge
                variant="outline"
                style={{
                  backgroundColor: getAccountColor(recurring.accountId),
                  color: "white",
                }}
                className="text-xs border-0"
              >
                {getAccountName(recurring.accountId)}
              </Badge>
            </div>
            <Switch
              checked={recurring.isActive}
              onCheckedChange={() =>
                handleToggleActive(recurring.id, recurring.isActive)
              }
            />
          </div>

          <div className="text-xs text-muted-foreground pt-1">
            Prochaine: {getNextOccurrence(recurring)}
          </div>
        </div>
      </Card>
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">Récurrents</h1>
        <Button onClick={() => setIsDialogOpen(true)}>
          + Nouveau récurrent
        </Button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-3 gap-4">
        <Card className="p-6 bg-card border-border">
          <div className="text-sm text-muted-foreground mb-1">Dépenses mensuelles</div>
          <div className="text-2xl font-bold text-red-600">
            {formatCurrency(monthlyExpenses)}
          </div>
        </Card>
        <Card className="p-6 bg-card border-border">
          <div className="text-sm text-muted-foreground mb-1">Revenus mensuels</div>
          <div className="text-2xl font-bold text-green-600">
            {formatCurrency(monthlyIncome)}
          </div>
        </Card>
        <Card
          className={`p-6 bg-card border-border`}
        >
          <div className="text-sm text-muted-foreground mb-1">Solde mensuel</div>
          <div
            className={`text-2xl font-bold ${
              monthlyBalance >= 0 ? "text-green-600" : "text-red-600"
            }`}
          >
            {monthlyBalance >= 0 ? "+" : "-"}
            {formatCurrency(Math.abs(monthlyBalance))}
          </div>
        </Card>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="expenses" className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="expenses">
            Prélèvements ({expenses.length})
          </TabsTrigger>
          <TabsTrigger value="income">
            Revenus récurrents ({income.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="expenses" className="mt-6">
          {expenses.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-muted-foreground mb-4">
                Aucun prélèvement récurrent
              </p>
              <Button onClick={() => setIsDialogOpen(true)} variant="outline">
                Créer un prélèvement
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {expenses.map((recurring) => (
                <RecurringCard key={recurring.id} recurring={recurring} />
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="income" className="mt-6">
          {income.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-muted-foreground mb-4">Aucun revenu récurrent</p>
              <Button onClick={() => setIsDialogOpen(true)} variant="outline">
                Créer un revenu
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {income.map((recurring) => (
                <RecurringCard key={recurring.id} recurring={recurring} />
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>

      {/* Dialog */}
      <RecurringDialog
        open={isDialogOpen}
        onOpenChange={setIsDialogOpen}
        initialData={selectedRecurring}
        onClose={handleDialogClose}
      />
    </div>
  );
}

function getCategoryEmoji(category: string): string {
  const emojiMap: Record<string, string> = {
    "Logement": "🏠",
    "Transport": "🚗",
    "Alimentation": "🍔",
    "Énergie": "💡",
    "Télécom": "📱",
    "Loisirs": "🎭",
    "Shopping": "👕",
    "Santé": "🏥",
    "Formation": "📚",
    "Professionnel": "💼",
    "Banque": "🏦",
    "Abonnements": "📦",
    "Salaire": "💼",
    "Freelance": "🏢",
    "Investissements": "💰",
    "Loyers": "🏠",
    "Cadeaux": "🎁",
    "Remboursements": "💸",
    "Plus-values": "📈",
    "Autre": "❓",
  };
  return emojiMap[category] || "❓";
}
