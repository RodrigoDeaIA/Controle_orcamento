import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/lib/auth-context";
import { supabaseConfigured } from "@/lib/supabase";
import { fetchSetupStatus, isSlotAvailable } from "@/lib/setup";
import { USER_NAMES } from "@/lib/constants";
import type { Usuario } from "@/lib/types";
import { ArrowLeft, Check, Heart, Mail, UserPlus } from "lucide-react";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/login")({
  component: LoginPage,
});

type View = "login" | "pick" | "signup" | "confirm-email";

function LoginPage() {
  const [view, setView] = useState<View>("login");
  const [selectedUser, setSelectedUser] = useState<Usuario | null>(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [pendingEmail, setPendingEmail] = useState("");

  const { signIn, signUp } = useAuth();
  const navigate = useNavigate();

  const { data: setup, isLoading: setupLoading } = useQuery({
    queryKey: ["setup-status"],
    queryFn: fetchSetupStatus,
    enabled: supabaseConfigured,
    staleTime: 10_000,
  });

  const needsSetup = setup && !setup.completo;

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    const { error: err } = await signIn(email, password);
    setLoading(false);
    if (err) {
      setError(err);
      return;
    }
    navigate({ to: "/dashboard" });
  };

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedUser) return;

    if (password.length < 6) {
      setError("A senha precisa ter pelo menos 6 caracteres");
      return;
    }
    if (password !== confirmPassword) {
      setError("As senhas não coincidem");
      return;
    }

    setError("");
    setLoading(true);
    const { error: err, needsEmailConfirmation } = await signUp(email, password, selectedUser);
    setLoading(false);

    if (err) {
      setError(err);
      return;
    }

    if (needsEmailConfirmation) {
      setPendingEmail(email);
      setView("confirm-email");
      return;
    }

    navigate({ to: "/dashboard" });
  };

  const pickUser = (usuario: Usuario) => {
    if (setup && !isSlotAvailable(setup, usuario)) return;
    setSelectedUser(usuario);
    setEmail("");
    setPassword("");
    setConfirmPassword("");
    setError("");
    setView("signup");
  };

  const backToLogin = () => {
    setView("login");
    setSelectedUser(null);
    setError("");
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-primary/5 via-background to-primary/10 px-4 py-8">
      <Card className="w-full max-w-md shadow-xl">
        <CardHeader className="text-center">
          <div className="mx-auto mb-2 flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
            <Heart className="h-6 w-6 text-primary" />
          </div>
          <CardTitle className="text-2xl">Orçamento do Casal</CardTitle>
          <p className="text-sm text-muted-foreground">
            {view === "signup" && selectedUser
              ? `Criar conta — ${USER_NAMES[selectedUser]}`
              : view === "confirm-email"
                ? "Confirme seu e-mail"
                : "Rodrigo & Victoria"}
          </p>
        </CardHeader>

        <CardContent>
          {!supabaseConfigured && (
            <p className="mb-4 rounded-md bg-destructive/10 p-3 text-sm text-destructive">
              Configure VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY no arquivo .env
            </p>
          )}

          {view === "login" && (
            <>
              <form onSubmit={handleLogin} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="email">E-mail</Label>
                  <Input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="seu@email.com"
                    required
                    autoFocus
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="pwd">Senha</Label>
                  <Input
                    id="pwd"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    required
                  />
                </div>
                {error && <p className="text-sm text-destructive">{error}</p>}
                <Button type="submit" className="w-full" disabled={loading || !supabaseConfigured}>
                  {loading ? "Entrando..." : "Entrar"}
                </Button>
              </form>

              {needsSetup && !setupLoading && (
                <div className="mt-6 border-t pt-6">
                  <p className="mb-3 text-center text-sm text-muted-foreground">
                    Primeira vez? Crie sua conta:
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    {(["rodrigo", "victoria"] as Usuario[]).map((u) => {
                      const taken = setup?.[u];
                      return (
                        <button
                          key={u}
                          type="button"
                          disabled={taken}
                          onClick={() => pickUser(u)}
                          className={cn(
                            "rounded-lg border-2 p-3 text-sm font-medium transition",
                            taken
                              ? "cursor-not-allowed border-border bg-muted/50 opacity-60"
                              : "border-border hover:border-primary/50 hover:bg-primary/5",
                          )}
                        >
                          {taken ? (
                            <Check className="mx-auto mb-1 h-4 w-4 text-emerald-600" />
                          ) : (
                            <UserPlus className="mx-auto mb-1 h-4 w-4" />
                          )}
                          {USER_NAMES[u]}
                          {taken && (
                            <span className="mt-1 block text-xs text-muted-foreground">Já criada</span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                  {!setup?.rodrigo || !setup?.victoria ? (
                    <Button
                      variant="outline"
                      className="mt-3 w-full"
                      onClick={() => setView("pick")}
                    >
                      Criar minha conta
                    </Button>
                  ) : null}
                </div>
              )}
            </>
          )}

          {view === "pick" && setup && (
            <div className="space-y-4">
              <p className="text-center text-sm text-muted-foreground">
                Quem está criando a conta agora?
              </p>
              <div className="grid grid-cols-2 gap-3">
                {(["rodrigo", "victoria"] as Usuario[]).map((u) => {
                  const taken = !isSlotAvailable(setup, u);
                  return (
                    <button
                      key={u}
                      type="button"
                      disabled={taken}
                      onClick={() => pickUser(u)}
                      className={cn(
                        "rounded-xl border-2 p-4 text-center transition",
                        taken
                          ? "cursor-not-allowed border-border bg-muted/40 opacity-50"
                          : "border-primary/30 bg-primary/5 hover:border-primary hover:bg-primary/10",
                      )}
                    >
                      {taken ? (
                        <Check className="mx-auto mb-2 h-6 w-6 text-emerald-600" />
                      ) : (
                        <UserPlus className="mx-auto mb-2 h-6 w-6 text-primary" />
                      )}
                      <span className="font-semibold">{USER_NAMES[u]}</span>
                      <span className="mt-1 block text-xs text-muted-foreground">
                        {taken ? "Conta já existe" : "Criar conta"}
                      </span>
                    </button>
                  );
                })}
              </div>
              <Button variant="ghost" className="w-full" onClick={backToLogin}>
                <ArrowLeft className="mr-2 h-4 w-4" />
                Voltar ao login
              </Button>
            </div>
          )}

          {view === "signup" && selectedUser && (
            <form onSubmit={handleSignup} className="space-y-4">
              <div className="rounded-lg bg-primary/10 px-3 py-2 text-center text-sm font-medium text-primary">
                Conta de {USER_NAMES[selectedUser]}
              </div>
              <div className="space-y-2">
                <Label htmlFor="signup-email">E-mail</Label>
                <Input
                  id="signup-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="seu@email.com"
                  required
                  autoFocus
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="signup-pwd">Senha</Label>
                <Input
                  id="signup-pwd"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Mínimo 6 caracteres"
                  required
                  minLength={6}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="signup-confirm">Confirmar senha</Label>
                <Input
                  id="signup-confirm"
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Repita a senha"
                  required
                  minLength={6}
                />
              </div>
              {error && <p className="text-sm text-destructive">{error}</p>}
              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? "Criando..." : "Criar conta"}
              </Button>
              <Button type="button" variant="ghost" className="w-full" onClick={() => setView("pick")}>
                <ArrowLeft className="mr-2 h-4 w-4" />
                Escolher outra pessoa
              </Button>
            </form>
          )}

          {view === "confirm-email" && (
            <div className="space-y-4 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-primary/10">
                <Mail className="h-7 w-7 text-primary" />
              </div>
              <p className="text-sm text-muted-foreground">
                Enviamos um link de confirmação para:
              </p>
              <p className="font-medium">{pendingEmail}</p>
              <p className="text-sm text-muted-foreground">
                Abra o e-mail, clique no link e depois volte aqui para entrar.
              </p>
              <Button className="w-full" onClick={backToLogin}>
                Ir para o login
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
