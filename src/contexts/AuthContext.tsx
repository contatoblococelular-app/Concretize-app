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
  const [loading, setLoading] = useState<boolean>(true);

  const fetchProfile = useCallback(async (userId: string) => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single();

      if (error && error.code !== 'PGRST116') { // PGRST116 means no rows found
        console.error("Error fetching profile:", error.message);
        throw error;
      }

      if (data) {
        setProfile(data);
        setUser(prevUser => prevUser ? { ...prevUser, username: data.username } : null);
        return data;
      } else {
        setProfile(null);
        console.warn("No profile found for user:", userId);
        return null;
      }
    } catch (error: any) {
      console.error("Error in fetchProfile:", error.message);
      toast.error("Erro ao carregar perfil do usuário.");
      return null;
    }
  }, []);

  useEffect(() => {
    let authListener: any = null;

    const initializeAuth = async () => {
      try {
        const { data: { session }, error } = await supabase.auth.getSession();

        if (error) {
          console.error("Error getting initial session:", error.message);
          toast.error("Erro ao carregar sessão inicial.");
          setUser(null);
          setProfile(null);
        } else if (session?.user) {
          const currentUser: User = {
            id: session.user.id,
            email: session.user.email!,
          };
          setUser(currentUser);
          try {
            await fetchProfile(session.user.id);
          } catch (profileError) {
            console.error("Error fetching profile during initialization:", profileError);
            setProfile(null); // Profile fetch failed, but user session is valid. Proceed without profile.
          }
        } else {
          setUser(null);
          setProfile(null);
        }
      } catch (overallError) {
        console.error("Unexpected error during auth initialization:", overallError);
        toast.error("Erro inesperado ao inicializar autenticação.");
        setUser(null);
        setProfile(null);
      } finally {
        setLoading(false); // Always set loading to false at the end of initialization
      }
    };

    initializeAuth();

    authListener = supabase.auth.onAuthStateChange(async (event, session) => {
      console.log("Auth state changed:", event, session);
      if (session?.user) {
        const currentUser: User = {
          id: session.user.id,
          email: session.user.email!,
        };
        setUser(currentUser);
        const fetchedProfile = await fetchProfile(session.user.id);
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
    }).data.subscription;

    return () => {
      if (authListener) {
        authListener.unsubscribe();
      }
    };
  }, [fetchProfile]);

  const signIn = async (email: string, password: string) => {
    setLoading(true);
    try {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) {
        console.error("Sign In Error:", error.message);
        toast.error(`Erro ao fazer login: ${error.message}`);
        throw error;
      }
    } catch (error) {
      // Handled by toast above
    } finally {
      setLoading(false);
    }
  };

  const signUp = async (email: string, password: string, username: string) => {
    setLoading(true);
    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            username: username, // Pass username to raw_user_meta_data
          },
        },
      });

      if (error) {
        console.error("Sign Up Error:", error.message);
        toast.error(`Erro ao criar conta: ${error.message}`);
        throw error;
      }

      if (data.user) {
        toast.success("Conta criada com sucesso! Por favor, verifique seu e-mail para confirmar.");
      }
    } catch (error) {
      // Handled by toast above
    } finally {
      setLoading(false);
    }
  };

  const signOut = async () => {
    setLoading(true);
    try {
      const { error } = await supabase.auth.signOut();
      if (error) {
        console.error("Sign Out Error:", error.message);
        toast.error("Erro ao fazer logout.");
        throw error;
      }
    } catch (error) {
      // Handled by toast above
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