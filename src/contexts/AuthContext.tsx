import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useUser, useAuth as useClerkAuth } from '@clerk/clerk-react';
import { useMutation } from 'convex/react';
import { api } from '../../convex/_generated/api';
import { User } from '@/types';
import { isClerkEnabled } from '@/lib/clerkConfig';
import { useConvexDisabled } from '@/components/SafeConvexProvider';

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  signup: (email: string, password: string, name: string) => Promise<{ success: boolean; error?: string }>;
  logout: () => void;
  toggleBookmark: (articleId: string) => Promise<void>;
  resetPassword: (email: string) => Promise<{ success: boolean; error?: string }>;
  updatePassword: (newPassword: string) => Promise<{ success: boolean; error?: string }>;
  signInWithGoogle: () => Promise<{ success: boolean; error?: string }>;
  signInWithGitHub: () => Promise<{ success: boolean; error?: string }>;
  resendVerificationEmail: () => Promise<{ success: boolean; error?: string }>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const AUTH_UNAVAILABLE = 'Sign-in is not available.';
const USE_CLERK_UI = 'Use the Clerk sign-in form at /signin.';

const guestAuthValue: AuthContextType = {
  user: null,
  isLoading: false,
  login: async () => ({ success: false, error: AUTH_UNAVAILABLE }),
  signup: async () => ({ success: false, error: AUTH_UNAVAILABLE }),
  logout: () => undefined,
  toggleBookmark: async () => undefined,
  resetPassword: async () => ({ success: false, error: AUTH_UNAVAILABLE }),
  updatePassword: async () => ({ success: false, error: AUTH_UNAVAILABLE }),
  signInWithGoogle: async () => ({ success: false, error: AUTH_UNAVAILABLE }),
  signInWithGitHub: async () => ({ success: false, error: AUTH_UNAVAILABLE }),
  resendVerificationEmail: async () => ({ success: false, error: AUTH_UNAVAILABLE }),
};

function ClerkAuthProvider({ children }: { children: React.ReactNode }) {
  const [isClient, setIsClient] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const convexDisabled = useConvexDisabled();
  const {
    user: clerkUser,
    isLoaded: clerkLoaded,
    isSignedIn,
  } = useUser();
  const { signOut: clerkSignOut } = useClerkAuth();
  const ensureUser = useMutation(api.auth.ensureUser);

  useEffect(() => {
    setIsClient(true);
  }, []);

  // Provision the Convex users row + authIdentities binding once signed in.
  useEffect(() => {
    if (!isClient || !clerkLoaded || !isSignedIn || !clerkUser || convexDisabled) return;
    void ensureUser().catch((err) => {
      console.warn('[auth] ensureUser failed:', err instanceof Error ? err.message : err);
    });
  }, [isClient, clerkLoaded, isSignedIn, clerkUser, ensureUser, convexDisabled]);

  useEffect(() => {
    if (!isClient || !clerkLoaded) {
      setIsLoading(true);
      return;
    }

    if (!isSignedIn || !clerkUser) {
      setUser(null);
      setIsLoading(false);
      return;
    }

    const email = clerkUser.primaryEmailAddress?.emailAddress ?? '';
    const name = clerkUser.fullName ?? clerkUser.firstName ?? email ?? 'User';

    setUser({
      id: clerkUser.id ?? email ?? 'user',
      email,
      name,
      avatar: clerkUser.imageUrl ?? undefined,
      bookmarks: [],
      createdAt: new Date().toISOString(),
    });
    setIsLoading(false);
  }, [clerkUser, clerkLoaded, isSignedIn, isClient]);

  const logout = useCallback(() => {
    void clerkSignOut();
    setUser(null);
  }, [clerkSignOut]);

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        login: async () => ({ success: false, error: USE_CLERK_UI }),
        signup: async () => ({ success: false, error: USE_CLERK_UI }),
        logout,
        toggleBookmark: async () => undefined,
        resetPassword: async () => ({ success: false, error: AUTH_UNAVAILABLE }),
        updatePassword: async () => ({ success: false, error: AUTH_UNAVAILABLE }),
        signInWithGoogle: async () => ({ success: false, error: USE_CLERK_UI }),
        signInWithGitHub: async () => ({ success: false, error: USE_CLERK_UI }),
        resendVerificationEmail: async () => ({ success: false, error: AUTH_UNAVAILABLE }),
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

/** Guest provider when Clerk is disabled — never call Clerk hooks. */
function GuestAuthProvider({ children }: { children: React.ReactNode }) {
  return <AuthContext.Provider value={guestAuthValue}>{children}</AuthContext.Provider>;
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  if (!isClerkEnabled) {
    return <GuestAuthProvider>{children}</GuestAuthProvider>;
  }
  return <ClerkAuthProvider>{children}</ClerkAuthProvider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
