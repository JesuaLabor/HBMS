import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, Building2, Pencil, Trash2, MapPin } from 'lucide-react';
import { api } from '../../lib/api';
import toast from 'react-hot-toast';

export default function PropertiesPage() {
  const qc = useQueryClient();
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<any>(null);
  const [form, setForm] = useState({ name: '', address: '', description: '' });

  const { data: properties = [], isLoading } = useQuery({
    queryKey: ['properties'],
    queryFn: () => api.get('/properties').then(r => r.data.data),
  });

  const save = useMutation({
    mutationFn: () => editing
      ? api.patch(`/properties/${editing.id}`, form)
      : api.post('/properties', form),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['properties'] });
      setShowModal(false);
      toast.success(editing ? 'Property updated' : 'Property created');
    },
    onError: (e: any) => toast.error(e.response?.data?.error ?? 'Error'),
  });

  const del = useMutation({
    mutationFn: (id: string) => api.delete(`/properties/${id}`),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['properties'] }); toast.success('Property deleted'); },
  });

  const openNew = () => {
    setEditing(null);
    setForm({ name: '', address: '', description: '' });
    setShowModal(true);
  };

  const openEdit = (p: any) => {
    setEditing(p);
    setForm({ name: p.name, address: p.address, description: p.description ?? '' });
    setShowModal(true);
  };

  return (
    <div>
      <div className="page-header flex items-center justify-between">
        <div>
          <h1 className="page-title">Properties</h1>
          <p className="page-sub">Manage your boarding houses</p>
        </div>
        <button id="add-property-btn" onClick={openNew} className="btn-primary">
          <Plus size={16} /> Add Property
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        {isLoading ? (
          <div className="card p-12 text-center text-gray-500 col-span-3">Loading…</div>
        ) : !properties.length ? (
          <div className="card p-12 text-center text-gray-500 col-span-3">
            <Building2 size={36} className="mx-auto mb-3 opacity-30" />
            <p>No properties yet. Add your first boarding house!</p>
          </div>
        ) : properties.map((p: any) => (
          <div key={p.id} className="card-hover p-6">
            <div className="flex items-start justify-between mb-4">
              <div className="stat-icon bg-primary-600/20">
                <Building2 size={20} className="text-primary-400" />
              </div>
              <div className="flex gap-2">
                <button onClick={() => openEdit(p)} className="btn-ghost btn-sm"><Pencil size={14} /></button>
                <button onClick={() => { if (confirm('Delete property?')) del.mutate(p.id); }} className="btn-danger btn-sm"><Trash2 size={14} /></button>
              </div>
            </div>
            <h3 className="font-semibold text-white text-lg">{p.name}</h3>
            <div className="flex items-center gap-1.5 text-sm text-gray-400 mt-1 mb-3">
              <MapPin size={13} />
              <span className="truncate">{p.address}</span>
            </div>
            {p.description && (
              <p className="text-sm text-gray-500 line-clamp-2">{p.description}</p>
            )}
            <div className="mt-4 pt-4 border-t border-surface-border flex items-center justify-between text-sm">
              <span className="text-gray-500">{p._count?.rooms ?? 0} rooms</span>
              <span className="text-gray-500">by {p.owner?.name}</span>
            </div>
          </div>
        ))}
      </div>

      {showModal && (
        <div className="modal-overlay animate-fade-in" onClick={() => setShowModal(false)}>
          <div className="modal p-6 animate-slide-up" onClick={e => e.stopPropagation()}>
            <h2 className="text-lg font-semibold text-white mb-5">{editing ? 'Edit Property' : 'Add Property'}</h2>
            <form onSubmit={e => { e.preventDefault(); save.mutate(); }} className="space-y-4">
              <div>
                <label className="label">Property Name</label>
                <input id="prop-name" className="input" placeholder="Santos Boarding House"
                  value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} required />
              </div>
              <div>
                <label className="label">Full Address</label>
                <input id="prop-address" className="input" placeholder="123 Mabini St, Quezon City"
                  value={form.address} onChange={e => setForm(f => ({ ...f, address: e.target.value }))} required />
              </div>
              <div>
                <label className="label">Description (optional)</label>
                <textarea id="prop-desc" className="input h-24 resize-none" placeholder="Near universities, clean and affordable…"
                  value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} />
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowModal(false)} className="btn-secondary flex-1 justify-center">Cancel</button>
                <button type="submit" className="btn-primary flex-1 justify-center" disabled={save.isPending}>
                  {save.isPending ? 'Saving…' : 'Save Property'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
