'use client';
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { api, TOKEN_KEY } from '@/lib/api';
import type { AuthResponse, AdminUser } from '@/lib/types';

interface AuthCtx { user: AdminUser | null; ready: boolean; signIn: (r: AuthResponse) => void; signOut: () => void }
const Ctx = createContext<AuthCtx | null>(null);

export function useAuth(): AuthCtx {
  const c = useContext(Ctx);
  if (!c) throw new Error('useAuth must be used inside AuthProvider');
  return c;
}

export default function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AdminUser | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!localStorage.getItem(TOKEN_KEY)) { setReady(true); return; }
    api<AdminUser>('/platform/me').then(setUser).catch(() => localStorage.removeItem(TOKEN_KEY)).finally(() => setReady(true));
  }, []);

  const signIn = ({ token, user }: AuthResponse) => { localStorage.setItem(TOKEN_KEY, token); setUser(user); };
  const signOut = () => { localStorage.removeItem(TOKEN_KEY); setUser(null); };

  return <Ctx.Provider value={{ user, ready, signIn, signOut }}>{children}</Ctx.Provider>;
}
