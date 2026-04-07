import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, Megaphone, Trash2 } from 'lucide-react';
import { api } from '../../lib/api';
import toast from 'react-hot-toast';

export default function AnnouncementsPage() {
  const qc = useQueryClient();
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ propertyId: '', title: '', body: '' });

  const { data: announcements = [], isLoading } = useQuery({
    queryKey: ['announcements'],
    queryFn: () => api.get('/announcements').then(r => r.data.data),
  });
  const { data: properties = [] } = useQuery({
    queryKey: ['properties'],
    queryFn: () => api.get('/properties').then(r => r.data.data),
  });

  const save = useMutation({
    mutationFn: () => api.post('/announcements', { ...form, propertyId: form.propertyId || properties[0]?.id }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['announcements'] }); setShowModal(false); toast.success('Announcement posted'); },
    onError: (e: any) => toast.error(e.response?.data?.error ?? 'Error'),
  });
  const del = useMutation({
    mutationFn: (id: string) => api.delete(`/announcements/${id}`),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['announcements'] }); toast.success('Deleted'); },
  });

  return (
    <div>
      <div className="page-header flex items-center justify-between">
        <div>
          <h1 className="page-title">Announcements</h1>
          <p className="page-sub">Broadcast messages to all tenants</p>
        </div>
        <button id="new-announcement-btn" onClick={() => setShowModal(true)} className="btn-primary">
          <Plus size={16} /> New Announcement
        </button>
      </div>

      <div className="space-y-4">
        {isLoading ? <div className="card p-12 text-center text-gray-500">Loading…</div>
          : !announcements.length ? <div className="card p-12 text-center text-gray-500">No announcements yet</div>
          : announcements.map((a: any) => (
            <div key={a.id} className="card p-5">
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-start gap-3">
                  <div className="stat-icon bg-primary-600/20 flex-shrink-0">
                    <Megaphone size={18} className="text-primary-400" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-white">{a.title}</h3>
                    <p className="text-sm text-gray-400 mt-1">{a.body}</p>
                    <p className="text-xs text-gray-500 mt-2">{new Date(a.createdAt).toLocaleString()}</p>
                  </div>
                </div>
                <button onClick={() => { if (confirm('Delete?')) del.mutate(a.id); }} className="btn-danger btn-sm">
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          ))}
      </div>

      {showModal && (
        <div className="modal-overlay animate-fade-in" onClick={() => setShowModal(false)}>
          <div className="modal p-6 animate-slide-up" onClick={e => e.stopPropagation()}>
            <h2 className="text-lg font-semibold text-white mb-5">New Announcement</h2>
            <form onSubmit={e => { e.preventDefault(); save.mutate(); }} className="space-y-4">
              <div>
                <label className="label">Property</label>
                <select id="ann-property" className="input" value={form.propertyId} onChange={e => setForm(f => ({ ...f, propertyId: e.target.value }))}>
                  {properties.map((p: any) => <option key={p.id} value={p.id}>{p.name}</option>)}
                </select>
              </div>
              <div>
                <label className="label">Title</label>
                <input id="ann-title" className="input" placeholder="Water interruption notice…" value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} required />
              </div>
              <div>
                <label className="label">Message</label>
                <textarea id="ann-body" className="input h-28 resize-none" placeholder="Write your announcement here…" value={form.body} onChange={e => setForm(f => ({ ...f, body: e.target.value }))} required />
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowModal(false)} className="btn-secondary flex-1 justify-center">Cancel</button>
                <button type="submit" className="btn-primary flex-1 justify-center" disabled={save.isPending}>{save.isPending ? 'Posting…' : 'Post'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
