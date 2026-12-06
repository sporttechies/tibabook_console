'use client';
import { Suspense, useCallback, useEffect, useState, type FormEvent } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { api, errorMessage, fmtDateTime, money } from '@/lib/api';
import type { Hospital, HospitalStatus } from '@/lib/types';

const TABS: HospitalStatus[] = ['pending', 'approved', 'rejected', 'suspended'];
const LABEL: Record<HospitalStatus, string> = { pending: 'Pending', approved: 'Approved', rejected: 'Rejected', suspended: 'Suspended' };
type Mode = 'approve' | 'reject' | 'suspend';

function Hospitals() {
  const router = useRouter();
  const raw = useSearchParams().get('status');
  const status: HospitalStatus = TABS.includes(raw as HospitalStatus) ? (raw as HospitalStatus) : 'pending';
  const [rows, setRows] = useState<Hospital[] | null>(null);
  const [error, setError] = useState('');
  const [open, setOpen] = useState<{ id: string; mode: Mode } | null>(null);
  const [reason, setReason] = useState('');
  const [commission, setCommission] = useState('0');

  const load = useCallback(() => {
    setRows(null);
    api<Hospital[]>(`/platform/hospitals?status=${status}`).then(setRows).catch((e) => setError(errorMessage(e)));
  }, [status]);
  useEffect(load, [load]);

  const start = (id: string, mode: Mode, h?: Hospital) => { setOpen({ id, mode }); setReason(''); setCommission(String((h?.commission_cents ?? 0) / 100)); setError(''); };

  async function submit(e: FormEvent) {
    e.preventDefault(); if (!open) return; setError('');
    const body = open.mode === 'approve' ? { commission_cents: Math.round((parseFloat(commission) || 0) * 100) } : { reason };
    try { await api(`/platform/hospitals/${open.id}/${open.mode}`, { method: 'POST', body }); setOpen(null); load(); }
    catch (err) { setError(errorMessage(err)); }
  }

  return (
    <>
      <h1>Hospitals</h1>
      <div className="tabs" role="group" aria-label="Filter by status">
        {TABS.map((t) => <button key={t} className="tab" aria-pressed={status === t} onClick={() => router.push(`/hospitals?status=${t}`)}>{LABEL[t]}</button>)}
      </div>
      {error && <p className="error">{error}</p>}
      {rows && rows.length === 0 && <p className="muted">No {LABEL[status].toLowerCase()} hospitals.</p>}
      <div className="list" style={{ display: 'grid', gap: '1rem' }}>
        {(rows || []).map((h) => (
          <article className="card hosp" key={h.id}>
            <div className="row"><h2 style={{ margin: 0 }}>{h.name}</h2><span className={`status ${h.status}`}>{LABEL[h.status]}</span></div>
            <dl className="meta">
              <div><dt>Town</dt><dd>{h.town}</dd></div>
              <div><dt>{h.pay_type === 'till' ? 'Till number' : 'Paybill number'}</dt><dd>{h.pay_number}{h.pay_account ? ` (acc: ${h.pay_account})` : ''}</dd></div>
              <div><dt>Contact</dt><dd>{h.owner ? `${h.owner.name} · ${h.owner.email}` : h.email}</dd></div>
              <div><dt>Phone</dt><dd>{h.phone || h.owner?.phone || '-'}</dd></div>
              <div><dt>Registered</dt><dd>{fmtDateTime(h.created_at)}</dd></div>
              <div><dt>Commission per booking</dt><dd>{money(h.commission_cents)}</dd></div>
              {h.status_reason && <div><dt>Reason</dt><dd>{h.status_reason}</dd></div>}
            </dl>
            <div className="actions">
              {h.status !== 'approved' && <button className="btn teal small" onClick={() => start(h.id, 'approve', h)}>{h.status === 'pending' ? 'Approve' : 'Reinstate'}</button>}
              {h.status === 'pending' && <button className="btn ghost small" onClick={() => start(h.id, 'reject')}>Reject</button>}
              {h.status === 'approved' && <button className="btn ghost small" onClick={() => start(h.id, 'suspend')}>Suspend</button>}
            </div>
            {open?.id === h.id && (
              <form className="panel" onSubmit={submit}>
                {open.mode === 'approve' ? (
                  <>
                    <label htmlFor="c">Commission per booking (KES). Use 0 during the free testing period.</label>
                    <input id="c" type="number" min="0" step="1" value={commission} onChange={(e) => setCommission(e.target.value)} style={{ maxWidth: 200 }} />
                  </>
                ) : (
                  <>
                    <label htmlFor="r">Reason (sent to the hospital)</label>
                    <textarea id="r" rows={3} required value={reason} onChange={(e) => setReason(e.target.value)} />
                  </>
                )}
                <div className="actions" style={{ marginTop: '.75rem' }}>
                  <button className="btn small" type="submit">Confirm {open.mode}</button>
                  <button className="btn ghost small" type="button" onClick={() => setOpen(null)}>Cancel</button>
                </div>
              </form>
            )}
          </article>
        ))}
      </div>
    </>
  );
}

export default function Page() { return <Suspense><Hospitals /></Suspense>; }
