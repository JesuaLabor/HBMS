import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Wrench, ImageIcon, X, ChevronDown } from 'lucide-react';
import { api } from '../../lib/api';
import toast from 'react-hot-toast';

const STATUS_BADGE: Record<string, string> = {
  OPEN: 'badge-red', IN_PROGRESS: 'badge-yellow', RESOLVED: 'badge-green',
};
const STATUSES = ['OPEN', 'IN_PROGRESS', 'RESOLVED'];

export default function MaintenancePage() {
  const qc = useQueryClient();
  const [filter, setFilter] = useState('');
  const [expanded, setExpanded] = useState<string | null>(null);
  const [noteModal, setNoteModal] = useState<any>(null);
  const [noteForm, setNoteForm] = useState({ resolutionNote: '', cost: '', assignedTo: '' });
  const [lightbox, setLightbox] = useState<string | null>(null);

  const { data: requests = [], isLoading } = useQuery({
    queryKey: ['maintenance'],
    queryFn: () => api.get('/maintenance').then(r => r.data.data),
  });

  const updateStatus = useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) =>
      api.patch(`/maintenance/${id}`, { status }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['maintenance'] }); toast.success('Status updated'); },
  });

  const saveNote = useMutation({
    mutationFn: () => api.patch(`/maintenance/${noteModal.id}`, {
      resolutionNote: noteForm.resolutionNote,
      cost: noteForm.cost ? parseFloat(noteForm.cost) : undefined,
      assignedTo: noteForm.assignedTo || undefined,
    }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['maintenance'] });
      setNoteModal(null);
      toast.success('Notes saved');
    },
  });

  const filtered = requests.filter((r: any) => !filter || r.status === filter);

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Maintenance Requests</h1>
        <p className="page-sub">{requests.filter((r: any) => r.status !== 'RESOLVED').length} open requests</p>
      </div>

      {/* Filters */}
      <div className="flex gap-2 mb-6">
        {['', ...STATUSES].map(s => (
          <button key={s} onClick={() => setFilter(s)}
            className={`btn btn-sm ${filter === s ? 'btn-primary' : 'btn-secondary'}`}>
            {s.replace('_', ' ') || 'All'}
          </button>
        ))}
      </div>

      <div className="space-y-4">
        {isLoading ? (
          <div className="card p-12 text-center text-gray-500">Loading…</div>
        ) : !filtered.length ? (
          <div className="card p-12 text-center text-gray-500">
            <Wrench size={32} className="mx-auto mb-2 opacity-30" />
            <p>No requests found</p>
          </div>
        ) : filtered.map((r: any) => (
          <div key={r.id} className="card overflow-hidden">
            {/* Header */}
            <div className="p-5 flex items-start justify-between gap-4">
              <div className="flex items-start gap-4 flex-1 min-w-0">
                <div className="stat-icon bg-surface-hover flex-shrink-0">
                  <Wrench size={18} className="text-primary-400" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 flex-wrap mb-1">
                    <h3 className="font-semibold text-white">{r.title}</h3>
                    <span className={`badge ${STATUS_BADGE[r.status]}`}>{r.status.replace('_', ' ')}</span>
                  </div>
                  <p className="text-sm text-gray-400 mb-2">{r.description}</p>
                  <p className="text-xs text-gray-500">
                    By <span className="text-gray-400">{r.tenant?.user?.name ?? 'Unknown'}</span>
                    {' · '} Room {r.room?.roomNumber}
                    {' · '} {new Date(r.createdAt).toLocaleDateString()}
                    {r.assignedTo && <span className="text-primary-400"> · Assigned: {r.assignedTo}</span>}
                    {r.cost && <span className="text-emerald-400"> · ₱{r.cost.toLocaleString()}</span>}
                  </p>
                  {r.resolutionNote && (
                    <p className="text-xs text-emerald-400 mt-1 italic">Note: {r.resolutionNote}</p>
                  )}
                </div>
              </div>
              {/* Actions */}
              <div className="flex items-center gap-2 flex-shrink-0">
                <select
                  value={r.status}
                  onChange={e => updateStatus.mutate({ id: r.id, status: e.target.value })}
                  className="input text-xs py-1.5 w-36"
                >
                  {STATUSES.map(s => <option key={s} value={s}>{s.replace('_', ' ')}</option>)}
                </select>
                <button
                  onClick={() => { setNoteModal(r); setNoteForm({ resolutionNote: r.resolutionNote ?? '', cost: r.cost ? String(r.cost) : '', assignedTo: r.assignedTo ?? '' }); }}
                  className="btn-secondary btn-sm whitespace-nowrap">
                  Add Note
                </button>
                {r.photos?.length > 0 && (
                  <button onClick={() => setExpanded(expanded === r.id ? null : r.id)}
                    className="btn-ghost btn-sm gap-1">
                    <ImageIcon size={14} />
                    <ChevronDown size={13} className={`transition-transform ${expanded === r.id ? 'rotate-180' : ''}`} />
                  </button>
                )}
              </div>
            </div>

            {/* Photo gallery */}
            {expanded === r.id && r.photos?.length > 0 && (
              <div className="border-t border-surface-border p-4 bg-surface">
                <p className="text-xs text-gray-400 mb-3 uppercase tracking-wide font-semibold">Attached Photos</p>
                <div className="flex flex-wrap gap-3">
                  {r.photos.map((url: string, i: number) => (
                    <button key={i} onClick={() => setLightbox(url)}
                      className="w-24 h-24 rounded-xl overflow-hidden border border-surface-border hover:border-primary-500/50 transition-colors">
                      <img src={url} alt={`Photo ${i + 1}`} className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Notes / Assignment Modal */}
      {noteModal && (
        <div className="modal-overlay animate-fade-in" onClick={() => setNoteModal(null)}>
          <div className="modal p-6 animate-slide-up" onClick={e => e.stopPropagation()}>
            <h2 className="text-lg font-semibold text-white mb-1">Update Request Details</h2>
            <p className="text-sm text-gray-400 mb-5">{noteModal.title}</p>
            <form onSubmit={e => { e.preventDefault(); saveNote.mutate(); }} className="space-y-4">
              <div>
                <label className="label">Assign To (staff name or email)</label>
                <input id="maint-assign" className="input" placeholder="e.g. John the Plumber"
                  value={noteForm.assignedTo} onChange={e => setNoteForm(f => ({ ...f, assignedTo: e.target.value }))} />
              </div>
              <div>
                <label className="label">Resolution Note</label>
                <textarea id="maint-note" className="input h-24 resize-none" placeholder="What was done to resolve the issue…"
                  value={noteForm.resolutionNote} onChange={e => setNoteForm(f => ({ ...f, resolutionNote: e.target.value }))} />
              </div>
              <div>
                <label className="label">Cost (₱)</label>
                <input id="maint-cost" type="number" className="input" placeholder="0"
                  value={noteForm.cost} onChange={e => setNoteForm(f => ({ ...f, cost: e.target.value }))} />
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setNoteModal(null)} className="btn-secondary flex-1 justify-center">Cancel</button>
                <button type="submit" className="btn-primary flex-1 justify-center" disabled={saveNote.isPending}>
                  {saveNote.isPending ? 'Saving…' : 'Save'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Lightbox */}
      {lightbox && (
        <div className="modal-overlay animate-fade-in" onClick={() => setLightbox(null)}>
          <div className="relative max-w-3xl w-full">
            <button onClick={() => setLightbox(null)}
              className="absolute -top-10 right-0 btn-ghost text-white">
              <X size={20} />
            </button>
            <img src={lightbox} alt="Full view" className="w-full rounded-2xl" />
          </div>
        </div>
      )}
    </div>
  );
}
