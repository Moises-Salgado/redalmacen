import AsyncStorage from '@react-native-async-storage/async-storage';
import type { Session, User } from '@supabase/supabase-js';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';

import { DEMO_MERCHANT } from '@/constants/demo';
import { mapMerchant } from '@/lib/mappers';
import { isSupabaseConfigured, supabase } from '@/lib/supabase';
import { merchantsService } from '@/services/merchants';
import type { Merchant } from '@/types';

const DEMO_SESSION_KEY = 'redalmacen.demo.session';

type AuthContextValue = {
  session: Session | null;
  user: User | null;
  merchant: Merchant | null;
  loading: boolean;
  isDemo: boolean;
  isConfigured: boolean;
  signIn: (email: string, password: string) => Promise<{ error?: string }>;
  signUp: (
    email: string,
    password: string,
    fullName: string,
  ) => Promise<{ error?: string }>;
  signInDemo: () => Promise<void>;
  signOut: () => Promise<void>;
  refreshMerchant: () => Promise<void>;
  setMerchantLocal: (merchant: Merchant | null) => void;
};

const AuthContext = createContext<AuthContextValue | null>(null);

async function fetchMerchant(userId: string): Promise<Merchant | null> {
  if (!supabase) return null;
  const { data, error } = await supabase
    .from('merchants')
    .select('*')
    .eq('user_id', userId)
    .maybeSingle();

  if (error || !data) return null;
  return mapMerchant(data);
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [merchant, setMerchant] = useState<Merchant | null>(null);
  const [isDemo, setIsDemo] = useState(false);
  const [loading, setLoading] = useState(true);

  const setMerchantLocal = useCallback((next: Merchant | null) => {
    setMerchant(next);
  }, []);

  const refreshMerchant = useCallback(async () => {
    if (isDemo) {
      const stored = await merchantsService.getForUser(
        DEMO_MERCHANT.userId,
        true,
      );
      setMerchant(stored ?? DEMO_MERCHANT);
      return;
    }
    if (!session?.user) {
      setMerchant(null);
      return;
    }
    const row = await fetchMerchant(session.user.id);
    setMerchant(row);
  }, [isDemo, session?.user]);

  useEffect(() => {
    let mounted = true;

    async function bootstrap() {
      try {
        const demoFlag = await AsyncStorage.getItem(DEMO_SESSION_KEY);
        if (demoFlag === '1') {
          if (!mounted) return;
          setIsDemo(true);
          const stored = await merchantsService.getForUser(
            DEMO_MERCHANT.userId,
            true,
          );
          setMerchant(stored ?? DEMO_MERCHANT);
          setSession(null);
          return;
        }

        if (!supabase) return;

        const { data } = await supabase.auth.getSession();
        if (!mounted) return;
        setSession(data.session);
        if (data.session?.user) {
          setMerchant(await fetchMerchant(data.session.user.id));
        }
      } finally {
        if (mounted) setLoading(false);
      }
    }

    bootstrap();

    if (!supabase) {
      return () => {
        mounted = false;
      };
    }

    const { data: sub } = supabase.auth.onAuthStateChange(
      async (_event, next) => {
        setIsDemo(false);
        setSession(next);
        if (next?.user) {
          setMerchant(await fetchMerchant(next.user.id));
        } else {
          setMerchant(null);
        }
      },
    );

    return () => {
      mounted = false;
      sub.subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (!loading) {
      void refreshMerchant();
    }
  }, [loading, refreshMerchant]);

  const signIn = useCallback(async (email: string, password: string) => {
    if (!supabase) {
      return { error: 'Configura Supabase en .env o usa el modo demo.' };
    }
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    if (error) return { error: error.message };
    await AsyncStorage.removeItem(DEMO_SESSION_KEY);
    setIsDemo(false);
    return {};
  }, []);

  const signUp = useCallback(
    async (email: string, password: string, fullName: string) => {
      if (!supabase) {
        return { error: 'Configura Supabase en .env o usa el modo demo.' };
      }
      const { error } = await supabase.auth.signUp({
        email,
        password,
        options: { data: { full_name: fullName } },
      });
      if (error) return { error: error.message };
      await AsyncStorage.removeItem(DEMO_SESSION_KEY);
      setIsDemo(false);
      return {};
    },
    [],
  );

  const signInDemo = useCallback(async () => {
    await AsyncStorage.setItem(DEMO_SESSION_KEY, '1');
    setIsDemo(true);
    setSession(null);
    const stored = await merchantsService.getForUser(DEMO_MERCHANT.userId, true);
    setMerchant(stored ?? DEMO_MERCHANT);
  }, []);

  const signOut = useCallback(async () => {
    await AsyncStorage.removeItem(DEMO_SESSION_KEY);
    setIsDemo(false);
    setMerchant(null);
    setSession(null);
    if (supabase) {
      await supabase.auth.signOut();
    }
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      session,
      user: session?.user ?? null,
      merchant,
      loading,
      isDemo,
      isConfigured: isSupabaseConfigured,
      signIn,
      signUp,
      signInDemo,
      signOut,
      refreshMerchant,
      setMerchantLocal,
    }),
    [
      session,
      merchant,
      loading,
      isDemo,
      signIn,
      signUp,
      signInDemo,
      signOut,
      refreshMerchant,
      setMerchantLocal,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth debe usarse dentro de AuthProvider');
  }
  return ctx;
}

export function useIsAuthenticated() {
  const { session, isDemo, loading } = useAuth();
  return { isAuthenticated: Boolean(session) || isDemo, loading };
}
