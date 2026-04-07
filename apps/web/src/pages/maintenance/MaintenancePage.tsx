import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Wrench } from 'lucide-react';
import { api } from '../../lib/api';
import toast from 'react-hot-toast';

const STATUS_BADGE: Record<string, string> = {
  OPEN: 'badge-red', IN_PROGRESS: 'badge-yellow', RESOLVED: 'badge-green',
};
const STATUSES = ['OPEN', 'IN_PROGRESS', 'RESOLVED'];

export default function MaintenancePage() {
  const qc = useQueryClient();
  const [filter, setFilter] = useState('');

  const { data: requests = [], isLoading } = useQuery({
    queryKey: ['maintenance'],
    queryFn: () => api.get('/maintenance').then(r => r.data.data),
  });

  const updateStatus = useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) => api.patch(`/maintenance/${id}`, { status }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['maintenance'] }); toast.success('Status updated'); },
  });

  const filtered = requests.filter((r: any) => !filter || r.status === filter);

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Maintenance Requests</h1>
        <p className="page-sub">{requests.filter((r: any) => r.status !== 'RESOLVED').length} open requests</p>
      </div>

      <div className="flex gap-2 mb-6">
        {['', ...STATUSES].map(s => (
          <button key={s} onClick={() => setFilter(s)} className={`btn btn-sm ${filter === s ? 'btn-primary' : 'btn-secondary'}`}>
            {s.replace('_', ' ') || 'All'}
          </button>
        ))}
      </div>

      <div className="space-y-4">
        {isLoading ? (
          <div className="card p-12 text-center text-gray-500">Loading…</div>
        ) : !filtered.length ? (
          <div className="card p-12 text-center text-gray-500">No requests found</div>
        ) : filtered.map((r: any) => (
          <div key={r.id} className="card p-5 flex items-start justify-between gap-4">
            <div className="flex items-start gap-4">
              <div className="stat-icon bg-surface-hover flex-shrink-0">
                <Wrench size={18} className="text-primary-400" />
              </div>
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <h3 className="font-semibold text-white">{r.title}</h3>
                  <span className={`badge ${STATUS_BADGE[r.status]}`}>{r.status.replace('_', ' ')}</span>
                </div>
                <p className="text-sm text-gray-400 mb-2">{r.description}</p>
                <p className="text-xs text-gray-500">
                  By {r.tenant?.user?.name ?? 'Unknown'} · Room {r.room?.roomNumber} · {new Date(r.createdAt).toLocaleDateString()}
                </p>
              </div>
            </div>
            <div>
              <select
                value={r.status}
                onChange={e => updateStatus.mutate({ id: r.id, status: e.target.value })}
                className="input text-xs py-1.5 w-36"
              >
                {STATUSES.map(s => <option key={s} value={s}>{s.replace('_', ' ')}</option>)}
              </select>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
