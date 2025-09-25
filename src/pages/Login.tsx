import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "sonner";

const Login: React.FC = () => {
  const [username, setUsername] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);
  const navigate = useNavigate();

  const handleAuth = async (isSignUp: boolean) => {
    setLoading(true);
    const dummyEmail = `${username.toLowerCase().replace(/\s/g, '')}@concretize.com`;
    const dummyPassword = "password123"; // A generic password for internal Supabase auth

    try {
      let authResponse;
      if (isSignUp) {
        authResponse = await supabase.auth.signUp({
          email: dummyEmail,
          password: dummyPassword,
          options: {
            data: {
              username: username,
            },
          },
        });
      } else {
        authResponse = await supabase.auth.signInWithPassword({
          email: dummyEmail,
          password: dummyPassword,
        });
      }

      if (authResponse.error) {
        if (isSignUp && authResponse.error.message.includes("User already registered")) {
          // If sign-up fails because user exists, try to sign in
          toast.info("Usuário já existe, tentando fazer login...");
          await handleAuth(false); // Try to sign in
        } else {
          throw authResponse.error;
        }
      } else if (authResponse.data.user) {
        toast.success(`Bem-vindo, ${username}!`);
        navigate("/calculator");
      }
    } catch (error: any) {
      console.error("Erro de autenticação:", error.message);
      toast.error(`Erro: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim()) {
      toast.error("Por favor, insira um nome de usuário.");
      return;
    }
    await handleAuth(true); // Always try to sign up first
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <CardTitle className="text-3xl font-bold text-primary">Bem-vindo à Concretize</CardTitle>
          <CardDescription className="text-muted-foreground">
            Crie ou acesse sua conta para salvar seus traços.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <Label htmlFor="username" className="text-lg">Nome de Usuário</Label>
              <Input
                id="username"
                type="text"
                placeholder="Seu nome de usuário"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="mt-2 p-3 text-base"
                required
              />
            </div>
            <Button type="submit" className="w-full py-3 text-lg" disabled={loading}>
              {loading ? "Carregando..." : "Entrar / Criar Conta"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};

export default Login;