"use client";

import * as React from "react";
import { v4 as uuidv4 } from "uuid";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useFinanceStore } from "@/lib/store";
import { Transaction } from "@/lib/types";
import { getCategoryIcon, getAccountIcon } from "@/lib/icons";

const EXPENSE_CATEGORIES = [
  "Logement",
  "Transport",
  "Alimentation",
  "Énergie",
  "Télécom",
  "Loisirs",
  "Shopping",
  "Santé",
  "Formation",
  "Professionnel",
  "Banque",
  "Abonnements",
  "Autre",
];

const INCOME_CATEGORIES = [
  "Salaire",
  "Freelance",
  "Investissements",
  "Loyers",
  "Cadeaux",
  "Remboursements",
  "Plus-values",
  "Autre",
];

interface TransactionDialogProps {
  type: "expense" | "income";
  transaction?: Transaction;
  onSave?: () => void;
  trigger?: React.ReactNode;
}

export function TransactionDialog({
  type,
  transaction,
  onSave,
  trigger,
}: TransactionDialogProps) {
  const [open, setOpen] = React.useState(false);
  const { accounts, addTransaction, updateTransaction } = useFinanceStore();

  const categories =
    type === "expense" ? EXPENSE_CATEGORIES : INCOME_CATEGORIES;

  const [formData, setFormData] = React.useState({
    accountId: transaction?.accountId || accounts[0]?.id || "",
    amount: transaction ? Math.abs(transaction.amount) / 100 : 0,
    label: transaction?.description || "",
    category: transaction?.category || categories[0],
    date: transaction?.date
      ? new Date(transaction.date).toISOString().split("T")[0]
      : new Date().toISOString().split("T")[0],
    notes: transaction?.notes || "",
    tags: transaction?.tags?.join(", ") || "",
  });

  const handleSave = () => {
    if (!formData.accountId || !formData.amount || !formData.label) {
      alert("Veuillez remplir tous les champs obligatoires");
      return;
    }

    const amountInCents = Math.round(Math.abs(formData.amount) * 100);
    const amount =
      type === "expense"
        ? -amountInCents
        : amountInCents;

    const transactionData: Transaction = {
      id: transaction?.id || uuidv4(),
      accountId: formData.accountId,
      description: formData.label,
      amount,
      category: formData.category,
      type,
      date: new Date(formData.date),
      notes: formData.notes || undefined,
      tags: formData.tags
        ? formData.tags.split(",").map((t) => t.trim())
        : undefined,
      createdAt: transaction?.createdAt || new Date(),
    };

    if (transaction) {
      updateTransaction(transaction.id, transactionData);
    } else {
      addTransaction(transactionData);
    }

    setOpen(false);
    onSave?.();
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {trigger || <Button variant="outline">Ajouter</Button>}
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>
            {transaction
              ? "Éditer la transaction"
              : `Nouvelle ${type === "expense" ? "dépense" : "recette"}`}
          </DialogTitle>
          <DialogDescription>
            {type === "expense"
              ? "Enregistrez une nouvelle dépense"
              : "Enregistrez une nouvelle recette"}
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="grid gap-2">
            <Label htmlFor="account">Compte</Label>
            <Select value={formData.accountId} onValueChange={(v) => setFormData({ ...formData, accountId: v })}>
              <SelectTrigger>
                <SelectValue placeholder="Sélectionner un compte" />
              </SelectTrigger>
              <SelectContent>
                {accounts.map((acc) => {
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

          <div className="grid gap-2">
            <Label htmlFor="label">Libellé</Label>
            <Input
              id="label"
              value={formData.label}
              onChange={(e) =>
                setFormData({ ...formData, label: e.target.value })
              }
              placeholder="Ex: Courses, Salaire..."
            />
          </div>

          <div className="grid gap-2">
            <Label htmlFor="amount">Montant (€)</Label>
            <Input
              id="amount"
              type="number"
              step="0.01"
              min="0"
              value={formData.amount}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  amount: parseFloat(e.target.value) || 0,
                })
              }
              placeholder="0.00"
            />
          </div>

          <div className="grid gap-2">
            <Label htmlFor="category">Catégorie</Label>
            <Select
              value={formData.category}
              onValueChange={(v) =>
                setFormData({ ...formData, category: v })
              }
            >
              <SelectTrigger>
                <SelectValue placeholder="Sélectionner une catégorie" />
              </SelectTrigger>
              <SelectContent>
                {categories.map((cat) => {
                  const { icon: CatIcon, color } = getCategoryIcon(cat);
                  return (
                    <SelectItem key={cat} value={cat}>
                      <span className="flex items-center gap-2">
                        <CatIcon className="w-3.5 h-3.5" style={{ color }} />
                        {cat}
                      </span>
                    </SelectItem>
                  );
                })}
              </SelectContent>
            </Select>
          </div>

          <div className="grid gap-2">
            <Label htmlFor="date">Date</Label>
            <Input
              id="date"
              type="date"
              value={formData.date}
              onChange={(e) =>
                setFormData({ ...formData, date: e.target.value })
              }
            />
          </div>

          <div className="grid gap-2">
            <Label htmlFor="notes">Notes (optionnel)</Label>
            <Textarea
              id="notes"
              value={formData.notes}
              onChange={(e) =>
                setFormData({ ...formData, notes: e.target.value })
              }
              placeholder="Ajouter des notes..."
              className="resize-none"
              rows={3}
            />
          </div>

          <div className="grid gap-2">
            <Label htmlFor="tags">Étiquettes (optionnel)</Label>
            <Input
              id="tags"
              value={formData.tags}
              onChange={(e) =>
                setFormData({ ...formData, tags: e.target.value })
              }
              placeholder="Séparées par des virgules (ex: urgent, important)"
            />
          </div>
        </div>

        <div className="flex gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => setOpen(false)}
          >
            Annuler
          </Button>
          <Button type="button" onClick={handleSave}>
            Enregistrer
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
