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

  const signIn = async (username: string) => {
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
      toast.success(`Bem-vindo de volta, ${username}!`);
    } catch (error: any) {
      console.error("Erro ao fazer login:", error.message);
      toast.error(`Erro ao fazer login: ${error.message}`);
    } finally {
      setLoading(false);
    }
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
    <AuthContext.Provider value={{ user, profile, loading, signIn, signOut }}>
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