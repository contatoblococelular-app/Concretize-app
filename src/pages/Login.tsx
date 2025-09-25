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

  const dummyPassword = "password123"; // A generic password for internal Supabase auth

  const handleSignUp = async () => {
    setLoading(true);
    const dummyEmail = `${username.toLowerCase().replace(/\s/g, '')}@concretize.com`;

    try {
      const { data, error } = await supabase.auth.signUp({
        email: dummyEmail,
        password: dummyPassword,
        options: {
          data: {
            username: username,
          },
        },
      });

      if (error) {
        if (error.message.includes("User already registered")) {
          toast.error("Este nome de usuário já está em uso. Por favor, tente fazer login.");
        } else {
          throw error;
        }
      } else if (data.user) {
        toast.success(`Conta "${username}" criada com sucesso! Por favor, faça login.`);
        // Optionally, you could automatically sign them in here if desired,
        // but for clarity, we'll ask them to click "Entrar".
      }
    } catch (error: any) {
      console.error("Erro ao criar conta:", error.message);
      toast.error(`Erro ao criar conta: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const handleSignIn = async () => {
    setLoading(true);
    const dummyEmail = `${username.toLowerCase().replace(/\s/g, '')}@concretize.com`;

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: dummyEmail,
        password: dummyPassword,
      });

      if (error) {
        if (error.message.includes("Invalid login credentials")) {
          toast.error("Nome de usuário não encontrado ou credenciais inválidas. Por favor, crie uma conta.");
        } else {
          throw error;
        }
      } else if (data.user) {
        toast.success(`Bem-vindo de volta, ${username}!`);
        navigate("/calculator");
      }
    } catch (error: any) {
      console.error("Erro ao fazer login:", error.message);
      toast.error(`Erro ao fazer login: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const validateUsername = () => {
    if (!username.trim()) {
      toast.error("Por favor, insira um nome de usuário.");
      return false;
    }
    return true;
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
          <div className="space-y-6">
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
            <div className="flex flex-col gap-4">
              <Button
                type="button"
                className="w-full py-3 text-lg"
                onClick={() => validateUsername() && handleSignUp()}
                disabled={loading}
              >
                {loading ? "Criando..." : "Criar Conta"}
              </Button>
              <Button
                type="button"
                variant="outline"
                className="w-full py-3 text-lg"
                onClick={() => validateUsername() && handleSignIn()}
                disabled={loading}
              >
                {loading ? "Entrando..." : "Entrar"}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default Login;