import React, { createContext, useContext, useState, useEffect, ReactNode, useCallback, useRef } from "react";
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
  const isInitialLoadRef = useRef(true);

  const fetchProfile = useCallback(async (userId: string) => {
    console.log("[AuthContext] fetchProfile: Attempting to fetch profile for userId:", userId);
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single();

      if (error && error.code !== 'PGRST116') {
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
    let authListener: any = null;

    const handleAuthStateChange = async (event: string, session: Session | null) => {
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
          if (event === 'SIGNED_IN' && !isInitialLoadRef.current) {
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
        setLoading(false); // Always set loading to false at the end of the auth state change event
      }
    };

    // Initial session check
    const checkInitialSession = async () => {
      console.log("[AuthContext] checkInitialSession: Starting initial session check.");
      setLoading(true); // Ensure loading is true for the initial check
      try {
        const { data: { session }, error } = await supabase.auth.getSession();
        console.log("[AuthContext] checkInitialSession: getSession result:", { session, error });

        if (error) {
          console.error("[AuthContext] checkInitialSession: Error getting initial session:", error.message);
          toast.error("Erro ao carregar sessão inicial.");
          setUser(null);
          setProfile(null);
        } else if (session?.user) {
          console.log("[AuthContext] checkInitialSession: Session found, user:", session.user.id);
          const currentUser: User = {
            id: session.user.id,
            email: session.user.email!,
          };
          setUser(currentUser);
          await fetchProfile(session.user.id);
        } else {
          console.log("[AuthContext] checkInitialSession: No active session found.");
          setUser(null);
          setProfile(null);
        }
      } catch (overallError) {
        console.error("[AuthContext] checkInitialSession: Unexpected error during initialization:", overallError);
        toast.error("Erro inesperado ao inicializar autenticação.");
        setUser(null);
        setProfile(null);
      } finally {
        console.log("[AuthContext] checkInitialSession: Initial check finished, setting loading to false.");
        setLoading(false);
        isInitialLoadRef.current = false;
      }
    };

    checkInitialSession();

    // Set up listener for subsequent changes
    authListener = supabase.auth.onAuthStateChange(handleAuthStateChange).data.subscription;

    return () => {
      if (authListener) {
        authListener.unsubscribe();
      }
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
      console.log("[AuthContext] signIn: Sign in request sent. onAuthStateChange listener will update state.");
    } catch (error) {
      // Handled by toast above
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
    } catch (error) {
      // Handled by toast above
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
      console.log("[AuthContext] signOut: Sign out request sent. onAuthStateChange listener will update state.");
    } catch (error) {
      // Handled by toast above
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