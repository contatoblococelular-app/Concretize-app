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
  const [loading, setLoading] = useState<boolean>(true); // True initially for the first session check
  const isInitialLoadRef = useRef(true); // To track if it's the very first load

  const fetchProfile = useCallback(async (userId: string) => {
    console.log("[AuthContext] Attempting to fetch profile for userId:", userId);
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single();

      if (error && error.code !== 'PGRST116') { // PGRST116 means no rows found
        console.error("[AuthContext] Error fetching profile:", error.message);
        throw error; // Re-throw to be caught by the caller if needed
      }

      if (data) {
        console.log("[AuthContext] Profile fetched successfully:", data);
        setProfile(data);
        setUser(prevUser => prevUser ? { ...prevUser, username: data.username } : null);
        return data;
      } else {
        console.warn("[AuthContext] No profile found for user:", userId);
        setProfile(null);
        return null;
      }
    } catch (error: any) {
      console.error("[AuthContext] Error in fetchProfile (caught internally):", error.message);
      toast.error("Erro ao carregar perfil do usuário.");
      setProfile(null);
      return null;
    }
  }, []);

  useEffect(() => {
    let authListener: any = null;

    const initializeAuth = async () => {
      console.log("[AuthContext] Initializing authentication...");
      setLoading(true); // Ensure loading is true at the start of initialization
      try {
        const { data: { session }, error } = await supabase.auth.getSession();
        console.log("[AuthContext] getSession result:", { session, error });

        if (error) {
          console.error("[AuthContext] Error getting initial session:", error.message);
          toast.error("Erro ao carregar sessão inicial.");
          setUser(null);
          setProfile(null);
        } else if (session?.user) {
          console.log("[AuthContext] Session found, user:", session.user.id);
          const currentUser: User = {
            id: session.user.id,
            email: session.user.email!,
          };
          setUser(currentUser);
          await fetchProfile(session.user.id); // fetchProfile handles its own errors and sets profile
        } else {
          console.log("[AuthContext] No active session found.");
          setUser(null);
          setProfile(null);
        }
      } catch (overallError) {
        console.error("[AuthContext] Unexpected error during auth initialization:", overallError);
        toast.error("Erro inesperado ao inicializar autenticação.");
        setUser(null);
        setProfile(null);
      } finally {
        console.log("[AuthContext] Authentication initialization finished, setting loading to false.");
        setLoading(false); // Always set loading to false after initial check
        isInitialLoadRef.current = false; // Mark initial load as complete
      }
    };

    initializeAuth();

    // Listen for auth state changes
    authListener = supabase.auth.onAuthStateChange(async (event, session) => {
      console.log("[AuthContext] Auth state changed:", event, session);
      setLoading(true); // Set loading to true at the start of any auth state change event
      try {
        if (session?.user) {
          const currentUser: User = {
            id: session.user.id,
            email: session.user.email!,
          };
          setUser(currentUser);
          const fetchedProfile = await fetchProfile(session.user.id);
          if (event === 'SIGNED_IN' && !isInitialLoadRef.current) { // Only show toast if not initial load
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
        console.error("[AuthContext] Error during onAuthStateChange processing:", error);
        toast.error("Erro ao processar mudança de estado de autenticação.");
      } finally {
        setLoading(false); // Always set loading to false at the end of the auth state change event
      }
    }).data.subscription;

    return () => {
      if (authListener) {
        authListener.unsubscribe();
      }
    };
  }, [fetchProfile]);

  const signIn = async (email: string, password: string) => {
    setLoading(true); // Set loading for the duration of the sign-in request
    console.log("[AuthContext] Attempting sign in...");
    try {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) {
        console.error("[AuthContext] Sign In Error:", error.message);
        toast.error(`Erro ao fazer login: ${error.message}`);
        throw error;
      }
      console.log("[AuthContext] Sign in successful (session change will update state).");
    } catch (error) {
      // Handled by toast above
    } finally {
      setLoading(false); // Ensure loading is false after sign-in attempt
    }
  };

  const signUp = async (email: string, password: string, username: string) => {
    setLoading(true); // Set loading for the duration of the sign-up request
    console.log("[AuthContext] Attempting sign up...");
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
        console.error("[AuthContext] Sign Up Error:", error.message);
        toast.error(`Erro ao criar conta: ${error.message}`);
        throw error;
      }

      if (data.user) {
        console.log("[AuthContext] Sign up successful, user created:", data.user.id);
        toast.success("Conta criada com sucesso! Por favor, verifique seu e-mail para confirmar.");
      } else {
        console.log("[AuthContext] Sign up initiated, but no user data returned (e.g., email verification required).");
        toast.info("Verifique seu e-mail para confirmar a criação da conta.");
      }
    } catch (error) {
      // Handled by toast above
    } finally {
      setLoading(false); // Ensure loading is false after sign-up attempt
    }
  };

  const signOut = async () => {
    setLoading(true); // Set loading for the duration of the sign-out request
    console.log("[AuthContext] Attempting sign out...");
    try {
      const { error } = await supabase.auth.signOut();
      if (error) {
        console.error("[AuthContext] Sign Out Error:", error.message);
        toast.error("Erro ao fazer logout.");
        throw error;
      }
      console.log("[AuthContext] Sign out successful (session change will update state).");
    } catch (error) {
      // Handled by toast above
    } finally {
      setLoading(false); // Ensure loading is false after sign-out attempt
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