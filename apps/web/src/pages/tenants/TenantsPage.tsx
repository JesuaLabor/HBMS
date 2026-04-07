import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, Users, BedDouble, Calendar, UserMinus, UserPlus } from 'lucide-react';
import { api } from '../../lib/api';
import toast from 'react-hot-toast';

const STATUS_BADGE: Record<string, string> = {
  ACTIVE: 'badge-green', PENDING: 'badge-yellow', ENDED: 'badge-gray',
};

export default function TenantsPage() {
  const qc = useQueryClient();
  const [showAssign, setShowAssign] = useState(false);
  const [selectedTenant, setSelectedTenant] = useState<any>(null);
  const [form, setForm] = useState({ userId: '', roomId: '', leaseStart: '', leaseEnd: '' });

  const { data: tenants = [], isLoading } = useQuery({
    queryKey: ['tenants'],
    queryFn: () => api.get('/tenants').then(r => r.data.data),
  });
  const { data: rooms = [] } = useQuery({
    queryKey: ['rooms'],
    queryFn: () => api.get('/rooms').then(r => r.data.data),
  });
  const { data: users = [] } = useQuery({
    queryKey: ['users'],
    queryFn: () => api.get('/users').then(r => r.data.data),
  });

  const assign = useMutation({
    mutationFn: () => api.post('/tenants', {
      ...form,
      leaseStart: new Date(form.leaseStart).toISOString(),
      leaseEnd: new Date(form.leaseEnd).toISOString(),
    }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['tenants'] });
      qc.invalidateQueries({ queryKey: ['rooms'] });
      setShowAssign(false);
      toast.success('Tenant assigned to room');
    },
    onError: (e: any) => toast.error(e.response?.data?.error ?? 'Error assigning tenant'),
  });

  const moveOut = useMutation({
    mutationFn: (id: string) => api.patch(`/tenants/${id}/moveout`),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['tenants'] });
      qc.invalidateQueries({ queryKey: ['rooms'] });
      toast.success('Move-out recorded, room marked available');
    },
    onError: (e: any) => toast.error(e.response?.data?.error ?? 'Error'),
  });

  const availableRooms = rooms.filter((r: any) => r.status === 'AVAILABLE');
  const unassignedUsers = users.filter((u: any) =>
    u.role === 'TENANT' && !tenants.some((t: any) => t.userId === u.id && t.status === 'ACTIVE')
  );

  return (
    <div>
      <div className="page-header flex items-center justify-between">
        <div>
          <h1 className="page-title">Tenants</h1>
          <p className="page-sub">{tenants.filter((t: any) => t.status === 'ACTIVE').length} active leases</p>
        </div>
        <button id="assign-tenant-btn" onClick={() => { setForm({ userId: '', roomId: '', leaseStart: '', leaseEnd: '' }); setShowAssign(true); }} className="btn-primary">
          <UserPlus size={16} /> Assign Tenant
        </button>
      </div>

      <div className="table-wrap">
        <table className="table">
          <thead>
            <tr>
              <th>Tenant</th><th>Room</th><th>Lease Period</th><th>Monthly Rent</th><th>Status</th><th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {isLoading ? (
              <tr><td colSpan={6} className="text-center py-12 text-gray-500">Loading…</td></tr>
            ) : !tenants.length ? (
              <tr>
                <td colSpan={6} className="text-center py-12 text-gray-500">
                  <Users size={32} className="mx-auto mb-2 opacity-30" />
                  <p>No tenants yet. Assign a tenant to a room to get started.</p>
                </td>
              </tr>
            ) : tenants.map((t: any) => (
              <tr key={t.id}>
                <td>
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-primary-600 flex items-center justify-center text-xs font-bold flex-shrink-0 overflow-hidden">
                      {t.user?.profilePhoto
                        ? <img src={t.user.profilePhoto} className="w-8 h-8 object-cover" alt="" />
                        : t.user?.name?.charAt(0)}
                    </div>
                    <div>
                      <p className="font-medium text-white">{t.user?.name}</p>
                      <p className="text-xs text-gray-500">{t.user?.email}</p>
                    </div>
                  </div>
                </td>
                <td>
                  <div className="flex items-center gap-1.5">
                    <BedDouble size={14} className="text-primary-400" />
                    <span>Room {t.room?.roomNumber}</span>
                    <span className="text-gray-500 text-xs">({t.room?.type})</span>
                  </div>
                </td>
                <td>
                  <div className="flex items-center gap-1.5 text-gray-400 text-xs">
                    <Calendar size={12} />
                    {new Date(t.leaseStart).toLocaleDateString()} – {new Date(t.leaseEnd).toLocaleDateString()}
                  </div>
                </td>
                <td className="font-medium text-emerald-400">₱{t.room?.price?.toLocaleString()}/mo</td>
                <td><span className={`badge ${STATUS_BADGE[t.status]}`}>{t.status}</span></td>
                <td>
                  {t.status === 'ACTIVE' && (
                    <button
                      onClick={() => { if (confirm(`Record move-out for ${t.user?.name}?`)) moveOut.mutate(t.id); }}
                      className="btn-danger btn-sm gap-1"
                    >
                      <UserMinus size={13} /> Move Out
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Assign Tenant Modal */}
      {showAssign && (
        <div className="modal-overlay animate-fade-in" onClick={() => setShowAssign(false)}>
          <div className="modal p-6 animate-slide-up" onClick={e => e.stopPropagation()}>
            <h2 className="text-lg font-semibold text-white mb-5">Assign Tenant to Room</h2>
            <form onSubmit={e => { e.preventDefault(); assign.mutate(); }} className="space-y-4">
              <div>
                <label className="label">Tenant (TENANT role users without active lease)</label>
                <select id="assign-user" className="input" value={form.userId}
                  onChange={e => setForm(f => ({ ...f, userId: e.target.value }))} required>
                  <option value="">Select tenant…</option>
                  {unassignedUsers.map((u: any) => (
                    <option key={u.id} value={u.id}>{u.name} — {u.email}</option>
                  ))}
                </select>
                {!unassignedUsers.length && (
                  <p className="text-xs text-amber-400 mt-1">No unassigned tenants. Have tenants register first.</p>
                )}
              </div>
              <div>
                <label className="label">Room (Available only)</label>
                <select id="assign-room" className="input" value={form.roomId}
                  onChange={e => setForm(f => ({ ...f, roomId: e.target.value }))} required>
                  <option value="">Select room…</option>
                  {availableRooms.map((r: any) => (
                    <option key={r.id} value={r.id}>Room {r.roomNumber} — {r.type} — ₱{r.price.toLocaleString()}/mo</option>
                  ))}
                </select>
                {!availableRooms.length && (
                  <p className="text-xs text-amber-400 mt-1">No available rooms.</p>
                )}
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="label">Lease Start</label>
                  <input id="lease-start" type="date" className="input" value={form.leaseStart}
                    onChange={e => setForm(f => ({ ...f, leaseStart: e.target.value }))} required />
                </div>
                <div>
                  <label className="label">Lease End</label>
                  <input id="lease-end" type="date" className="input" value={form.leaseEnd}
                    onChange={e => setForm(f => ({ ...f, leaseEnd: e.target.value }))} required />
                </div>
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowAssign(false)} className="btn-secondary flex-1 justify-center">Cancel</button>
                <button type="submit" className="btn-primary flex-1 justify-center" disabled={assign.isPending}>
                  {assign.isPending ? 'Assigning…' : 'Assign Tenant'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
