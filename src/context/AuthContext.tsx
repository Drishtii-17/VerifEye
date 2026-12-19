import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { User, EffectiveEntitlements, GuestUsageStatus } from '@verifeye/shared-contracts';
import { getOrCreateGuestId, fetchGuestUsage } from '../utils/guestIdentity';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  creditBalance: number;
  entitlements: EffectiveEntitlements | null;
  guestId: string;
  guestUsage: GuestUsageStatus | null;
  refreshGuestUsage: () => Promise<void>;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string) => Promise<void>;
  initiateRegister: (email: string, password: string) => Promise<{ email: string; expiresAt: string }>;
  verifyRegister: (email: string, otp: string) => Promise<void>;
  initiateForgotPassword: (email: string) => Promise<{ success: boolean; message: string }>;
  verifyForgotPassword: (email: string, otp: string, newPassword: string) => Promise<{ success: boolean; message: string }>;
  logout: () => Promise<void>;
  refreshAccount: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [creditBalance, setCreditBalance] = useState(0);
  const [entitlements, setEntitlements] = useState<EffectiveEntitlements | null>(null);
  const [guestId] = useState<string>(() => getOrCreateGuestId());
  const [guestUsage, setGuestUsage] = useState<GuestUsageStatus | null>(null);

  const refreshGuestUsage = useCallback(async () => {
    if (!guestId) return;
    const usage = await fetchGuestUsage(guestId);
    if (usage) {
      setGuestUsage(usage);
    }
  }, [guestId]);

  const refreshAccount = useCallback(async () => {
    try {
      const meRes = await fetch('/api/v1/auth/me', { credentials: 'include' });
      if (meRes.ok) {
        const meData = await meRes.json();
        setUser(meData.user);

        if (meData.user) {
          // Fetch balance and entitlements for authenticated user
          const entRes = await fetch('/api/v1/account/entitlements', { credentials: 'include' });
          if (entRes.ok) {
            const entData = await entRes.json();
            setCreditBalance(entData.creditBalance ?? 0);
            setEntitlements(entData.entitlements);
          } else {
            setUser(null);
            setEntitlements(null);
            setCreditBalance(0);
            refreshGuestUsage();
          }
        } else {
          setUser(null);
          setEntitlements(null);
          setCreditBalance(0);
          refreshGuestUsage();
        }
      } else {
        setUser(null);
        setEntitlements(null);
        setCreditBalance(0);
        refreshGuestUsage();
      }
    } catch {
      setUser(null);
      refreshGuestUsage();
    } finally {
      setLoading(false);
    }
  }, [refreshGuestUsage]);

  useEffect(() => {
    refreshAccount();
  }, [refreshAccount]);

  useEffect(() => {
    if (!user) {
      refreshGuestUsage();
    }
  }, [user, refreshGuestUsage]);

  const login = async (email: string, password: string) => {
    const res = await fetch('/api/v1/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password, clientType: 'web' }),
      credentials: 'include',
    });

    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.detail || data.title || 'Login failed');
    }

    setUser(data.user);
    await refreshAccount();
  };

  const initiateRegister = async (email: string, password: string) => {
    const res = await fetch('/api/v1/auth/register/initiate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
      credentials: 'include',
    });

    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.detail || data.title || 'Registration initiation failed');
    }

    return { email: data.email, expiresAt: data.expiresAt };
  };

  const verifyRegister = async (email: string, otp: string) => {
    const res = await fetch('/api/v1/auth/register/verify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, otp, clientType: 'web' }),
      credentials: 'include',
    });

    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.detail || data.title || 'Verification failed');
    }

    setUser(data.user);
    await refreshAccount();
  };

  const initiateForgotPassword = async (email: string) => {
    const res = await fetch('/api/v1/auth/forgot-password/initiate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email }),
      credentials: 'include',
    });

    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.detail || data.title || 'Failed to dispatch password reset code');
    }

    return { success: true, message: data.detail };
  };

  const verifyForgotPassword = async (email: string, otp: string, newPassword: string) => {
    const res = await fetch('/api/v1/auth/forgot-password/verify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, otp, newPassword }),
      credentials: 'include',
    });

    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.detail || data.title || 'Password reset verification failed');
    }

    return { success: true, message: data.detail };
  };

  const register = async (email: string, password: string) => {
    await initiateRegister(email, password);
  };

  const logout = async () => {
    await fetch('/api/v1/auth/logout', { method: 'POST', credentials: 'include' });
    setUser(null);
    setEntitlements(null);
    setCreditBalance(0);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        creditBalance,
        entitlements,
        guestId,
        guestUsage,
        refreshGuestUsage,
        login,
        register,
        initiateRegister,
        verifyRegister,
        initiateForgotPassword,
        verifyForgotPassword,
        logout,
        refreshAccount,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
