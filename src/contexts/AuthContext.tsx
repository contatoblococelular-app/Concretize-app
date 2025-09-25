import React, { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { toast } from "sonner";

interface User {
  id: string;
  username: string;
}

interface Profile {
  id: string;
  username: string;
  created_at: string; // Mocked creation date
}

interface AuthContextType {
  user: User | null;
  profile: Profile | null;
  loading: boolean;
  signIn: (username: string) => Promise<void>;
  signUp: (username: string) => Promise<void>; // Adicionando a função signUp
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    const storedUser = localStorage.getItem("mockUser");
    if (storedUser) {
      const parsedUser: User = JSON.parse(storedUser);
      setUser(parsedUser);
      setProfile({
        id: parsedUser.id,
        username: parsedUser.username,
        created_at: new Date().toISOString(), // Mocked
      });
    }
    setLoading(false);
  }, []);

  const authenticateUser = async (username: string, isSignUp: boolean) => {
    setLoading(true);
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 500));
      const mockUser: User = { id: `user-${username.toLowerCase()}`, username };
      localStorage.setItem("mockUser", JSON.stringify(mockUser));
      setUser(mockUser);
      setProfile({
        id: mockUser.id,
        username: mockUser.username,
        created_at: new Date().toISOString(),
      });
      if (isSignUp) {
        toast.success(`Conta criada com sucesso! Bem-vindo, ${username}!`);
      } else {
        toast.success(`Bem-vindo de volta, ${username}!`);
      }
    } catch (error: any) {
      console.error(`Erro ao ${isSignUp ? 'criar conta' : 'fazer login'}:`, error.message);
      toast.error(`Erro ao ${isSignUp ? 'criar conta' : 'fazer login'}: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const signIn = async (username: string) => {
    await authenticateUser(username, false);
  };

  const signUp = async (username: string) => {
    // For a real app, you'd check if the username already exists in your database
    // For this mock, we'll just proceed as if it's a new user.
    await authenticateUser(username, true);
  };

  const signOut = async () => {
    setLoading(true);
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 300));
      localStorage.removeItem("mockUser");
      setUser(null);
      setProfile(null);
      toast.info("Você foi desconectado.");
    } catch (error: any) {
      console.error("Erro ao fazer logout:", error.message);
      toast.error("Erro ao fazer logout.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthContext.Provider value={{ user, profile, loading, signIn, signUp, signOut }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};