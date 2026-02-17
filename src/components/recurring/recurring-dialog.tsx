"use client";

import { useState } from "react";
import { useFinanceStore } from "@/lib/store";
import { RecurringTransaction } from "@/lib/types";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { format } from "date-fns";
import { fr } from "date-fns/locale";
import { getCategoryIcon, getAccountIcon } from "@/lib/icons";

interface RecurringDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initialData?: RecurringTransaction | null;
  onClose: () => void;
}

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

const FREQUENCIES = [
  { value: "daily", label: "Quotidien" },
  { value: "weekly", label: "Hebdomadaire" },
  { value: "biweekly", label: "Bi-mensuel" },
  { value: "monthly", label: "Mensuel" },
  { value: "quarterly", label: "Trimestriel" },
  { value: "yearly", label: "Annuel" },
];

const DAYS_OF_WEEK = [
  { value: "0", label: "Dimanche" },
  { value: "1", label: "Lundi" },
  { value: "2", label: "Mardi" },
  { value: "3", label: "Mercredi" },
  { value: "4", label: "Jeudi" },
  { value: "5", label: "Vendredi" },
  { value: "6", label: "Samedi" },
];

export default function RecurringDialog({
  open,
  onOpenChange,
  initialData,
  onClose,
}: RecurringDialogProps) {
  const { accounts, addRecurring, updateRecurring } = useFinanceStore();
  const [type, setType] = useState<"expense" | "income">(
    initialData?.type || "expense"
  );
  const [accountId, setAccountId] = useState(
    initialData?.accountId || accounts[0]?.id || ""
  );
  const [amount, setAmount] = useState(initialData ? initialData.amount / 100 : "");
  const [label, setLabel] = useState(initialData?.label || "");
  const [category, setCategory] = useState(initialData?.category || "");
  const [frequency, setFrequency] = useState<RecurringTransaction["frequency"]>(
    initialData?.frequency || "monthly"
  );
  const [startDate, setStartDate] = useState<Date | undefined>(
    initialData ? new Date(initialData.startDate) : new Date()
  );
  const [endDate, setEndDate] = useState<Date | undefined>(
    initialData?.endDate ? new Date(initialData.endDate) : undefined
  );
  const [hasEndDate, setHasEndDate] = useState(!!initialData?.endDate);
  const [dayOfMonth, setDayOfMonth] = useState(
    initialData?.dayOfMonth?.toString() || "1"
  );
  const [dayOfWeek, setDayOfWeek] = useState(
    initialData?.dayOfWeek?.toString() || "1"
  );

  const categories =
    type === "expense" ? EXPENSE_CATEGORIES : INCOME_CATEGORIES;

  // Reset form when initialData changes (using key prop on Dialog would be ideal,
  // but this keeps compatibility with the existing open/close pattern)
  const dataId = initialData?.id ?? "";
  const [prevDataId, setPrevDataId] = useState(dataId);
  if (dataId !== prevDataId) {
    setPrevDataId(dataId);
    if (initialData) {
      setType(initialData.type);
      setAccountId(initialData.accountId);
      setAmount(initialData.amount / 100);
      setLabel(initialData.label);
      setCategory(initialData.category);
      setFrequency(initialData.frequency);
      setStartDate(new Date(initialData.startDate));
      setEndDate(initialData.endDate ? new Date(initialData.endDate) : undefined);
      setHasEndDate(!!initialData.endDate);
      setDayOfMonth(initialData.dayOfMonth?.toString() || "1");
      setDayOfWeek(initialData.dayOfWeek?.toString() || "1");
    }
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!accountId || !amount || !label || !category || !startDate) {
      alert("Veuillez remplir tous les champs obligatoires");
      return;
    }

    const recurringData = {
      accountId,
      type,
      amount: Math.round(Number(amount) * 100),
      label,
      category,
      frequency: frequency as RecurringTransaction["frequency"],
      startDate: startDate.toISOString().split("T")[0],
      endDate: hasEndDate && endDate ? endDate.toISOString().split("T")[0] : undefined,
      dayOfMonth: frequency === "monthly" || frequency === "quarterly" || frequency === "yearly" ? parseInt(dayOfMonth) : undefined,
      dayOfWeek: frequency === "weekly" ? parseInt(dayOfWeek) : undefined,
      isActive: true,
    };

    if (initialData) {
      updateRecurring(initialData.id, recurringData);
    } else {
      addRecurring(recurringData as Omit<RecurringTransaction, "id" | "createdAt">);
    }

    handleClose();
  };

  const handleClose = () => {
    onOpenChange(false);
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {initialData ? "Modifier récurrent" : "Nouveau récurrent"}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Type Toggle */}
          <div>
            <Label className="text-sm font-semibold mb-2 block">Type</Label>
            <div className="flex gap-2">
              <Card
                className={`flex-1 p-3 cursor-pointer text-center transition ${
                  type === "expense"
                    ? "bg-destructive/10 border-destructive/30"
                    : "bg-card"
                }`}
                onClick={() => setType("expense")}
              >
                <div className="text-sm font-medium">Dépense</div>
              </Card>
              <Card
                className={`flex-1 p-3 cursor-pointer text-center transition ${
                  type === "income"
                    ? "bg-positive/10 border-positive/30"
                    : "bg-card"
                }`}
                onClick={() => setType("income")}
              >
                <div className="text-sm font-medium">Recette</div>
              </Card>
            </div>
          </div>

          {/* Account Select */}
          <div>
            <Label htmlFor="account" className="text-sm font-semibold">
              Compte
            </Label>
            <Select value={accountId} onValueChange={setAccountId}>
              <SelectTrigger id="account">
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

          {/* Amount Input */}
          <div>
            <Label htmlFor="amount" className="text-sm font-semibold">
              Montant (€)
            </Label>
            <Input
              id="amount"
              type="number"
              step="0.01"
              min="0"
              placeholder="0.00"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              required
            />
          </div>

          {/* Label Input */}
          <div>
            <Label htmlFor="label" className="text-sm font-semibold">
              Libellé
            </Label>
            <Input
              id="label"
              type="text"
              placeholder="Ex: Loyer, Salaire..."
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              required
            />
          </div>

          {/* Category Select */}
          <div>
            <Label htmlFor="category" className="text-sm font-semibold">
              Catégorie
            </Label>
            <Select value={category} onValueChange={setCategory}>
              <SelectTrigger id="category">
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

          {/* Frequency Select */}
          <div>
            <Label htmlFor="frequency" className="text-sm font-semibold">
              Fréquence
            </Label>
            <Select value={frequency} onValueChange={(v) => setFrequency(v as RecurringTransaction["frequency"])}>
              <SelectTrigger id="frequency">
                <SelectValue placeholder="Sélectionner une fréquence" />
              </SelectTrigger>
              <SelectContent>
                {FREQUENCIES.map((freq) => (
                  <SelectItem key={freq.value} value={freq.value}>
                    {freq.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Day of Week (for weekly) */}
          {frequency === "weekly" && (
            <div>
              <Label htmlFor="dayOfWeek" className="text-sm font-semibold">
                Jour de la semaine
              </Label>
              <Select value={dayOfWeek} onValueChange={setDayOfWeek}>
                <SelectTrigger id="dayOfWeek">
                  <SelectValue placeholder="Sélectionner un jour" />
                </SelectTrigger>
                <SelectContent>
                  {DAYS_OF_WEEK.map((day) => (
                    <SelectItem key={day.value} value={day.value}>
                      {day.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          {/* Day of Month (for monthly, quarterly, yearly) */}
          {(frequency === "monthly" ||
            frequency === "quarterly" ||
            frequency === "yearly") && (
            <div>
              <Label htmlFor="dayOfMonth" className="text-sm font-semibold">
                Jour du mois (1-31)
              </Label>
              <Input
                id="dayOfMonth"
                type="number"
                min="1"
                max="31"
                value={dayOfMonth}
                onChange={(e) => setDayOfMonth(e.target.value)}
              />
            </div>
          )}

          {/* Start Date */}
          <div>
            <Label className="text-sm font-semibold">Date de début</Label>
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  className="w-full justify-start text-left"
                >
                  {startDate
                    ? format(startDate, "dd MMMM yyyy", { locale: fr })
                    : "Sélectionner une date"}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <Calendar
                  mode="single"
                  selected={startDate}
                  onSelect={setStartDate}
                  disabled={(date) => date > new Date()}
                  locale={fr}
                />
              </PopoverContent>
            </Popover>
          </div>

          {/* End Date */}
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Checkbox
                id="hasEndDate"
                checked={!hasEndDate}
                onCheckedChange={(checked) => setHasEndDate(!(checked as boolean))}
              />
              <Label htmlFor="hasEndDate" className="text-sm font-semibold cursor-pointer">
                Pas de date de fin
              </Label>
            </div>
            {hasEndDate && (
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className="w-full justify-start text-left"
                  >
                    {endDate
                      ? format(endDate, "dd MMMM yyyy", { locale: fr })
                      : "Sélectionner une date"}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={endDate}
                    onSelect={setEndDate}
                    disabled={(date) =>
                      startDate ? date < startDate : false
                    }
                    locale={fr}
                  />
                </PopoverContent>
              </Popover>
            )}
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={handleClose}>
              Annuler
            </Button>
            <Button type="submit">
              {initialData ? "Mettre à jour" : "Créer"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
