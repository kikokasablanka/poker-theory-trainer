import { useState, useEffect } from 'react';
import { User, Session } from '@supabase/supabase-js';
import { supabase } from '../lib/supabase';
import type { User as AppUser } from '../types/database';

interface AuthState {
  user: User | null;
  profile: AppUser | null;
  session: Session | null;
  loading: boolean;
  error: string | null;
}

export function useAuth() {
  const [authState, setAuthState] = useState<AuthState>({
    user: null,
    profile: null,
    session: null,
    loading: true,
    error: null,
  });

  // Fetch user profile from database
  const fetchProfile = async (userId: string): Promise<AppUser | null> => {
    try {
      const { data, error } = await supabase
        .from('users')
        .select('*')
        .eq('id', userId)
        .single();

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Error fetching profile:', error);
      return null;
    }
  };

  // Initialize auth state
  useEffect(() => {
    // Get initial session
    supabase.auth.getSession().then(({ data: { session }, error }) => {
      if (error) {
        setAuthState({
          user: null,
          profile: null,
          session: null,
          loading: false,
          error: error.message,
        });
        return;
      }

      if (session?.user) {
        fetchProfile(session.user.id).then((profile) => {
          setAuthState({
            user: session.user,
            profile,
            session,
            loading: false,
            error: null,
          });
        });
      } else {
        setAuthState({
          user: null,
          profile: null,
          session: null,
          loading: false,
          error: null,
        });
      }
    });

    // Listen for auth changes
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (session?.user) {
        const profile = await fetchProfile(session.user.id);
        setAuthState({
          user: session.user,
          profile,
          session,
          loading: false,
          error: null,
        });
      } else {
        setAuthState({
          user: null,
          profile: null,
          session: null,
          loading: false,
          error: null,
        });
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  // Sign up with email and password
  const signUp = async (
    email: string,
    password: string,
    username: string
  ) => {
    try {
      setAuthState((prev) => ({ ...prev, loading: true, error: null }));

      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            username,
          },
        },
      });

      if (error) throw error;

      // Profile will be created automatically by the database trigger
      // But we can update it with the username if needed
      if (data.user) {
        const { error: updateError } = await supabase
          .from('users')
          .update({ username })
          .eq('id', data.user.id);

        if (updateError) {
          console.error('Error updating username:', updateError);
        }

        const profile = await fetchProfile(data.user.id);
        setAuthState({
          user: data.user,
          profile,
          session: data.session,
          loading: false,
          error: null,
        });
      }

      return { user: data.user, session: data.session, error: null };
    } catch (error: any) {
      const errorMessage = error.message || 'Failed to sign up';
      setAuthState((prev) => ({
        ...prev,
        loading: false,
        error: errorMessage,
      }));
      return { user: null, session: null, error: errorMessage };
    }
  };

  // Sign in with email and password
  const signIn = async (email: string, password: string) => {
    try {
      setAuthState((prev) => ({ ...prev, loading: true, error: null }));

      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) throw error;

      if (data.user) {
        const profile = await fetchProfile(data.user.id);
        setAuthState({
          user: data.user,
          profile,
          session: data.session,
          loading: false,
          error: null,
        });
      }

      return { user: data.user, session: data.session, error: null };
    } catch (error: any) {
      const errorMessage = error.message || 'Failed to sign in';
      setAuthState((prev) => ({
        ...prev,
        loading: false,
        error: errorMessage,
      }));
      return { user: null, session: null, error: errorMessage };
    }
  };

  // Sign in with Google
  const signInWithGoogle = async () => {
    try {
      setAuthState((prev) => ({ ...prev, loading: true, error: null }));

      const { data, error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: `${window.location.origin}/`,
        },
      });

      if (error) throw error;

      return { error: null };
    } catch (error: any) {
      const errorMessage = error.message || 'Failed to sign in with Google';
      setAuthState((prev) => ({
        ...prev,
        loading: false,
        error: errorMessage,
      }));
      return { error: errorMessage };
    }
  };

  // Sign out
  const signOut = async () => {
    try {
      setAuthState((prev) => ({ ...prev, loading: true, error: null }));

      const { error } = await supabase.auth.signOut();

      if (error) throw error;

      setAuthState({
        user: null,
        profile: null,
        session: null,
        loading: false,
        error: null,
      });

      return { error: null };
    } catch (error: any) {
      const errorMessage = error.message || 'Failed to sign out';
      setAuthState((prev) => ({
        ...prev,
        loading: false,
        error: errorMessage,
      }));
      return { error: errorMessage };
    }
  };

  return {
    user: authState.user,
    profile: authState.profile,
    session: authState.session,
    loading: authState.loading,
    error: authState.error,
    signUp,
    signIn,
    signInWithGoogle,
    signOut,
    isAuthenticated: !!authState.user,
  };
}

