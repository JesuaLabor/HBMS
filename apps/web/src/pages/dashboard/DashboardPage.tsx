import { useQuery } from '@tanstack/react-query';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid,
  LineChart, Line, Legend,
} from 'recharts';
import { BedDouble, Users, CreditCard, Wrench, TrendingUp, AlertCircle } from 'lucide-react';
import { api } from '../../lib/api';
import { useAuthStore } from '../../stores/auth.store';

const StatCard = ({ icon: Icon, label, value, color, sub }: any) => (
  <div className="stat-card">
    <div>
      <p className="text-sm text-gray-400">{label}</p>
      <p className="text-3xl font-bold text-white mt-1">{value}</p>
      {sub && <p className="text-xs text-gray-500 mt-1">{sub}</p>}
    </div>
    <div className={`stat-icon ${color}`}>
      <Icon size={22} className="text-white" />
    </div>
  </div>
);

const monthlyRevenue = [
  { month: 'Jan', revenue: 52000 },
  { month: 'Feb', revenue: 61000 },
  { month: 'Mar', revenue: 58000 },
  { month: 'Apr', revenue: 74000 },
  { month: 'May', revenue: 69000 },
  { month: 'Jun', revenue: 81000 },
];

const occupancyTrend = [
  { month: 'Jan', occupied: 4, available: 3 },
  { month: 'Feb', occupied: 5, available: 2 },
  { month: 'Mar', occupied: 4, available: 3 },
  { month: 'Apr', occupied: 6, available: 1 },
  { month: 'May', occupied: 5, available: 2 },
  { month: 'Jun', occupied: 6, available: 1 },
];

const tooltipStyle = { background: '#1a1d27', border: '1px solid #262b3d', borderRadius: 12, color: '#fff' };

export default function DashboardPage() {
  const { user } = useAuthStore();

  const { data: rooms }    = useQuery({ queryKey: ['rooms'],    queryFn: () => api.get('/rooms').then(r => r.data.data) });
  const { data: tenants }  = useQuery({ queryKey: ['tenants'],  queryFn: () => api.get('/tenants').then(r => r.data.data) });
  const { data: payments } = useQuery({ queryKey: ['payments/summary'], queryFn: () => api.get('/payments/summary').then(r => r.data.data) });
  const { data: maintenance } = useQuery({ queryKey: ['maintenance'], queryFn: () => api.get('/maintenance').then(r => r.data.data) });

  const occupied   = rooms?.filter((r: any) => r.status === 'OCCUPIED').length ?? 0;
  const totalRooms = rooms?.length ?? 0;
  const occupancyPct = totalRooms ? Math.round((occupied / totalRooms) * 100) : 0;
  const openRequests = maintenance?.filter((m: any) => m.status !== 'RESOLVED').length ?? 0;

  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">{greeting}, {user?.name?.split(' ')[0]} 👋</h1>
        <p className="page-sub">Here's what's happening at your properties today.</p>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5 mb-8">
        <StatCard icon={TrendingUp} label="Monthly Revenue"  value={`₱${(payments?.monthlyRevenue ?? 0).toLocaleString()}`} color="bg-primary-600"  sub={`₱${(payments?.totalRevenue ?? 0).toLocaleString()} lifetime total`} />
        <StatCard icon={BedDouble}  label="Occupancy Rate"   value={`${occupancyPct}%`}                                     color="bg-emerald-600" sub={`${occupied} of ${totalRooms} rooms occupied`} />
        <StatCard icon={CreditCard} label="Pending Payments" value={payments?.pendingCount ?? 0}                            color="bg-amber-600"   sub={`${payments?.overdueCount ?? 0} overdue`} />
        <StatCard icon={Wrench}     label="Open Requests"    value={openRequests}                                           color="bg-red-600"     sub="Maintenance requests" />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 mb-6">
        {/* Revenue Chart */}
        <div className="card p-6">
          <h2 className="font-semibold text-white mb-5">Monthly Revenue</h2>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={monthlyRevenue} barSize={28}>
              <CartesianGrid strokeDasharray="3 3" stroke="#262b3d" vertical={false} />
              <XAxis dataKey="month" tick={{ fill: '#9ca3af', fontSize: 12 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: '#9ca3af', fontSize: 12 }} axisLine={false} tickLine={false}
                tickFormatter={(v) => `₱${(v / 1000).toFixed(0)}k`} />
              <Tooltip contentStyle={tooltipStyle} formatter={(v: number) => [`₱${v.toLocaleString()}`, 'Revenue']} />
              <Bar dataKey="revenue" fill="#6366f1" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Occupancy Trend */}
        <div className="card p-6">
          <h2 className="font-semibold text-white mb-5">Occupancy Trend</h2>
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={occupancyTrend}>
              <CartesianGrid strokeDasharray="3 3" stroke="#262b3d" vertical={false} />
              <XAxis dataKey="month" tick={{ fill: '#9ca3af', fontSize: 12 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: '#9ca3af', fontSize: 12 }} axisLine={false} tickLine={false} allowDecimals={false} />
              <Tooltip contentStyle={tooltipStyle} />
              <Legend wrapperStyle={{ fontSize: 12, color: '#9ca3af' }} />
              <Line type="monotone" dataKey="occupied"  stroke="#6366f1" strokeWidth={2} dot={{ fill: '#6366f1', r: 4 }} />
              <Line type="monotone" dataKey="available" stroke="#10b981" strokeWidth={2} dot={{ fill: '#10b981', r: 4 }} strokeDasharray="5 5" />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Recent Tenants + Quick Actions */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Recent Tenants */}
        <div className="card p-6 xl:col-span-2">
          <h2 className="font-semibold text-white mb-4">Active Tenants</h2>
          <div className="space-y-3">
            {tenants?.filter((t: any) => t.status === 'ACTIVE').slice(0, 6).map((t: any) => (
              <div key={t.id} className="flex items-center gap-3 py-2 border-b border-surface-border/50 last:border-0">
                <div className="w-8 h-8 rounded-full bg-primary-600 flex items-center justify-center text-xs font-bold flex-shrink-0 overflow-hidden">
                  {t.user?.profilePhoto
                    ? <img src={t.user.profilePhoto} className="w-8 h-8 object-cover" alt="" />
                    : t.user?.name?.charAt(0).toUpperCase()}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-white truncate">{t.user?.name}</p>
                  <p className="text-xs text-gray-500">Room {t.room?.roomNumber} · ₱{t.room?.price?.toLocaleString()}/mo</p>
                </div>
                <span className="badge badge-green text-xs">Active</span>
              </div>
            ))}
            {!tenants?.filter((t: any) => t.status === 'ACTIVE').length && (
              <p className="text-sm text-gray-500 text-center py-6">No active tenants yet</p>
            )}
          </div>
        </div>

        {/* Quick Stats */}
        <div className="card p-6">
          <h2 className="font-semibold text-white mb-4">Room Status</h2>
          <div className="space-y-3">
            {[
              { label: 'Available',   count: rooms?.filter((r: any) => r.status === 'AVAILABLE').length ?? 0,   color: 'bg-emerald-500' },
              { label: 'Occupied',    count: rooms?.filter((r: any) => r.status === 'OCCUPIED').length ?? 0,    color: 'bg-primary-500' },
              { label: 'Maintenance', count: rooms?.filter((r: any) => r.status === 'MAINTENANCE').length ?? 0, color: 'bg-amber-500'   },
            ].map(({ label, count, color }) => (
              <div key={label}>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-gray-400">{label}</span>
                  <span className="text-white font-medium">{count}</span>
                </div>
                <div className="h-2 bg-surface-border rounded-full overflow-hidden">
                  <div className={`h-full ${color} rounded-full transition-all`}
                    style={{ width: totalRooms ? `${(count / totalRooms) * 100}%` : '0%' }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Maintenance Alert Banner */}
      {openRequests > 0 && (
        <div className="mt-6 card p-4 flex items-start gap-3 border-amber-500/30 bg-amber-500/5">
          <AlertCircle size={18} className="text-amber-400 flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-medium text-amber-300">
              {openRequests} open maintenance request{openRequests > 1 ? 's' : ''} need{openRequests === 1 ? 's' : ''} attention
            </p>
            <p className="text-xs text-gray-400 mt-0.5">
              <a href="/maintenance" className="text-primary-400 hover:underline">View all requests →</a>
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
