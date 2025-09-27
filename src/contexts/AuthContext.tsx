import React, { createContext, useContext, useState, useEffect, ReactNode, useCallback } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { User as SupabaseUser, Session } from "@supabase/supabase-js";

interface User {
  id: string;
  email: string;
  username?: string; // Optional, fetched from profile
}

interface Profile {
  id: string;
  username: string;
  email: string;
  avatar_url?: string;
  created_at: string;
  updated_at: string;
}

interface AuthContextType {
  user: User | null;
  profile: Profile | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string, username: string) => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState<boolean>(true); // Start as true

  const fetchProfile = useCallback(async (userId: string) => {
    console.log("[AuthContext] fetchProfile: Attempting to fetch profile for userId:", userId);
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single();

      if (error && error.code !== 'PGRST116') { // PGRST116 means no rows found, which is fine for new users
        console.error("[AuthContext] fetchProfile: Error fetching profile:", error.message);
        throw error;
      }

      if (data) {
        console.log("[AuthContext] fetchProfile: Profile fetched successfully:", data);
        setProfile(data);
        setUser(prevUser => prevUser ? { ...prevUser, username: data.username } : null);
        return data;
      } else {
        console.warn("[AuthContext] fetchProfile: No profile found for user:", userId);
        setProfile(null);
        return null;
      }
    } catch (error: any) {
      console.error("[AuthContext] fetchProfile: Error in fetchProfile (caught internally):", error.message);
      toast.error("Erro ao carregar perfil do usuário.");
      setProfile(null);
      return null;
    }
  }, []);

  useEffect(() => {
    const { data: authListener } = supabase.auth.onAuthStateChange(async (event, session) => {
      console.log(`[AuthContext] onAuthStateChange: Event=${event}, Session=${session ? 'present' : 'null'}`);
      setLoading(true); // Always set loading to true at the start of any auth state change event

      try {
        if (session?.user) {
          const currentUser: User = {
            id: session.user.id,
            email: session.user.email!,
          };
          setUser(currentUser);
          const fetchedProfile = await fetchProfile(session.user.id);

          // Only show welcome toast on actual sign-in, not initial load
          if (event === 'SIGNED_IN') {
            toast.success(`Bem-vindo(a), ${fetchedProfile?.username || session.user.email}!`);
          }
        } else {
          setUser(null);
          setProfile(null);
          if (event === 'SIGNED_OUT') {
            toast.info("Você foi desconectado(a).");
          }
        }
      } catch (error) {
        console.error("[AuthContext] onAuthStateChange: Error during processing:", error);
        toast.error("Erro ao processar mudança de estado de autenticação.");
      } finally {
        console.log("[AuthContext] onAuthStateChange: Setting loading to false.");
        setLoading(false); // Ensure loading is always set to false
      }
    });

    // Cleanup function for the listener
    return () => {
      authListener.unsubscribe();
    };
  }, [fetchProfile]); // fetchProfile is a dependency

  const signIn = async (email: string, password: string) => {
    console.log("[AuthContext] signIn: Attempting sign in...");
    try {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) {
        console.error("[AuthContext] signIn: Sign In Error:", error.message);
        toast.error(`Erro ao fazer login: ${error.message}`);
        throw error;
      }
      // The onAuthStateChange listener will handle state updates and toasts
      console.log("[AuthContext] signIn: Sign in request sent. onAuthStateChange listener will update state.");
    } catch (error) {
      // Error already handled by toast above
    }
  };

  const signUp = async (email: string, password: string, username: string) => {
    console.log("[AuthContext] signUp: Attempting sign up...");
    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            username: username,
          },
        },
      });

      if (error) {
        console.error("[AuthContext] signUp: Sign Up Error:", error.message);
        toast.error(`Erro ao criar conta: ${error.message}`);
        throw error;
      }

      if (data.user) {
        console.log("[AuthContext] signUp: Sign up successful, user created:", data.user.id);
        toast.success("Conta criada com sucesso! Por favor, verifique seu e-mail para confirmar.");
      } else {
        console.log("[AuthContext] signUp: Sign up initiated, but no user data returned (e.g., email verification required).");
        toast.info("Verifique seu e-mail para confirmar a criação da conta.");
      }
      // The onAuthStateChange listener will handle state updates if user is immediately signed in
    } catch (error) {
      // Error already handled by toast above
    }
  };

  const signOut = async () => {
    console.log("[AuthContext] signOut: Attempting sign out...");
    try {
      const { error } = await supabase.auth.signOut();
      if (error) {
        console.error("[AuthContext] signOut: Sign Out Error:", error.message);
        toast.error("Erro ao fazer logout.");
        throw error;
      }
      // The onAuthStateChange listener will handle state updates and toasts
      console.log("[AuthContext] signOut: Sign out request sent. onAuthStateChange listener will update state.");
    } catch (error) {
      // Error already handled by toast above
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