import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";

const Login: React.FC = () => {
  const [username, setUsername] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);
  const [isSignUp, setIsSignUp] = useState<boolean>(false); // Novo estado para alternar entre login e cadastro
  const navigate = useNavigate();
  const { signIn, signUp } = useAuth(); // Obtendo a função signUp do contexto

  const handleSubmit = async () => {
    if (!username.trim()) {
      toast.error("Por favor, insira um nome de usuário.");
      return;
    }
    setLoading(true);
    try {
      if (isSignUp) {
        await signUp(username);
      } else {
        await signIn(username);
      }
      navigate("/calculator");
    } catch (error) {
      // Erro já é tratado no AuthContext com toast
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <CardTitle className="text-3xl font-bold text-primary">
            {isSignUp ? "Crie Sua Conta" : "Bem-vindo à Concretize"}
          </CardTitle>
          <CardDescription className="text-muted-foreground">
            {isSignUp ? "Preencha seus dados para começar." : "Acesse sua conta para salvar seus traços."}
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
                onClick={handleSubmit}
                disabled={loading}
              >
                {loading ? (isSignUp ? "Criando Conta..." : "Entrando...") : (isSignUp ? "Criar Conta" : "Entrar")}
              </Button>
              <Button
                type="button"
                variant="outline"
                className="w-full py-3 text-lg"
                onClick={() => setIsSignUp(prev => !prev)}
                disabled={loading}
              >
                {isSignUp ? "Já tenho uma conta" : "Criar nova conta"}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default Login;