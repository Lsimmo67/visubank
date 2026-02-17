"use client";

import { useState, useMemo } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useFinanceStore, getTotalBalance, getAccountBalance } from "@/lib/store";
import { formatCurrency } from "@/lib/utils/currency";
import { AccountDialog } from "@/components/accounts/account-dialog";
import { MoreVertical, Plus } from "lucide-react";
import { Account, AccountType } from "@/lib/types";

const ACCOUNT_TYPE_LABELS: Record<AccountType, string> = {
  checking: "Courant",
  savings: "Épargne",
  business: "Professionnel",
  cash: "Cash",
};

export default function ComptesPage() {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingAccount, setEditingAccount] = useState<Account | undefined>();
  const { accounts, transactions, deleteAccount } = useFinanceStore();

  const totalBalance = useMemo(
    () => getTotalBalance(accounts, transactions),
    [accounts, transactions]
  );

  const accountBalances = useMemo(() => {
    return accounts.map((account) => ({
      ...account,
      currentBalance: getAccountBalance(accounts, transactions, account.id),
    }));
  }, [accounts, transactions]);

  const handleEditClick = (account: Account) => {
    setEditingAccount(account);
    setDialogOpen(true);
  };

  const handleCreateNew = () => {
    setEditingAccount(undefined);
    setDialogOpen(true);
  };

  const handleDeleteClick = (accountId: string) => {
    deleteAccount(accountId);
  };

  const handleDialogOpenChange = (open: boolean) => {
    setDialogOpen(open);
    if (!open) {
      setEditingAccount(undefined);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Mes comptes</h1>
        <Button
          onClick={handleCreateNew}
          className="bg-indigo-600 hover:bg-indigo-700 gap-2"
        >
          <Plus className="w-4 h-4" />
          Nouveau compte
        </Button>
      </div>

      {accounts.length === 0 ? (
        <Card className="p-12 text-center border-border">
          <p className="text-lg text-muted-foreground mb-4">
            Aucun compte créé pour le moment
          </p>
          <p className="text-sm text-muted-foreground mb-6">
            Créez votre premier compte pour commencer à gérer votre budget
          </p>
          <Button
            onClick={handleCreateNew}
            className="bg-indigo-600 hover:bg-indigo-700"
          >
            Créer mon premier compte
          </Button>
        </Card>
      ) : (
        <>
          <SummaryCard
            totalBalance={totalBalance}
            accountBalances={accountBalances}
          />

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {accountBalances.map((account) => (
              <AccountCard
                key={account.id}
                account={account}
                currentBalance={account.currentBalance}
                onEdit={() => handleEditClick(account)}
                onDelete={() => handleDeleteClick(account.id)}
              />
            ))}
          </div>
        </>
      )}

      <AccountDialog
        open={dialogOpen}
        onOpenChange={handleDialogOpenChange}
        account={editingAccount}
      />
    </div>
  );
}

interface SummaryCardProps {
  totalBalance: number;
  accountBalances: Array<Account & { currentBalance: number }>;
}

function SummaryCard({ totalBalance, accountBalances }: SummaryCardProps) {
  return (
    <Card className="p-6 border-border bg-card">
      <div className="mb-6">
        <p className="text-sm text-muted-foreground mb-2">Solde total</p>
        <p className="text-4xl font-mono font-bold">
          {formatCurrency(totalBalance)}
        </p>
      </div>

      {accountBalances.length > 0 && (
        <div className="space-y-2">
          <p className="text-xs text-muted-foreground mb-3">Répartition par compte</p>
          <div className="flex h-2 rounded-full overflow-hidden bg-muted gap-0.5">
            {accountBalances.map((account) => {
              const percentage = totalBalance > 0 ? (account.currentBalance / totalBalance) * 100 : 0;
              return (
                <div
                  key={account.id}
                  style={{
                    width: `${percentage}%`,
                    backgroundColor: account.color,
                  }}
                  className="transition-all"
                />
              );
            })}
          </div>
          <div className="flex flex-wrap gap-3 mt-3">
            {accountBalances.map((account) => (
              <div key={account.id} className="flex items-center gap-2 text-xs">
                <div
                  className="w-3 h-3 rounded-full"
                  style={{ backgroundColor: account.color }}
                />
                <span className="text-muted-foreground">{account.name}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </Card>
  );
}

interface AccountCardProps {
  account: Account;
  currentBalance: number;
  onEdit: () => void;
  onDelete: () => void;
}

function AccountCard({
  account,
  currentBalance,
  onEdit,
  onDelete,
}: AccountCardProps) {
  return (
    <Card
      className="p-5 border-l-4 transition-all hover:translate-y-[-2px] cursor-pointer border-border bg-card"
      style={{ borderLeftColor: account.color }}
    >
      <div className="flex justify-between items-start mb-3">
        <div className="flex items-center gap-3">
          <span className="text-3xl">{account.emoji}</span>
          <div>
            <p className="font-semibold text-sm">{account.name}</p>
            <Badge variant="secondary" className="text-xs mt-1">
              {ACCOUNT_TYPE_LABELS[account.type]}
            </Badge>
          </div>
        </div>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
              <MoreVertical className="w-4 h-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="bg-muted border-border">
            <DropdownMenuItem onClick={onEdit} className="cursor-pointer">
              Modifier
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={onDelete}
              className="cursor-pointer text-red-500"
            >
              Supprimer
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <div className="mt-6">
        <p className="text-xs text-muted-foreground mb-1">Solde</p>
        <p className="text-2xl font-mono font-bold">
          {formatCurrency(currentBalance)}
        </p>
      </div>
    </Card>
  );
}
