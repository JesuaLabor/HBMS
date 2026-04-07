import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, BedDouble, Pencil, Trash2 } from 'lucide-react';
import { api } from '../../lib/api';
import toast from 'react-hot-toast';

const STATUS_BADGE: Record<string, string> = {
  AVAILABLE: 'badge-green', OCCUPIED: 'badge-blue', MAINTENANCE: 'badge-yellow',
};

export default function RoomsPage() {
  const qc = useQueryClient();
  const [filter, setFilter] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<any>(null);
  const [form, setForm] = useState({ propertyId: '', roomNumber: '', type: 'Single', price: '', amenities: '' });

  const { data: rooms = [], isLoading } = useQuery({
    queryKey: ['rooms'],
    queryFn: () => api.get('/rooms').then(r => r.data.data),
  });

  const { data: properties = [] } = useQuery({
    queryKey: ['properties'],
    queryFn: () => api.get('/properties').then(r => r.data.data),
  });

  const save = useMutation({
    mutationFn: () => {
      const payload = { ...form, price: parseFloat(form.price), amenities: form.amenities.split(',').map(a => a.trim()).filter(Boolean) };
      return editing ? api.patch(`/rooms/${editing.id}`, payload) : api.post('/rooms', payload);
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['rooms'] }); setShowModal(false); toast.success(editing ? 'Room updated' : 'Room created'); },
    onError: (e: any) => toast.error(e.response?.data?.error ?? 'Error saving room'),
  });

  const del = useMutation({
    mutationFn: (id: string) => api.delete(`/rooms/${id}`),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['rooms'] }); toast.success('Room deleted'); },
  });

  const openNew = () => { setEditing(null); setForm({ propertyId: properties[0]?.id ?? '', roomNumber: '', type: 'Single', price: '', amenities: '' }); setShowModal(true); };
  const openEdit = (r: any) => { setEditing(r); setForm({ propertyId: r.propertyId, roomNumber: r.roomNumber, type: r.type, price: String(r.price), amenities: r.amenities.join(', ') }); setShowModal(true); };

  const filtered = rooms.filter((r: any) =>
    !filter || r.status === filter || r.type.toLowerCase().includes(filter.toLowerCase())
  );

  return (
    <div>
      <div className="page-header flex items-center justify-between">
        <div>
          <h1 className="page-title">Room Management</h1>
          <p className="page-sub">{rooms.length} total rooms across all properties</p>
        </div>
        <button id="add-room-btn" onClick={openNew} className="btn-primary">
          <Plus size={16} /> Add Room
        </button>
      </div>

      {/* Filters */}
      <div className="flex gap-2 mb-6 flex-wrap">
        {['', 'AVAILABLE', 'OCCUPIED', 'MAINTENANCE'].map(s => (
          <button key={s} onClick={() => setFilter(s)}
            className={`btn btn-sm ${filter === s ? 'btn-primary' : 'btn-secondary'}`}>
            {s || 'All'}
          </button>
        ))}
      </div>

      {/* Table */}
      <div className="table-wrap">
        <table className="table">
          <thead>
            <tr>
              <th>Room</th><th>Type</th><th>Price</th><th>Amenities</th><th>Status</th><th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {isLoading ? (
              <tr><td colSpan={6} className="text-center py-12 text-gray-500">Loading…</td></tr>
            ) : !filtered.length ? (
              <tr><td colSpan={6} className="text-center py-12 text-gray-500">No rooms found</td></tr>
            ) : filtered.map((r: any) => (
              <tr key={r.id}>
                <td><div className="flex items-center gap-2"><BedDouble size={15} className="text-primary-400" /><span className="font-medium text-white">Room {r.roomNumber}</span></div></td>
                <td>{r.type}</td>
                <td className="font-medium text-emerald-400">₱{r.price.toLocaleString()}</td>
                <td className="text-gray-400 max-w-[180px] truncate">{r.amenities.join(', ') || '—'}</td>
                <td><span className={`badge ${STATUS_BADGE[r.status]}`}>{r.status}</span></td>
                <td>
                  <div className="flex items-center gap-2">
                    <button onClick={() => openEdit(r)} className="btn-ghost btn-sm"><Pencil size={14} /></button>
                    <button onClick={() => { if (confirm('Delete room?')) del.mutate(r.id); }} className="btn-danger btn-sm"><Trash2 size={14} /></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Modal */}
      {showModal && (
        <div className="modal-overlay animate-fade-in" onClick={() => setShowModal(false)}>
          <div className="modal p-6 animate-slide-up" onClick={e => e.stopPropagation()}>
            <h2 className="text-lg font-semibold text-white mb-5">{editing ? 'Edit Room' : 'Add New Room'}</h2>
            <form onSubmit={e => { e.preventDefault(); save.mutate(); }} className="space-y-4">
              <div>
                <label className="label">Property</label>
                <select id="room-property" className="input" value={form.propertyId} onChange={e => setForm(f => ({ ...f, propertyId: e.target.value }))} required>
                  {properties.map((p: any) => <option key={p.id} value={p.id}>{p.name}</option>)}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="label">Room Number</label>
                  <input id="room-number" className="input" placeholder="101" value={form.roomNumber} onChange={e => setForm(f => ({ ...f, roomNumber: e.target.value }))} required />
                </div>
                <div>
                  <label className="label">Type</label>
                  <select id="room-type" className="input" value={form.type} onChange={e => setForm(f => ({ ...f, type: e.target.value }))}>
                    {['Single', 'Double', 'Studio', 'Suite'].map(t => <option key={t}>{t}</option>)}
                  </select>
                </div>
              </div>
              <div>
                <label className="label">Monthly Price (₱)</label>
                <input id="room-price" type="number" className="input" placeholder="4500" value={form.price} onChange={e => setForm(f => ({ ...f, price: e.target.value }))} required />
              </div>
              <div>
                <label className="label">Amenities (comma-separated)</label>
                <input id="room-amenities" className="input" placeholder="WiFi, Aircon, Own Bathroom" value={form.amenities} onChange={e => setForm(f => ({ ...f, amenities: e.target.value }))} />
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowModal(false)} className="btn-secondary flex-1 justify-center">Cancel</button>
                <button type="submit" className="btn-primary flex-1 justify-center" disabled={save.isPending}>{save.isPending ? 'Saving…' : 'Save Room'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
