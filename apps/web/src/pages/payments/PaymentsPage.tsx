import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus } from 'lucide-react';
import { api } from '../../lib/api';
import toast from 'react-hot-toast';

const STATUS_BADGE: Record<string, string> = {
  PAID: 'badge-green', PENDING: 'badge-yellow', OVERDUE: 'badge-red', FAILED: 'badge-gray',
};

export default function PaymentsPage() {
  const qc = useQueryClient();
  const [filter, setFilter] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ tenantId: '', amount: '', dueDate: '', method: 'MANUAL' });

  const { data: payments = [], isLoading } = useQuery({
    queryKey: ['payments'],
    queryFn: () => api.get('/payments').then(r => r.data.data),
  });
  const { data: tenants = [] } = useQuery({
    queryKey: ['tenants'],
    queryFn: () => api.get('/tenants').then(r => r.data.data),
  });

  const save = useMutation({
    mutationFn: () => api.post('/payments', { ...form, amount: parseFloat(form.amount), dueDate: new Date(form.dueDate).toISOString() }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['payments'] }); setShowModal(false); toast.success('Payment recorded'); },
    onError: (e: any) => toast.error(e.response?.data?.error ?? 'Error'),
  });

  const filtered = payments.filter((p: any) => !filter || p.status === filter);

  return (
    <div>
      <div className="page-header flex items-center justify-between">
        <div>
          <h1 className="page-title">Payments</h1>
          <p className="page-sub">{payments.length} payment records</p>
        </div>
        <button id="record-payment-btn" onClick={() => setShowModal(true)} className="btn-primary">
          <Plus size={16} /> Record Payment
        </button>
      </div>

      <div className="flex gap-2 mb-6">
        {['', 'PAID', 'PENDING', 'OVERDUE', 'FAILED'].map(s => (
          <button key={s} onClick={() => setFilter(s)} className={`btn btn-sm ${filter === s ? 'btn-primary' : 'btn-secondary'}`}>
            {s || 'All'}
          </button>
        ))}
      </div>

      <div className="table-wrap">
        <table className="table">
          <thead>
            <tr><th>Tenant</th><th>Room</th><th>Amount</th><th>Due Date</th><th>Method</th><th>Status</th></tr>
          </thead>
          <tbody>
            {isLoading ? (
              <tr><td colSpan={6} className="text-center py-12 text-gray-500">Loading…</td></tr>
            ) : !filtered.length ? (
              <tr><td colSpan={6} className="text-center py-12 text-gray-500">No payments found</td></tr>
            ) : filtered.map((p: any) => (
              <tr key={p.id}>
                <td className="font-medium text-white">{p.tenant?.user?.name ?? '—'}</td>
                <td>Room {p.tenant?.room?.roomNumber ?? '—'}</td>
                <td className="font-medium text-emerald-400">₱{p.amount.toLocaleString()}</td>
                <td className="text-gray-400">{new Date(p.dueDate).toLocaleDateString()}</td>
                <td className="text-gray-400">{p.method ?? '—'}</td>
                <td><span className={`badge ${STATUS_BADGE[p.status]}`}>{p.status}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div className="modal-overlay animate-fade-in" onClick={() => setShowModal(false)}>
          <div className="modal p-6 animate-slide-up" onClick={e => e.stopPropagation()}>
            <h2 className="text-lg font-semibold text-white mb-5">Record Manual Payment</h2>
            <form onSubmit={e => { e.preventDefault(); save.mutate(); }} className="space-y-4">
              <div>
                <label className="label">Tenant</label>
                <select id="pay-tenant" className="input" value={form.tenantId} onChange={e => setForm(f => ({ ...f, tenantId: e.target.value }))} required>
                  <option value="">Select tenant…</option>
                  {tenants.map((t: any) => <option key={t.id} value={t.id}>{t.user?.name} — Room {t.room?.roomNumber}</option>)}
                </select>
              </div>
              <div>
                <label className="label">Amount (₱)</label>
                <input id="pay-amount" type="number" className="input" placeholder="4500" value={form.amount} onChange={e => setForm(f => ({ ...f, amount: e.target.value }))} required />
              </div>
              <div>
                <label className="label">Due Date</label>
                <input id="pay-due" type="date" className="input" value={form.dueDate} onChange={e => setForm(f => ({ ...f, dueDate: e.target.value }))} required />
              </div>
              <div>
                <label className="label">Method</label>
                <select id="pay-method" className="input" value={form.method} onChange={e => setForm(f => ({ ...f, method: e.target.value }))}>
                  {['MANUAL', 'GCASH', 'PAYMAYA', 'CARD', 'BANK_TRANSFER'].map(m => <option key={m}>{m}</option>)}
                </select>
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowModal(false)} className="btn-secondary flex-1 justify-center">Cancel</button>
                <button type="submit" className="btn-primary flex-1 justify-center" disabled={save.isPending}>{save.isPending ? 'Saving…' : 'Record'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
