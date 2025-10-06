import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";

const Login: React.FC = () => {
  const [email, setEmail] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const [username, setUsername] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);
  const [isSignUp, setIsSignUp] = useState<boolean>(false);
  const [rememberMe, setRememberMe] = useState<boolean>(false);
  const navigate = useNavigate();
  const { signIn, signUp, user } = useAuth();

  // Remove the direct redirection to /calculator on user change
  // The ProtectedRoute will handle redirection for protected routes if not logged in.
  // After successful login, the user will stay on the login page until they navigate.

  useEffect(() => {
    const savedEmail = localStorage.getItem("rememberedEmail");
    if (savedEmail) {
      setEmail(savedEmail);
      setRememberMe(true);
    }
  }, []);

  useEffect(() => {
    if (rememberMe && email) {
      localStorage.setItem("rememberedEmail", email);
    } else if (!rememberMe) {
      localStorage.removeItem("rememberedEmail");
    }
  }, [rememberMe, email]);


  const handleSubmit = async () => {
    if (!email.trim() || !password.trim()) {
      toast.error("Por favor, preencha todos os campos.");
      return;
    }
    if (isSignUp && !username.trim()) {
      toast.error("Por favor, insira um nome de usuário para o cadastro.");
      return;
    }

    setLoading(true);
    try {
      if (isSignUp) {
        await signUp(email, password, username);
      } else {
        await signIn(email, password);
      }
      // Redirect to home page after successful login/signup
      navigate("/"); 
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
            {isSignUp ? "Crie Sua Conta" : "Bem-vindo à Concretize"}
          </CardTitle>
          <CardDescription className="text-muted-foreground">
            {isSignUp ? "Preencha seus dados para começar." : "Acesse sua conta para salvar seus traços."}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-6">
            {isSignUp && (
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
            )}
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
            {!isSignUp && (
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="rememberMe"
                  checked={rememberMe}
                  onCheckedChange={(checked) => setRememberMe(checked as boolean)}
                />
                <Label htmlFor="rememberMe" className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
                  Lembrar meu e-mail
                </Label>
              </div>
            )}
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