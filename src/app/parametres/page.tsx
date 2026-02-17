"use client";

import { useFinanceStore } from "@/lib/store";
import { useAuth } from "@/lib/supabase/auth";
import { useSupabaseSync } from "@/lib/supabase/use-sync";
import { SyncIndicator } from "@/components/layout/sync-indicator";
import { v4 as uuidv4 } from "uuid";
import { useState } from "react";
import { Download, Upload, Database, Trash2, TestTube, FileSpreadsheet, ChevronRight, LogIn, LogOut, User, Mail, Lock, UserPlus, Loader2, KeyRound, Check } from "lucide-react";

type AuthMode = "login" | "signup" | "magic-link";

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

  const { user, signUp, signIn, signInWithMagicLink, updatePassword, signOut } = useAuth();
  const { isSyncing, syncError } = useSupabaseSync();
  const [authMode, setAuthMode] = useState<AuthMode>("login");
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [loginLoading, setLoginLoading] = useState(false);
  const [loginSent, setLoginSent] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);
  const [confirmMessage, setConfirmMessage] = useState<string | null>(null);
  const [showPasswordChange, setShowPasswordChange] = useState(false);
  const [newPassword, setNewPassword] = useState("");
  const [newPasswordConfirm, setNewPasswordConfirm] = useState("");
  const [passwordLoading, setPasswordLoading] = useState(false);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [passwordSuccess, setPasswordSuccess] = useState(false);

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword.length < 6) { setPasswordError("Minimum 6 caractères"); return; }
    if (newPassword !== newPasswordConfirm) { setPasswordError("Les mots de passe ne correspondent pas"); return; }
    setPasswordLoading(true);
    setPasswordError(null);
    const { error } = await updatePassword(newPassword);
    setPasswordLoading(false);
    if (error) { setPasswordError(error); }
    else { setPasswordSuccess(true); setNewPassword(""); setNewPasswordConfirm(""); setTimeout(() => { setPasswordSuccess(false); setShowPasswordChange(false); }, 2000); }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!loginEmail.trim()) return;
    setLoginLoading(true);
    setLoginError(null);
    setConfirmMessage(null);

    if (authMode === "magic-link") {
      const { error } = await signInWithMagicLink(loginEmail.trim());
      setLoginLoading(false);
      if (error) setLoginError(error);
      else setLoginSent(true);
      return;
    }

    if (authMode === "signup") {
      if (loginPassword.length < 6) {
        setLoginLoading(false);
        setLoginError("Le mot de passe doit contenir au moins 6 caractères");
        return;
      }
      const { error } = await signUp(loginEmail.trim(), loginPassword);
      setLoginLoading(false);
      if (error) setLoginError(error);
      else setConfirmMessage("Compte créé ! Vérifiez votre email pour confirmer.");
      return;
    }

    const { error } = await signIn(loginEmail.trim(), loginPassword);
    setLoginLoading(false);
    if (error) {
      if (error.toLowerCase().includes("email not confirmed")) {
        setConfirmMessage("Votre email n'est pas encore confirmé. Vérifiez votre boîte de réception.");
      } else if (error.toLowerCase().includes("invalid login credentials")) {
        setLoginError("Email ou mot de passe incorrect. Si vous venez de créer votre compte, confirmez d'abord votre email.");
      } else {
        setLoginError(error);
      }
    }
  };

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

      {/* Account / Sync section */}
      <div className="rounded-2xl bg-card overflow-hidden">
        <div className="px-4 py-3 border-b border-white/5">
          <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Compte</p>
        </div>

        {user ? (
          <>
            <div className="flex items-center gap-3 py-3.5 px-4 border-b border-white/5">
              <div className="w-9 h-9 rounded-full bg-indigo-500/20 flex items-center justify-center">
                <User className="w-4 h-4 text-indigo-500" />
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium text-foreground">{user.email}</p>
                <div className="flex items-center gap-2 mt-0.5">
                  <SyncIndicator />
                  {syncError && <span className="text-xs text-red-500">{syncError}</span>}
                </div>
              </div>
            </div>
            {/* Change password */}
            {showPasswordChange ? (
              <form onSubmit={handleChangePassword} className="p-4 border-b border-white/5 space-y-3">
                <div className="rounded-xl bg-background overflow-hidden">
                  <div className="flex items-center gap-2 px-3 py-2 border-b border-white/5">
                    <Lock className="w-4 h-4 text-muted-foreground shrink-0" />
                    <input
                      type="password"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="Nouveau mot de passe"
                      className="flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground/50"
                      required
                      minLength={6}
                    />
                  </div>
                  <div className="flex items-center gap-2 px-3 py-2">
                    <Lock className="w-4 h-4 text-muted-foreground shrink-0" />
                    <input
                      type="password"
                      value={newPasswordConfirm}
                      onChange={(e) => setNewPasswordConfirm(e.target.value)}
                      placeholder="Confirmer le mot de passe"
                      className="flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground/50"
                      required
                      minLength={6}
                    />
                  </div>
                </div>
                {passwordError && <p className="text-xs text-red-500">{passwordError}</p>}
                {passwordSuccess && <p className="text-xs text-green-500 flex items-center gap-1"><Check className="w-3 h-3" /> Mot de passe modifié</p>}
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => { setShowPasswordChange(false); setNewPassword(""); setNewPasswordConfirm(""); setPasswordError(null); }}
                    className="flex-1 rounded-xl bg-background py-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
                  >
                    Annuler
                  </button>
                  <button
                    type="submit"
                    disabled={passwordLoading}
                    className="flex-1 flex items-center justify-center gap-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 py-2 text-sm font-medium text-white transition-colors"
                  >
                    {passwordLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Enregistrer"}
                  </button>
                </div>
              </form>
            ) : (
              <button
                onClick={() => setShowPasswordChange(true)}
                className="flex items-center gap-3 py-3.5 px-4 w-full border-b border-white/5 hover:bg-white/5 transition-colors"
              >
                <div className="w-9 h-9 rounded-full bg-amber-500/20 flex items-center justify-center">
                  <KeyRound className="w-4 h-4 text-amber-500" />
                </div>
                <span className="flex-1 text-sm font-medium text-foreground text-left">Changer le mot de passe</span>
                <ChevronRight className="w-4 h-4 text-zinc-600" />
              </button>
            )}
            <button
              onClick={signOut}
              className="flex items-center gap-3 py-3.5 px-4 w-full hover:bg-white/5 transition-colors"
            >
              <div className="w-9 h-9 rounded-full bg-red-500/20 flex items-center justify-center">
                <LogOut className="w-4 h-4 text-red-500" />
              </div>
              <span className="flex-1 text-sm font-medium text-red-500 text-left">Se déconnecter</span>
              <ChevronRight className="w-4 h-4 text-zinc-600" />
            </button>
          </>
        ) : loginSent ? (
          <div className="py-6 px-4 text-center space-y-2">
            <p className="text-sm font-medium text-green-500">Vérifiez votre email</p>
            <p className="text-xs text-muted-foreground">Un lien de connexion a été envoyé à {loginEmail}</p>
            <button onClick={() => { setLoginSent(false); setAuthMode("login"); }} className="text-xs text-indigo-400">Retour</button>
          </div>
        ) : confirmMessage ? (
          <div className="py-6 px-4 text-center space-y-2">
            <p className="text-sm font-medium text-green-500">Compte créé</p>
            <p className="text-xs text-muted-foreground">{confirmMessage}</p>
            <button onClick={() => { setConfirmMessage(null); setAuthMode("login"); setLoginPassword(""); }} className="text-xs text-indigo-400">Se connecter</button>
          </div>
        ) : (
          <form onSubmit={handleLogin} className="p-4 space-y-3">
            <div className="rounded-xl bg-background overflow-hidden">
              <div className="flex items-center gap-2 px-3 py-2 border-b border-white/5">
                <Mail className="w-4 h-4 text-muted-foreground shrink-0" />
                <input
                  type="email"
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  placeholder="votre@email.com"
                  className="flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground/50"
                  required
                />
              </div>
              {authMode !== "magic-link" && (
                <div className="flex items-center gap-2 px-3 py-2">
                  <Lock className="w-4 h-4 text-muted-foreground shrink-0" />
                  <input
                    type="password"
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    placeholder="Mot de passe"
                    className="flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground/50"
                    required
                    minLength={6}
                  />
                </div>
              )}
            </div>
            {loginError && <p className="text-xs text-red-500">{loginError}</p>}
            <button
              type="submit"
              disabled={loginLoading || !loginEmail.trim()}
              className="w-full flex items-center justify-center gap-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 py-2.5 px-4 text-sm font-medium text-white transition-colors"
            >
              {loginLoading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : authMode === "signup" ? (
                <>
                  <UserPlus className="w-4 h-4" />
                  Créer mon compte
                </>
              ) : authMode === "magic-link" ? (
                <>
                  <Mail className="w-4 h-4" />
                  Envoyer le lien magique
                </>
              ) : (
                <>
                  <LogIn className="w-4 h-4" />
                  Se connecter
                </>
              )}
            </button>
            <div className="flex flex-col items-center gap-1.5">
              {authMode === "login" && (
                <>
                  <button type="button" onClick={() => { setAuthMode("signup"); setLoginError(null); }} className="text-xs text-indigo-400">Créer un compte</button>
                  <button type="button" onClick={() => { setAuthMode("magic-link"); setLoginError(null); setLoginPassword(""); }} className="text-xs text-muted-foreground">Lien magique</button>
                </>
              )}
              {authMode === "signup" && (
                <button type="button" onClick={() => { setAuthMode("login"); setLoginError(null); }} className="text-xs text-indigo-400">Déjà un compte ? Se connecter</button>
              )}
              {authMode === "magic-link" && (
                <button type="button" onClick={() => { setAuthMode("login"); setLoginError(null); }} className="text-xs text-indigo-400">Connexion avec mot de passe</button>
              )}
            </div>
          </form>
        )}
      </div>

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
