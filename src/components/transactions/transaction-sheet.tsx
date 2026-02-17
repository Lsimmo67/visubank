"use client";

import * as React from "react";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { useFinanceStore } from "@/lib/store";
import { Transaction } from "@/lib/types";
import { formatCurrency } from "@/lib/utils/currency";
import { formatDate } from "@/lib/utils/date";
import { TransactionDialog } from "./transaction-dialog";
import { getCategoryIcon, getAccountIcon } from "@/lib/icons";

interface TransactionSheetProps {
  transaction: Transaction | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onTransactionUpdated?: () => void;
}

export function TransactionSheet({
  transaction,
  open,
  onOpenChange,
  onTransactionUpdated,
}: TransactionSheetProps) {
  const { accounts, deleteTransaction } = useFinanceStore();

  if (!transaction) return null;

  const account = accounts.find((acc) => acc.id === transaction.accountId);
  const { icon: CatIcon, color: catColor } = getCategoryIcon(transaction.category);

  const handleDelete = () => {
    if (
      window.confirm(
        "Êtes-vous sûr de vouloir supprimer cette transaction ?"
      )
    ) {
      deleteTransaction(transaction.id);
      onOpenChange(false);
      onTransactionUpdated?.();
    }
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-full sm:max-w-[425px]">
        <SheetHeader>
          <SheetTitle>Détails de la transaction</SheetTitle>
          <SheetDescription>
            {formatDate(transaction.date.toString())}
          </SheetDescription>
        </SheetHeader>

        <div className="mt-6 space-y-4">
          <div className="grid gap-2">
            <span className="text-sm font-medium text-muted-foreground">
              Libellé
            </span>
            <p className="text-base font-semibold">{transaction.description}</p>
          </div>

          <Separator />

          <div className="grid grid-cols-2 gap-4">
            <div className="grid gap-2">
              <span className="text-sm font-medium text-muted-foreground">
                Montant
              </span>
              <p
                className={`text-lg font-bold ${
                  transaction.amount < 0
                    ? "text-red-600"
                    : "text-green-600"
                }`}
              >
                {transaction.amount < 0 ? "-" : "+"}
                {formatCurrency(Math.abs(transaction.amount))}
              </p>
            </div>

            <div className="grid gap-2">
              <span className="text-sm font-medium text-muted-foreground">
                Compte
              </span>
              {account && (() => {
                const AccIcon = getAccountIcon(account.emoji);
                return (
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-6 rounded-full flex items-center justify-center" style={{ backgroundColor: account.color + "33" }}>
                      <AccIcon className="w-3 h-3" style={{ color: account.color }} />
                    </div>
                    <span className="text-base font-semibold">{account.name}</span>
                  </div>
                );
              })()}
            </div>
          </div>

          <Separator />

          <div className="grid gap-2">
            <span className="text-sm font-medium text-muted-foreground">
              Catégorie
            </span>
            <div className="flex items-center gap-2">
              <div
                className="w-7 h-7 rounded-full flex items-center justify-center"
                style={{ backgroundColor: catColor + "20" }}
              >
                <CatIcon className="w-3.5 h-3.5" style={{ color: catColor }} />
              </div>
              <Badge variant="outline" className="w-fit">
                {transaction.category}
              </Badge>
            </div>
          </div>

          {transaction.notes && (
            <>
              <Separator />
              <div className="grid gap-2">
                <span className="text-sm font-medium text-muted-foreground">
                  Notes
                </span>
                <p className="text-sm">{transaction.notes}</p>
              </div>
            </>
          )}

          {transaction.tags && transaction.tags.length > 0 && (
            <>
              <Separator />
              <div className="grid gap-2">
                <span className="text-sm font-medium text-muted-foreground">
                  Étiquettes
                </span>
                <div className="flex flex-wrap gap-1">
                  {transaction.tags.map((tag) => (
                    <Badge key={tag} variant="secondary">
                      {tag}
                    </Badge>
                  ))}
                </div>
              </div>
            </>
          )}

          <Separator />

          <div className="text-xs text-muted-foreground">
            Créée le {formatDate(transaction.createdAt.toString())}
          </div>
        </div>

        <div className="mt-8 flex gap-2">
          <TransactionDialog
            type={transaction.type}
            transaction={transaction}
            onSave={() => {
              onOpenChange(false);
              onTransactionUpdated?.();
            }}
            trigger={
              <Button variant="outline" className="flex-1">
                Éditer
              </Button>
            }
          />
          <Button
            variant="destructive"
            className="flex-1"
            onClick={handleDelete}
          >
            Supprimer
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  );
}
