import React, { createContext, useContext, useState, useEffect, ReactNode } from "react";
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

      useEffect(() => {
        const fetchSessionAndProfile = async () => {
          setLoading(true);
          try {
            const { data: { session }, error: sessionError } = await supabase.auth.getSession();

            if (sessionError) {
              console.error("Error getting session:", sessionError.message);
              throw sessionError;
            }

            if (session?.user) {
              const currentUser: User = {
                id: session.user.id,
                email: session.user.email!,
              };
              setUser(currentUser);
              await fetchProfile(session.user.id);
            } else {
              setUser(null);
              setProfile(null);
            }
          } catch (error: any) {
            console.error("Error in fetchSessionAndProfile:", error.message);
            toast.error("Erro ao carregar sessão de usuário.");
          } finally {
            setLoading(false);
          }
        };

        const { data: authListener } = supabase.auth.onAuthStateChange(async (event, session) => {
          console.log("Auth state changed:", event, session);
          if (event === 'SIGNED_IN' || event === 'USER_UPDATED') {
            if (session?.user) {
              const currentUser: User = {
                id: session.user.id,
                email: session.user.email!,
              };
              setUser(currentUser);
              await fetchProfile(session.user.id);
              toast.success(`Bem-vindo(a), ${profile?.username || session.user.email}!`);
            }
          } else if (event === 'SIGNED_OUT') {
            setUser(null);
            setProfile(null);
            toast.info("Você foi desconectado(a).");
          }
          setLoading(false);
        });

        fetchSessionAndProfile();

        return () => {
          authListener.subscription.unsubscribe();
        };
      }, []);

      const fetchProfile = async (userId: string) => {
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
          } else {
            setProfile(null);
            // If no profile, it might be a new user who just signed up but trigger hasn't run or failed.
            // We can create a basic profile here if needed, or rely on the trigger.
            console.warn("No profile found for user:", userId);
          }
        } catch (error: any) {
          console.error("Error in fetchProfile:", error.message);
          toast.error("Erro ao carregar perfil do usuário.");
        }
      };

      const signIn = async (email: string, password: string) => {
        setLoading(true);
        try {
          const { error } = await supabase.auth.signInWithPassword({ email, password });
          if (error) {
            console.error("Sign In Error:", error.message);
            toast.error(`Erro ao fazer login: ${error.message}`);
            throw error;
          }
          // State will be updated by onAuthStateChange listener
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
            // Profile creation is handled by the trigger `handle_new_user`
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
          // State will be updated by onAuthStateChange listener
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