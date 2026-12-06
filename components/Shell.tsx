'use client';
import { useEffect, useState, type ReactNode } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import type { NoticeList } from '@/lib/types';
import { useAuth } from './AuthProvider';

const NAV = [
  { href: '/', label: 'Overview' },
  { href: '/hospitals', label: 'Hospitals' },
  { href: '/notifications', label: 'Notifications' },
];

export default function Shell({ children }: { children: ReactNode }) {
  const { user, ready, signOut } = useAuth();
  const path = usePathname();
  const router = useRouter();
  const [unread, setUnread] = useState(0);
  const onLogin = path === '/login';

  useEffect(() => { if (ready && !user && !onLogin) router.replace('/login'); }, [ready, user, onLogin, router]);
  useEffect(() => {
    if (!user) return;
    const poll = () => api<NoticeList>('/notifications').then((r) => setUnread(r.unread)).catch(() => {});
    poll();
    const t = setInterval(poll, 60000);
    return () => clearInterval(t);
  }, [user, path]);

  if (onLogin) return <>{children}</>;
  if (!ready || !user) return <div className="page"><p className="muted">Loading…</p></div>;

  return (
    <div className="shell">
      <aside className="side">
        <div className="side-brand"><Image src="/logo.jpg" alt="" width={40} height={40} priority /><span>TibaBook</span></div>
        <nav aria-label="Admin">
          {NAV.map((n) => (
            <Link key={n.href} href={n.href} aria-current={path === n.href ? 'page' : undefined}>
              {n.label}{n.href === '/notifications' && unread > 0 && <span className="badge">{unread}</span>}
            </Link>
          ))}
        </nav>
        <div className="side-foot">
          <strong>{user.name}</strong><span>Platform admin</span>
          <button onClick={signOut}>Sign out</button>
        </div>
      </aside>
      <main className="page">{children}</main>
    </div>
  );
}
