import { useQuery } from '@tanstack/react-query';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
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

// Mock monthly chart data (V2: fetch from API)
const chartData = [
  { month: 'Jan', revenue: 52000 },
  { month: 'Feb', revenue: 61000 },
  { month: 'Mar', revenue: 58000 },
  { month: 'Apr', revenue: 74000 },
  { month: 'May', revenue: 69000 },
  { month: 'Jun', revenue: 81000 },
];

export default function DashboardPage() {
  const { user } = useAuthStore();

  const { data: rooms }    = useQuery({ queryKey: ['rooms'],    queryFn: () => api.get('/rooms').then(r => r.data.data) });
  const { data: tenants }  = useQuery({ queryKey: ['tenants'],  queryFn: () => api.get('/tenants').then(r => r.data.data) });
  const { data: payments } = useQuery({ queryKey: ['payments/summary'], queryFn: () => api.get('/payments/summary').then(r => r.data.data) });
  const { data: maintenance } = useQuery({ queryKey: ['maintenance'], queryFn: () => api.get('/maintenance').then(r => r.data.data) });

  const occupied  = rooms?.filter((r: any) => r.status === 'OCCUPIED').length ?? 0;
  const totalRooms = rooms?.length ?? 0;
  const occupancyPct = totalRooms ? Math.round((occupied / totalRooms) * 100) : 0;
  const openRequests = maintenance?.filter((m: any) => m.status !== 'RESOLVED').length ?? 0;

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Good evening, {user?.name?.split(' ')[0]} 👋</h1>
        <p className="page-sub">Here's what's happening at your properties today.</p>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5 mb-8">
        <StatCard icon={TrendingUp}  label="Monthly Revenue"  value={`₱${(payments?.monthlyRevenue ?? 0).toLocaleString()}`} color="bg-primary-600"    sub={`₱${(payments?.totalRevenue ?? 0).toLocaleString()} total revenue`} />
        <StatCard icon={BedDouble}   label="Occupancy Rate"   value={`${occupancyPct}%`}                                     color="bg-emerald-600"  sub={`${occupied} of ${totalRooms} rooms occupied`} />
        <StatCard icon={CreditCard}  label="Pending Payments" value={payments?.pendingCount ?? 0}                            color="bg-amber-600"    sub={`${payments?.overdueCount ?? 0} overdue`} />
        <StatCard icon={Wrench}      label="Open Requests"    value={openRequests}                                           color="bg-red-600"      sub="Maintenance requests" />
      </div>

      {/* Chart + Recent Activity */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Revenue Chart */}
        <div className="card p-6 xl:col-span-2">
          <h2 className="font-semibold text-white mb-5">Revenue Overview</h2>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={chartData} barSize={28}>
              <CartesianGrid strokeDasharray="3 3" stroke="#262b3d" vertical={false} />
              <XAxis dataKey="month" tick={{ fill: '#9ca3af', fontSize: 12 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: '#9ca3af', fontSize: 12 }} axisLine={false} tickLine={false}
                tickFormatter={(v) => `₱${(v/1000).toFixed(0)}k`} />
              <Tooltip
                contentStyle={{ background: '#1a1d27', border: '1px solid #262b3d', borderRadius: 12, color: '#fff' }}
                formatter={(v: number) => [`₱${v.toLocaleString()}`, 'Revenue']}
              />
              <Bar dataKey="revenue" fill="#6366f1" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Recent Tenants */}
        <div className="card p-6">
          <h2 className="font-semibold text-white mb-4">Recent Tenants</h2>
          <div className="space-y-3">
            {tenants?.slice(0, 5).map((t: any) => (
              <div key={t.id} className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-primary-600 flex items-center justify-center text-xs font-bold flex-shrink-0">
                  {t.user?.profilePhoto
                    ? <img src={t.user.profilePhoto} className="w-8 h-8 rounded-full object-cover" alt="" />
                    : t.user?.name?.charAt(0).toUpperCase()}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-white truncate">{t.user?.name}</p>
                  <p className="text-xs text-gray-500">Room {t.room?.roomNumber}</p>
                </div>
                <span className={`badge ${t.status === 'ACTIVE' ? 'badge-green' : 'badge-yellow'}`}>{t.status}</span>
              </div>
            ))}
            {!tenants?.length && (
              <p className="text-sm text-gray-500 text-center py-6">No tenants yet</p>
            )}
          </div>
        </div>
      </div>

      {/* Maintenance Alerts */}
      {openRequests > 0 && (
        <div className="mt-6 card p-4 flex items-start gap-3 border-amber-500/30 bg-amber-500/5">
          <AlertCircle size={18} className="text-amber-400 flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-medium text-amber-300">
              {openRequests} open maintenance request{openRequests > 1 ? 's' : ''} need attention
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
