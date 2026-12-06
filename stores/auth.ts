import { create } from 'zustand';
import { Session, User } from '@supabase/supabase-js';
import { supabase } from '../lib/supabase';

interface AuthState {
  session: Session | null;
  user: User | null;
  loading: boolean;
  initialized: boolean;
  initialize: () => Promise<void>;
  signIn: (email: string, password: string) => Promise<{ error: string | null }>;
  signUp: (email: string, password: string, fullName: string) => Promise<{ error: string | null }>;
  signOut: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set) => ({
  session: null,
  user: null,
  loading: false,
  initialized: false,

  initialize: async () => {
    const { data: { session } } = await supabase.auth.getSession();
    set({ session, user: session?.user ?? null, initialized: true });

    supabase.auth.onAuthStateChange((_event, session) => {
      set({ session, user: session?.user ?? null });
    });
  },

  signIn: async (email, password) => {
    set({ loading: true });
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (!error) {
      // Ako korisnik nema organizaciju, kreiraj je
      const { data: orgs } = await supabase
        .from('organization_members')
        .select('id')
        .limit(1);
      if (!orgs || orgs.length === 0) {
        const { data: { user } } = await supabase.auth.getUser();
        const name = user?.user_metadata?.full_name;
        const orgName = name ? `${name} OPG` : 'Moj OPG';
        await supabase.rpc('create_user_organization', {
          org_name: orgName,
          org_type: 'opg',
        });
      }
    }
    set({ loading: false });
    return { error: error?.message ?? null };
  },

  signUp: async (email, password, fullName) => {
    set({ loading: true });
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { full_name: fullName } },
    });
    if (error) {
      set({ loading: false });
      return { error: error.message };
    }

    // Auto-kreiraj organizaciju za novog korisnika
    if (data.session) {
      const orgName = fullName ? `${fullName} OPG` : 'Moj OPG';
      await supabase.rpc('create_user_organization', {
        org_name: orgName,
        org_type: 'opg',
      });
    }

    set({ loading: false });
    return { error: null };
  },

  signOut: async () => {
    await supabase.auth.signOut();
    set({ session: null, user: null });
  },
}));
