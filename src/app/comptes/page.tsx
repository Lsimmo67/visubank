"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useFinanceStore, getBalanceAtDate, getAccountBalanceAtDate } from "@/lib/store";
import { formatCurrency } from "@/lib/utils/currency";
import { AccountDialog } from "@/components/accounts/account-dialog";
import { getAccountIcon } from "@/lib/icons";
import { MoreVertical, Plus } from "lucide-react";
import { Account } from "@/lib/types";

const ACCOUNT_TYPE_LABELS: Record<string, string> = {
  checking: "Courant",
  savings: "Épargne",
  business: "Professionnel",
  cash: "Cash",
};

export default function ComptesPage() {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingAccount, setEditingAccount] = useState<Account | undefined>();
  const { accounts, transactions, deleteAccount } = useFinanceStore();

  const now = new Date();

  const totalBalance = getBalanceAtDate(accounts, transactions, now);

  const accountBalances = accounts.map((account) => ({
    ...account,
    currentBalance: getAccountBalanceAtDate(accounts, transactions, account.id, now),
  }));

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
          <span className="hidden sm:inline">Nouveau compte</span>
          <span className="sm:hidden">Nouveau</span>
        </Button>
      </div>

      {accounts.length === 0 ? (
        <div className="rounded-2xl bg-card p-12 text-center">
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
        </div>
      ) : (
        <>
          {/* Summary - just total balance */}
          <div className="text-center py-4">
            <p className="text-sm text-muted-foreground mb-1">Solde total</p>
            <p className="text-4xl font-mono font-bold">{formatCurrency(totalBalance)}</p>
          </div>

          {/* Account cards - colored grid */}
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-3">
            {accountBalances.map((account) => {
              const AccountIcon = getAccountIcon(account.emoji);
              return (
                <div
                  key={account.id}
                  className="rounded-2xl p-4 relative group transition-transform hover:scale-[1.02]"
                  style={{ backgroundColor: account.color }}
                >
                  {/* Dropdown */}
                  <div className="absolute top-2 right-2">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="sm" className="h-8 w-8 p-0 text-white/70 hover:text-white hover:bg-white/20">
                          <MoreVertical className="w-4 h-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="bg-zinc-900 border-white/10">
                        <DropdownMenuItem onClick={() => handleEditClick(account)} className="cursor-pointer">
                          Modifier
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onClick={() => handleDeleteClick(account.id)}
                          className="cursor-pointer text-red-500"
                        >
                          Supprimer
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>

                  <div className="flex items-center gap-2 mb-4">
                    <div className="w-9 h-9 rounded-full bg-white/20 flex items-center justify-center">
                      <AccountIcon className="w-4 h-4 text-white" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-white truncate">{account.name}</p>
                      <p className="text-xs text-white/60">{ACCOUNT_TYPE_LABELS[account.type]}</p>
                    </div>
                  </div>
                  <p className="text-xl font-mono font-bold text-white">
                    {formatCurrency(account.currentBalance)}
                  </p>
                </div>
              );
            })}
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
