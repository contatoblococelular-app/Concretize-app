import React, { createContext, useContext, useState, useEffect, ReactNode, useCallback, useRef } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { v4 as uuidv4 } from 'uuid'; // Importar uuid para gerar IDs de convidado

interface User {
  id: string;
  isGuest: boolean;
  username?: string; // Optional, for display if needed
}

interface Profile {
  id: string;
  username: string;
  avatar_url?: string;
  created_at: string;
  updated_at: string;
}

interface AuthContextType {
  user: User | null;
  profile: Profile | null; // Profile might be null for guests
  loading: boolean;
  signOut: () => Promise<void>; // Only signOut remains
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null); // Profile will be null for guests
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    const initializeGuestUser = () => {
      setLoading(true);
      let guestId = localStorage.getItem('guestId');
      if (!guestId) {
        guestId = uuidv4();
        localStorage.setItem('guestId', guestId);
        toast.success("Sessão de convidado iniciada!");
      } else {
        toast.info("Sessão de convidado restaurada.");
      }

      setUser({ id: guestId, isGuest: true, username: "Convidado" });
      setProfile(null); // No profile for guest users
      setLoading(false);
    };

    initializeGuestUser();
  }, []);

  const signOut = useCallback(async () => {
    setLoading(true);
    localStorage.removeItem('guestId');
    setUser(null);
    setProfile(null);
    toast.info("Sessão de convidado encerrada. Uma nova será iniciada.");
    // Re-initialize a new guest session immediately
    let newGuestId = uuidv4();
    localStorage.setItem('guestId', newGuestId);
    setUser({ id: newGuestId, isGuest: true, username: "Convidado" });
    setLoading(false);
  }, []);

  return (
    <AuthContext.Provider value={{ user, profile, loading, signOut }}>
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