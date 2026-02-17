"use client";

import { useState } from "react";
import { useAuth } from "@/lib/supabase/auth";
import { Mail, Lock, ArrowRight, CheckCircle, Loader2, UserPlus, LogIn } from "lucide-react";

type Mode = "login" | "signup" | "magic-link" | "check-email";

export function LoginScreen({ onSkip }: { onSkip: () => void }) {
  const { signUp, signIn, signInWithMagicLink } = useAuth();
  const [mode, setMode] = useState<Mode>("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmMessage, setConfirmMessage] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;

    setLoading(true);
    setError(null);
    setConfirmMessage(null);

    if (mode === "magic-link") {
      const { error: err } = await signInWithMagicLink(email.trim());
      setLoading(false);
      if (err) setError(err);
      else setMode("check-email");
      return;
    }

    if (mode === "signup") {
      if (password.length < 6) {
        setLoading(false);
        setError("Le mot de passe doit contenir au moins 6 caractères");
        return;
      }
      const { error: err } = await signUp(email.trim(), password);
      setLoading(false);
      if (err) {
        setError(err);
      } else {
        setConfirmMessage("Compte créé ! Vérifiez votre email pour confirmer votre inscription.");
      }
      return;
    }

    // login
    const { error: err } = await signIn(email.trim(), password);
    setLoading(false);
    if (err) {
      if (err.toLowerCase().includes("email not confirmed")) {
        setConfirmMessage("Votre email n'est pas encore confirmé. Vérifiez votre boîte de réception (et les spams).");
      } else if (err.toLowerCase().includes("invalid login credentials")) {
        setError("Email ou mot de passe incorrect. Si vous venez de créer votre compte, confirmez d'abord votre email.");
      } else {
        setError(err);
      }
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-4">
      <div className="w-full max-w-sm space-y-8">
        <div className="text-center space-y-2">
          <h1 className="text-3xl font-bold">STRAS Finance</h1>
          <p className="text-muted-foreground text-sm">
            {mode === "signup"
              ? "Créez votre compte pour synchroniser entre appareils"
              : "Connectez-vous pour synchroniser vos données"}
          </p>
        </div>

        {mode === "check-email" ? (
          <div className="rounded-2xl bg-card p-6 text-center space-y-3">
            <CheckCircle className="w-12 h-12 text-green-500 mx-auto" />
            <p className="font-medium">Vérifiez votre email</p>
            <p className="text-sm text-muted-foreground">
              Un lien de connexion a été envoyé à <strong>{email}</strong>
            </p>
            <button
              onClick={() => setMode("login")}
              className="text-sm text-indigo-400 hover:text-indigo-300 transition-colors"
            >
              Retour à la connexion
            </button>
          </div>
        ) : confirmMessage ? (
          <div className="rounded-2xl bg-card p-6 text-center space-y-3">
            <CheckCircle className="w-12 h-12 text-green-500 mx-auto" />
            <p className="font-medium">Compte créé</p>
            <p className="text-sm text-muted-foreground">{confirmMessage}</p>
            <button
              onClick={() => { setConfirmMessage(null); setMode("login"); setPassword(""); }}
              className="text-sm text-indigo-400 hover:text-indigo-300 transition-colors"
            >
              Se connecter
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="rounded-2xl bg-card overflow-hidden">
              <div className="flex items-center gap-3 px-4 py-3 border-b border-white/5">
                <Mail className="w-5 h-5 text-muted-foreground shrink-0" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="votre@email.com"
                  className="flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground/50"
                  required
                  autoFocus
                />
              </div>
              {mode !== "magic-link" && (
                <div className="flex items-center gap-3 px-4 py-3">
                  <Lock className="w-5 h-5 text-muted-foreground shrink-0" />
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Mot de passe"
                    className="flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground/50"
                    required
                    minLength={6}
                  />
                </div>
              )}
            </div>

            {error && (
              <p className="text-sm text-red-500 text-center">{error}</p>
            )}

            <button
              type="submit"
              disabled={loading || !email.trim()}
              className="w-full flex items-center justify-center gap-2 rounded-2xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 py-3 px-4 text-sm font-medium text-white transition-colors"
            >
              {loading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : mode === "signup" ? (
                <>
                  <UserPlus className="w-4 h-4" />
                  Créer mon compte
                </>
              ) : mode === "magic-link" ? (
                <>
                  Envoyer le lien magique
                  <ArrowRight className="w-4 h-4" />
                </>
              ) : (
                <>
                  <LogIn className="w-4 h-4" />
                  Se connecter
                </>
              )}
            </button>

            {/* Toggle between modes */}
            <div className="flex flex-col items-center gap-2">
              {mode === "login" && (
                <>
                  <button
                    type="button"
                    onClick={() => { setMode("signup"); setError(null); }}
                    className="text-sm text-indigo-400 hover:text-indigo-300 transition-colors"
                  >
                    Pas encore de compte ? Créer un compte
                  </button>
                  <button
                    type="button"
                    onClick={() => { setMode("magic-link"); setError(null); setPassword(""); }}
                    className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                  >
                    Connexion par lien magique
                  </button>
                </>
              )}
              {mode === "signup" && (
                <button
                  type="button"
                  onClick={() => { setMode("login"); setError(null); }}
                  className="text-sm text-indigo-400 hover:text-indigo-300 transition-colors"
                >
                  Déjà un compte ? Se connecter
                </button>
              )}
              {mode === "magic-link" && (
                <button
                  type="button"
                  onClick={() => { setMode("login"); setError(null); }}
                  className="text-sm text-indigo-400 hover:text-indigo-300 transition-colors"
                >
                  Connexion avec mot de passe
                </button>
              )}
            </div>
          </form>
        )}

        <button
          onClick={onSkip}
          className="w-full text-center text-sm text-muted-foreground hover:text-foreground transition-colors"
        >
          Continuer sans compte
        </button>
      </div>
    </div>
  );
}
