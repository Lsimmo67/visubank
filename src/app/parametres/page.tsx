"use client";

import { useFinanceStore } from "@/lib/store";
import { v4 as uuidv4 } from "uuid";
import { Download, Upload, Database, Trash2, TestTube, FileSpreadsheet, ChevronRight } from "lucide-react";

export default function ParametresPage() {
  const {
    accounts,
    transactions,
    recurringTransactions,
    addAccount,
    addTransaction,
    addRecurring,
    resetAll,
  } = useFinanceStore();

  const handleExportJSON = () => {
    const data = { accounts, transactions, recurringTransactions, exportDate: new Date().toISOString() };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `stras-finance-${new Date().toISOString().split("T")[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleExportCSV = () => {
    const lines = ["Date;Description;Montant;Catégorie;Type;Compte"];
    transactions.forEach((tx) => {
      const acc = accounts.find((a) => a.id === tx.accountId);
      const amount = (tx.amount / 100).toFixed(2).replace(".", ",");
      lines.push(`${new Date(tx.date).toLocaleDateString("fr-FR")};${tx.description};${amount};${tx.category};${tx.type};${acc?.name || ""}`);
    });
    const blob = new Blob([lines.join("\n")], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `stras-finance-${new Date().toISOString().split("T")[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportJSON = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const data = JSON.parse(event.target?.result as string);
        if (!window.confirm(`Importer ${data.accounts?.length || 0} comptes, ${data.transactions?.length || 0} transactions et ${data.recurringTransactions?.length || 0} récurrents ?`)) return;
        useFinanceStore.setState({
          accounts: data.accounts || [],
          transactions: data.transactions || [],
          recurringTransactions: data.recurringTransactions || [],
        });
        alert("Données importées avec succès");
      } catch {
        alert("Erreur lors de l'import");
      }
    };
    reader.readAsText(file);
    e.target.value = "";
  };

  const handleReset = () => {
    if (!window.confirm("Supprimer toutes les données ? Cette action est irréversible.")) return;
    resetAll();
  };

  const handleGenerateTestData = () => {
    if (accounts.length > 0 && !window.confirm("Des données existent déjà. Ajouter les données de test ?")) return;

    const courantId = uuidv4();
    const livretId = uuidv4();
    const proId = uuidv4();

    addAccount({ id: courantId, name: "Compte Courant", type: "checking", balance: 250000, color: "#6366F1", emoji: "landmark", createdAt: new Date() });
    addAccount({ id: livretId, name: "Livret A", type: "savings", balance: 1500000, color: "#10B981", emoji: "piggy-bank", createdAt: new Date() });
    addAccount({ id: proId, name: "Compte Pro", type: "business", balance: 500000, color: "#8B5CF6", emoji: "briefcase", createdAt: new Date() });

    const expenseItems = [
      { desc: "Carrefour", cat: "Alimentation", min: 2500, max: 15000 },
      { desc: "Boulangerie", cat: "Alimentation", min: 300, max: 1500 },
      { desc: "Essence Total", cat: "Transport", min: 4000, max: 9000 },
      { desc: "SNCF", cat: "Transport", min: 1500, max: 8000 },
      { desc: "Uber", cat: "Transport", min: 800, max: 3500 },
      { desc: "Restaurant Le Petit Zinc", cat: "Loisirs", min: 2000, max: 6000 },
      { desc: "Cinéma UGC", cat: "Loisirs", min: 1000, max: 2500 },
      { desc: "Pharmacie", cat: "Santé", min: 500, max: 4000 },
      { desc: "Zara", cat: "Shopping", min: 3000, max: 12000 },
      { desc: "Amazon", cat: "Abonnements", min: 1000, max: 8000 },
      { desc: "Ikea", cat: "Logement", min: 2000, max: 15000 },
      { desc: "Bricorama", cat: "Logement", min: 1500, max: 5000 },
    ];

    const incomeItems = [
      { desc: "Virement client A", cat: "Freelance", min: 50000, max: 200000, accountId: proId },
      { desc: "Remboursement Sécu", cat: "Remboursements", min: 1500, max: 5000, accountId: courantId },
      { desc: "Vente Leboncoin", cat: "Plus-values", min: 2000, max: 10000, accountId: courantId },
    ];

    const now = new Date();
    for (let i = 0; i < 40; i++) {
      const daysAgo = Math.floor(Math.random() * 90);
      const date = new Date(now);
      date.setDate(date.getDate() - daysAgo);
      const item = expenseItems[Math.floor(Math.random() * expenseItems.length)];
      const amount = item.min + Math.floor(Math.random() * (item.max - item.min));
      addTransaction({
        id: uuidv4(),
        accountId: courantId,
        description: item.desc,
        amount: -amount,
        category: item.cat,
        type: "expense",
        date,
        createdAt: date,
      });
    }

    for (let i = 0; i < 10; i++) {
      const daysAgo = Math.floor(Math.random() * 90);
      const date = new Date(now);
      date.setDate(date.getDate() - daysAgo);
      const item = incomeItems[Math.floor(Math.random() * incomeItems.length)];
      const amount = item.min + Math.floor(Math.random() * (item.max - item.min));
      addTransaction({
        id: uuidv4(),
        accountId: item.accountId,
        description: item.desc,
        amount: amount,
        category: item.cat,
        type: "income",
        date,
        createdAt: date,
      });
    }

    const startDate = new Date().toISOString().split("T")[0];
    const recurringData: Array<{ label: string; amount: number; category: string; type: "expense" | "income"; dayOfMonth: number }> = [
      { label: "Loyer", amount: 120000, category: "Logement", type: "expense", dayOfMonth: 1 },
      { label: "Salaire", amount: 320000, category: "Salaire", type: "income", dayOfMonth: 28 },
      { label: "EDF", amount: 8500, category: "Énergie", type: "expense", dayOfMonth: 5 },
      { label: "Free Mobile + Box", amount: 3500, category: "Télécom", type: "expense", dayOfMonth: 10 },
      { label: "Spotify", amount: 1000, category: "Abonnements", type: "expense", dayOfMonth: 15 },
      { label: "Assurance Auto", amount: 4500, category: "Transport", type: "expense", dayOfMonth: 20 },
      { label: "Freelance mensuel", amount: 150000, category: "Freelance", type: "income", dayOfMonth: 25 },
      { label: "Épargne automatique", amount: 20000, category: "Banque", type: "expense", dayOfMonth: 30 },
    ];

    recurringData.forEach((r) => {
      addRecurring({
        accountId: courantId,
        type: r.type,
        amount: r.amount,
        label: r.label,
        category: r.category,
        frequency: "monthly",
        startDate,
        isActive: true,
        dayOfMonth: r.dayOfMonth,
      });
    });

    alert("Données de test générées !");
  };

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Paramètres</h1>

      {/* Export section */}
      <div className="rounded-2xl bg-card overflow-hidden">
        <div className="px-4 py-3 border-b border-white/5">
          <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Export</p>
        </div>
        <button
          onClick={handleExportJSON}
          className="flex items-center gap-3 py-3.5 px-4 w-full border-b border-white/5 hover:bg-white/5 transition-colors"
        >
          <div className="w-9 h-9 rounded-full bg-indigo-500/20 flex items-center justify-center">
            <Download className="w-4 h-4 text-indigo-500" />
          </div>
          <span className="flex-1 text-sm font-medium text-foreground text-left">Exporter en JSON</span>
          <ChevronRight className="w-4 h-4 text-zinc-600" />
        </button>
        <button
          onClick={handleExportCSV}
          className="flex items-center gap-3 py-3.5 px-4 w-full hover:bg-white/5 transition-colors"
        >
          <div className="w-9 h-9 rounded-full bg-green-500/20 flex items-center justify-center">
            <FileSpreadsheet className="w-4 h-4 text-green-500" />
          </div>
          <span className="flex-1 text-sm font-medium text-foreground text-left">Exporter en CSV</span>
          <ChevronRight className="w-4 h-4 text-zinc-600" />
        </button>
      </div>

      {/* Import section */}
      <div className="rounded-2xl bg-card overflow-hidden">
        <div className="px-4 py-3 border-b border-white/5">
          <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Import</p>
        </div>
        <label className="flex items-center gap-3 py-3.5 px-4 w-full hover:bg-white/5 transition-colors cursor-pointer">
          <div className="w-9 h-9 rounded-full bg-cyan-500/20 flex items-center justify-center">
            <Upload className="w-4 h-4 text-cyan-500" />
          </div>
          <span className="flex-1 text-sm font-medium text-foreground text-left">Importer un fichier JSON</span>
          <ChevronRight className="w-4 h-4 text-zinc-600" />
          <input
            type="file"
            accept=".json"
            onChange={handleImportJSON}
            className="hidden"
          />
        </label>
      </div>

      {/* Data section */}
      <div className="rounded-2xl bg-card overflow-hidden">
        <div className="px-4 py-3 border-b border-white/5">
          <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Données</p>
        </div>
        <div className="flex items-center gap-3 py-3.5 px-4 border-b border-white/5">
          <div className="w-9 h-9 rounded-full bg-zinc-500/20 flex items-center justify-center">
            <Database className="w-4 h-4 text-zinc-400" />
          </div>
          <div className="flex-1">
            <p className="text-sm font-medium text-foreground">Statistiques</p>
            <p className="text-xs text-muted-foreground">
              {accounts.length} comptes · {transactions.length} transactions · {recurringTransactions.length} récurrents
            </p>
          </div>
        </div>
        <button
          onClick={handleGenerateTestData}
          className="flex items-center gap-3 py-3.5 px-4 w-full border-b border-white/5 hover:bg-white/5 transition-colors"
        >
          <div className="w-9 h-9 rounded-full bg-green-500/20 flex items-center justify-center">
            <TestTube className="w-4 h-4 text-green-500" />
          </div>
          <span className="flex-1 text-sm font-medium text-foreground text-left">Générer des données de test</span>
          <ChevronRight className="w-4 h-4 text-zinc-600" />
        </button>
        <button
          onClick={handleReset}
          className="flex items-center gap-3 py-3.5 px-4 w-full hover:bg-white/5 transition-colors"
        >
          <div className="w-9 h-9 rounded-full bg-red-500/20 flex items-center justify-center">
            <Trash2 className="w-4 h-4 text-red-500" />
          </div>
          <span className="flex-1 text-sm font-medium text-red-500 text-left">Réinitialiser les données</span>
          <ChevronRight className="w-4 h-4 text-zinc-600" />
        </button>
      </div>
    </div>
  );
}
