'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { api, errorMessage } from '@/lib/api';
import type { HospitalCounts } from '@/lib/types';
import { useAuth } from '@/components/AuthProvider';

export default function Overview() {
  const { user } = useAuth();
  const [c, setC] = useState<HospitalCounts | null>(null);
  const [error, setError] = useState('');
  useEffect(() => { api<HospitalCounts>('/platform/stats').then(setC).catch((e) => setError(errorMessage(e))); }, []);

  const cards: [string, keyof HospitalCounts][] = [
    ['Awaiting approval', 'pending'], ['Approved', 'approved'], ['Rejected', 'rejected'], ['Suspended', 'suspended'],
  ];
  return (
    <>
      <h1>Hello, {user?.name.split(' ')[0]}</h1>
      {error && <p className="error">{error}</p>}
      <div className="stats">
        {cards.map(([label, key]) => (
          <Link key={key} href={`/hospitals?status=${key}`} className="stat">
            <span className="num">{c ? c[key] : '-'}</span><span className="muted">{label}</span>
          </Link>
        ))}
      </div>
      {c && c.pending > 0 && (
        <div className="card row">
          <div><h2>{c.pending} hospital{c.pending > 1 ? 's' : ''} waiting for review</h2><p className="muted">Hospitals cannot list doctors or take bookings until approved.</p></div>
          <Link href="/hospitals?status=pending" className="btn">Review now</Link>
        </div>
      )}
    </>
  );
}
