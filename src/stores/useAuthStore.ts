import { create } from 'zustand';
import { User } from '@/types/types';
import { persist, createJSONStorage } from 'zustand/middleware';
import { clientStorage } from '@/lib/storage';
import { supabase } from '@/lib/supabase';

type AuthStore = {
  user: User | null;
  isAuthenticated: boolean;
  signup: (username: string, email: string, password: string) => Promise<void>;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
};

export const useAuthStore = create<AuthStore>()(
  persist(
    (set, get) => ({
      user: null,
      isAuthenticated: false,
      signup: async (username, email, password) => {
        try {
          const { data, error } = await supabase.auth.signUp({
            email,
            password,
            options: {
              data: {
                username,
              },
            },
          });
          // console.log('SignUp:', data, error);
          if (data && data.user && !error) {
            const { user } = data;

            const newUser: User = {
              id: user.id,
              email: user.email ? user.email : '',
              username: user.user_metadata?.username ?? username,
            };

            set({
              user: newUser,
              isAuthenticated: true,
            });
          }
        } catch (error) {
          throw error;
        }
      },
      login: async (email, password) => {
        try {
          const { data, error } = await supabase.auth.signInWithPassword({
            email,
            password,
          });
          if (data && data.user && !error) {
            const { user } = data;

            const newUser: User = {
              id: user.id,
              email: user.email ? user.email : '',
              username: user.user_metadata?.username ?? '',
            };

            set({
              user: newUser,
              isAuthenticated: true,
            });
          }
        } catch (error) {
          throw error;
        }
      },

      logout: async () => {
        const { error } = await supabase.auth.signOut();

        if (!error) {
          set({
            user: null,
            isAuthenticated: false,
          });
        }
      },
    }),
    {
      name: 'auth-storage',
      storage: createJSONStorage(() => clientStorage),
      partialize: (state) => ({
        user: state.user,
        isAuthenticated: state.isAuthenticated,
      }),
    },
  ),
);

// Sync Supabase auth state changes automatically
supabase.auth.onAuthStateChange((event, session) => {
  if (session?.user) {
    const newUser: User = {
      id: session.user.id,
      email: session.user.email ?? '',
      username: session.user.user_metadata?.username ?? session.user.email?.split('@')[0] ?? '',
    };
    useAuthStore.setState({ user: newUser, isAuthenticated: true });
  } else if (event === 'SIGNED_OUT') {
    useAuthStore.setState({ user: null, isAuthenticated: false });
  }
});

