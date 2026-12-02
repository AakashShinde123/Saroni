'use client';

import { createContext, useContext, useState, useEffect, ReactNode, useCallback } from 'react';
import Cookies from 'js-cookie';
import { authApi } from '@/lib/api';

interface User {
  id: string;
  email?: string;
  phone?: string;
  firstName?: string;
  lastName?: string;
  avatar?: string;
  role: string;
  emailVerified?: boolean;
  phoneVerified?: boolean;
}

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;

  // Legacy login for internal use
  login: (tokens: { accessToken: string; refreshToken: string }, user: User) => void;
  logout: () => Promise<void>;

  // Firebase auth methods
  loginWithGoogle: () => Promise<void>;
  loginWithApple: () => Promise<void>;
  loginWithEmail: (email: string, password: string) => Promise<void>;
  signupWithEmail: (email: string, password: string) => Promise<void>;
  sendPhoneOtp: (phone: string, containerId?: string) => Promise<void>;
  verifyPhoneOtp: (otp: string) => Promise<void>;
  sendPasswordReset: (email: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // ── Helpers to persist user in localStorage as a fallback cache ──
  const saveUserCache = (u: User) => {
    try { localStorage.setItem('_auth_user', JSON.stringify(u)); } catch {}
  };
  const loadUserCache = (): User | null => {
    try {
      const raw = localStorage.getItem('_auth_user');
      return raw ? JSON.parse(raw) : null;
    } catch { return null; }
  };
  const clearUserCache = () => {
    try { localStorage.removeItem('_auth_user'); } catch {}
  };

  // Wrap setUser so we always keep the cache in sync
  const setAuthUser = (u: User | null) => {
    if (u) saveUserCache(u); else clearUserCache();
    setUser(u);
  };

  // Check existing session on mount
  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    try {
      const token = Cookies.get('accessToken');
      const refreshToken = Cookies.get('refreshToken');
      if (!token && !refreshToken) {
        clearUserCache();
        setIsLoading(false);
        return;
      }
      if (token) {
        try {
          const res = await authApi.me();
          setAuthUser(res.data.user);
        } catch (err: any) {
          const status = err?.response?.status;
          if (status === 401 && refreshToken) {
            // Access token expired — try to refresh silently
            try {
              const { default: axios } = await import('axios');
              const res = await axios.post('/api/v1/auth/refresh', { refreshToken });
              const newAccess = res.data.tokens.accessToken;
              const newRefresh = res.data.tokens.refreshToken;
              Cookies.set('accessToken', newAccess, { expires: 1 });
              if (newRefresh) Cookies.set('refreshToken', newRefresh, { expires: 7 });
              const meRes = await authApi.me();
              setAuthUser(meRes.data.user);
            } catch {
              // Refresh also failed — clear everything
              Cookies.remove('accessToken');
              Cookies.remove('refreshToken');
              setAuthUser(null);
            }
          } else if (status === 401) {
            Cookies.remove('accessToken');
            Cookies.remove('refreshToken');
            setAuthUser(null);
          } else {
            // Network error (backend down) — restore from localStorage cache
            const cached = loadUserCache();
            if (cached) {
              setUser(cached); // Don't call setAuthUser here — cache is already correct
            }
          }
        }
      } else if (refreshToken) {
        // No access token but have refresh token
        try {
          const { default: axios } = await import('axios');
          const res = await axios.post('/api/v1/auth/refresh', { refreshToken });
          const newAccess = res.data.tokens.accessToken;
          const newRefresh = res.data.tokens.refreshToken;
          Cookies.set('accessToken', newAccess, { expires: 1 });
          if (newRefresh) Cookies.set('refreshToken', newRefresh, { expires: 7 });
          const meRes = await authApi.me();
          setAuthUser(meRes.data.user);
        } catch {
          // Network error — try cache
          const cached = loadUserCache();
          if (cached) {
            setUser(cached);
          } else {
            Cookies.remove('accessToken');
            Cookies.remove('refreshToken');
          }
        }
      }
    } finally {
      setIsLoading(false);
    }
  };

  // Legacy login method (for internal/backward compatibility)
  const login = useCallback((tokens: { accessToken: string; refreshToken: string }, userData: User) => {
    Cookies.set('accessToken', tokens.accessToken, { expires: 1 });
    Cookies.set('refreshToken', tokens.refreshToken, { expires: 7 });
    setAuthUser(userData);
  }, []);

  // Logout
  const logout = useCallback(async () => {
    try {
      await authApi.logout();
      // Dynamically import and call Firebase signOut
      const { signOut } = await import('@/lib/firebase');
      await signOut();
    } catch {
      // Ignore errors during logout
    } finally {
      Cookies.remove('accessToken');
      Cookies.remove('refreshToken');
      setAuthUser(null);
    }
  }, []);

  // Firebase auth with backend sync
  const authenticateWithFirebase = useCallback(async (idToken: string, provider: 'phone' | 'google' | 'apple' | 'email') => {
    const res = await authApi.firebaseAuth(idToken, provider);
    const { tokens, user: userData } = res.data;
    login(tokens, userData);
  }, [login]);

  // Google Sign In
  const loginWithGoogle = useCallback(async () => {
    setIsLoading(true);
    try {
      const { signInWithGoogle } = await import('@/lib/firebase');
      const credential = await signInWithGoogle();
      const idToken = await credential.user.getIdToken();
      await authenticateWithFirebase(idToken, 'google');
    } finally {
      setIsLoading(false);
    }
  }, [authenticateWithFirebase]);

  // Apple Sign In
  const loginWithApple = useCallback(async () => {
    setIsLoading(true);
    try {
      const { signInWithApple } = await import('@/lib/firebase');
      const credential = await signInWithApple();
      const idToken = await credential.user.getIdToken();
      await authenticateWithFirebase(idToken, 'apple');
    } finally {
      setIsLoading(false);
    }
  }, [authenticateWithFirebase]);

  // Email Sign In — uses local backend auth (no Firebase needed)
  const loginWithEmail = useCallback(async (email: string, password: string) => {
    setIsLoading(true);
    try {
      const res = await authApi.emailLogin(email, password);
      const { tokens, user: userData } = res.data;
      login(tokens, userData);
    } finally {
      setIsLoading(false);
    }
  }, [login]);

  // Email Sign Up
  const signupWithEmail = useCallback(async (email: string, password: string) => {
    setIsLoading(true);
    try {
      const { signUpWithEmail } = await import('@/lib/firebase');
      const credential = await signUpWithEmail(email, password);
      const idToken = await credential.user.getIdToken();
      await authenticateWithFirebase(idToken, 'email');
    } finally {
      setIsLoading(false);
    }
  }, [authenticateWithFirebase]);

  // Phone OTP - Send
  const sendPhoneOtp = useCallback(async (phone: string, containerId: string = 'recaptcha-container') => {
    const { sendPhoneOTP } = await import('@/lib/firebase');
    await sendPhoneOTP(phone, containerId);
  }, []);

  // Phone OTP - Verify
  const verifyPhoneOtp = useCallback(async (otp: string) => {
    setIsLoading(true);
    try {
      const { verifyPhoneOTP } = await import('@/lib/firebase');
      const credential = await verifyPhoneOTP(otp);
      const idToken = await credential.user.getIdToken();
      await authenticateWithFirebase(idToken, 'phone');
    } finally {
      setIsLoading(false);
    }
  }, [authenticateWithFirebase]);

  // Password Reset
  const sendPasswordReset = useCallback(async (email: string) => {
    const { resetPassword } = await import('@/lib/firebase');
    await resetPassword(email);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        isAuthenticated: !!user,
        login,
        logout,
        loginWithGoogle,
        loginWithApple,
        loginWithEmail,
        signupWithEmail,
        sendPhoneOtp,
        verifyPhoneOtp,
        sendPasswordReset,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be within AuthProvider');
  return ctx;
}
