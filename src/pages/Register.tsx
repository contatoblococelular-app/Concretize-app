import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";

const Register: React.FC = () => {
  const [email, setEmail] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const [username, setUsername] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);
  const navigate = useNavigate();
  const { signUp } = useAuth();

  const handleSubmit = async () => {
    if (!email.trim() || !password.trim() || !username.trim()) {
      toast.error("Por favor, preencha todos os campos.");
      return;
    }

    setLoading(true);
    try {
      await signUp(email, password, username);
      // After successful signup, navigate to login or home, depending on desired flow
      // For now, let's navigate to login to allow user to sign in after email verification
      navigate("/login"); 
    } catch (error) {
      // Error handling is already done in AuthContext
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <CardTitle className="text-3xl font-bold text-primary">
            Crie Sua Conta
          </CardTitle>
          <CardDescription className="text-muted-foreground">
            Preencha seus dados para começar.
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
            <div>
              <Label htmlFor="email" className="text-lg">E-mail</Label>
              <Input
                id="email"
                type="email"
                placeholder="seu@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-2 p-3 text-base"
                required
              />
            </div>
            <div>
              <Label htmlFor="password" className="text-lg">Senha</Label>
              <Input
                id="password"
                type="password"
                placeholder="Sua senha"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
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
                {loading ? "Criando Conta..." : "Criar Conta"}
              </Button>
              <Button
                type="button"
                variant="outline"
                className="w-full py-3 text-lg"
                onClick={() => navigate("/login")}
                disabled={loading}
              >
                Já tenho uma conta
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default Register;