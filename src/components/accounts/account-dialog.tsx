"use client";

import { useState } from "react";
import { v4 as uuidv4 } from "uuid";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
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
import { Account, AccountType } from "@/lib/types";
import { useFinanceStore } from "@/lib/store";
import { ACCOUNT_ICON_OPTIONS } from "@/lib/icons";

const ACCOUNT_TYPES: { value: AccountType; label: string }[] = [
  { value: "checking", label: "Courant" },
  { value: "savings", label: "Épargne" },
  { value: "business", label: "Professionnel" },
  { value: "cash", label: "Cash" },
];

const COLORS = [
  "#6366F1",
  "#10B981",
  "#EF4444",
  "#F59E0B",
  "#8B5CF6",
  "#EC4899",
  "#06B6D4",
  "#F97316",
];

interface AccountDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  account?: Account;
}

export function AccountDialog({
  open,
  onOpenChange,
  account,
}: AccountDialogProps) {
  const [name, setName] = useState(account?.name || "");
  const [type, setType] = useState<AccountType>(account?.type || "checking");
  const [balance, setBalance] = useState(
    account ? String(account.balance / 100) : ""
  );
  const [color, setColor] = useState(account?.color || COLORS[0]);
  const [emoji, setEmoji] = useState(account?.emoji || ACCOUNT_ICON_OPTIONS[0].key);

  const { addAccount, updateAccount } = useFinanceStore();

  const handleSave = () => {
    if (!name.trim()) return;

    const balanceCents = Math.round(parseFloat(balance || "0") * 100);

    if (account) {
      updateAccount(account.id, {
        name,
        type,
        balance: balanceCents,
        color,
        emoji,
      });
    } else {
      const newAccount: Account = {
        id: uuidv4(),
        name,
        type,
        balance: balanceCents,
        color,
        emoji,
        createdAt: new Date(),
      };
      addAccount(newAccount);
    }

    resetForm();
    onOpenChange(false);
  };

  const resetForm = () => {
    setName("");
    setType("checking");
    setBalance("");
    setColor(COLORS[0]);
    setEmoji(ACCOUNT_ICON_OPTIONS[0].key);
  };

  const handleOpenChange = (newOpen: boolean) => {
    if (!newOpen) {
      resetForm();
    }
    onOpenChange(newOpen);
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>{account ? "Modifier le compte" : "Nouveau compte"}</DialogTitle>
          <DialogDescription>
            {account
              ? "Mettez à jour les informations de votre compte"
              : "Créez un nouveau compte pour gérer votre budget"}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="name">Nom du compte</Label>
            <Input
              id="name"
              placeholder="Ex: Compte courant"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="bg-muted border-border"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="type">Type de compte</Label>
            <Select value={type} onValueChange={(value) => setType(value as AccountType)}>
              <SelectTrigger className="bg-muted border-border">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {ACCOUNT_TYPES.map((t) => (
                  <SelectItem key={t.value} value={t.value}>
                    {t.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="balance">Solde initial (EUR)</Label>
            <Input
              id="balance"
              type="number"
              placeholder="0.00"
              value={balance}
              onChange={(e) => setBalance(e.target.value)}
              step="0.01"
              className="bg-muted border-border"
            />
          </div>

          <div className="space-y-2">
            <Label>Couleur</Label>
            <div className="flex gap-2 flex-wrap">
              {COLORS.map((c) => (
                <button
                  key={c}
                  onClick={() => setColor(c)}
                  className={`w-8 h-8 rounded-full transition-transform ${
                    color === c ? "ring-2 ring-offset-2 ring-offset-background scale-110" : ""
                  }`}
                  style={{ backgroundColor: c }}
                />
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <Label>Icône</Label>
            <div className="grid grid-cols-6 gap-2">
              {ACCOUNT_ICON_OPTIONS.map((opt) => {
                const Icon = opt.icon;
                return (
                  <button
                    key={opt.key}
                    onClick={() => setEmoji(opt.key)}
                    className={`flex flex-col items-center gap-1 p-2 rounded-xl transition-colors ${
                      emoji === opt.key
                        ? "bg-indigo-600/20 border border-indigo-600"
                        : "hover:bg-muted border border-border"
                    }`}
                  >
                    <Icon className="w-5 h-5 text-foreground" />
                    <span className="text-[9px] text-muted-foreground leading-tight">{opt.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="flex gap-2 justify-end">
          <Button variant="outline" onClick={() => handleOpenChange(false)}>
            Annuler
          </Button>
          <Button
            className="bg-indigo-600 hover:bg-indigo-700"
            onClick={handleSave}
            disabled={!name.trim()}
          >
            {account ? "Mettre à jour" : "Créer"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
