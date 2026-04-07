import { useQuery } from '@tanstack/react-query';
import { BedDouble, Calendar } from 'lucide-react';
import { api } from '../../lib/api';

const STATUS_BADGE: Record<string, string> = {
  ACTIVE: 'badge-green', PENDING: 'badge-yellow', ENDED: 'badge-gray',
};

export default function TenantsPage() {
  const { data: tenants = [], isLoading } = useQuery({
    queryKey: ['tenants'],
    queryFn: () => api.get('/tenants').then(r => r.data.data),
  });

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Tenants</h1>
        <p className="page-sub">{tenants.length} tenants registered</p>
      </div>

      <div className="table-wrap">
        <table className="table">
          <thead>
            <tr>
              <th>Tenant</th><th>Room</th><th>Lease Period</th><th>Monthly Rent</th><th>Status</th>
            </tr>
          </thead>
          <tbody>
            {isLoading ? (
              <tr><td colSpan={5} className="text-center py-12 text-gray-500">Loading…</td></tr>
            ) : !tenants.length ? (
              <tr><td colSpan={5} className="text-center py-12 text-gray-500">No tenants yet</td></tr>
            ) : tenants.map((t: any) => (
              <tr key={t.id}>
                <td>
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-primary-600 flex items-center justify-center text-xs font-bold flex-shrink-0">
                      {t.user?.profilePhoto
                        ? <img src={t.user.profilePhoto} className="w-8 h-8 rounded-full object-cover" alt="" />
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
                    <span className="text-gray-500">({t.room?.type})</span>
                  </div>
                </td>
                <td>
                  <div className="flex items-center gap-1.5 text-gray-400">
                    <Calendar size={13} />
                    <span className="text-xs">
                      {new Date(t.leaseStart).toLocaleDateString()} – {new Date(t.leaseEnd).toLocaleDateString()}
                    </span>
                  </div>
                </td>
                <td className="font-medium text-emerald-400">₱{t.room?.price?.toLocaleString()}/mo</td>
                <td><span className={`badge ${STATUS_BADGE[t.status]}`}>{t.status}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
