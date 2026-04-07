import { useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { 
  User, Mail, Phone, Calendar, MapPin, 
  CreditCard, FileText, ShieldAlert, History,
  ChevronRight, Download, CheckCircle2, Clock
} from 'lucide-react';
import { api } from '../../lib/api';

export default function TenantDetailPage() {
  const { id } = useParams();

  const { data: tenant, isLoading } = useQuery({
    queryKey: ['tenants', id],
    queryFn: () => api.get(`/tenants/${id}`).then(r => r.data.data),
  });

  if (isLoading) return <div className="p-8 text-slate-400">Loading profile...</div>;
  if (!tenant) return <div className="p-8 text-red-500">Tenant not found.</div>;

  return (
    <div className="p-8 max-w-6xl mx-auto space-y-8">
      {/* Header Profile Section */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-8 flex flex-col md:flex-row gap-8 items-start md:items-center">
        <div className="w-32 h-32 rounded-3xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center overflow-hidden">
          {tenant.user.profilePhoto ? (
            <img src={tenant.user.profilePhoto} alt="" className="w-full h-full object-cover" />
          ) : (
            <User size={48} className="text-indigo-500" />
          )}
        </div>
        <div className="flex-1">
          <h1 className="text-3xl font-bold text-white mb-2">{tenant.user.name}</h1>
          <div className="flex flex-wrap gap-4 text-slate-400">
            <span className="flex items-center gap-2 bg-slate-950 px-3 py-1 rounded-full text-sm border border-slate-800">
              <Mail size={14} className="text-indigo-500" /> {tenant.user.email}
            </span>
            <span className="flex items-center gap-2 bg-slate-950 px-3 py-1 rounded-full text-sm border border-slate-800">
              <Phone size={14} className="text-indigo-500" /> {tenant.phone || "No phone added"}
            </span>
            <span className="flex items-center gap-2 bg-indigo-500/10 text-indigo-400 px-3 py-1 rounded-full text-sm border border-indigo-500/20 font-bold">
              Room {tenant.room?.roomNumber || "N/A"}
            </span>
          </div>
        </div>
        <div className="flex gap-3">
          <button className="bg-slate-800 hover:bg-slate-700 text-white px-5 py-2.5 rounded-xl font-medium transition-all text-sm">Edit profile</button>
          <button className="bg-indigo-600 hover:bg-indigo-500 text-white px-5 py-2.5 rounded-xl font-medium transition-all text-sm shadow-lg shadow-indigo-500/20">Message</button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Lease & Personal Info */}
        <div className="lg:col-span-2 space-y-8">
          {/* Lease Stats */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl">
              <p className="text-slate-500 text-xs font-bold uppercase tracking-wider mb-2">Move-in Date</p>
              <p className="text-xl font-bold text-white">{new Date(tenant.startDate).toLocaleDateString()}</p>
            </div>
            <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl">
              <p className="text-slate-500 text-xs font-bold uppercase tracking-wider mb-2">Lease End</p>
              <p className="text-xl font-bold text-white">{new Date(tenant.endDate).toLocaleDateString()}</p>
            </div>
            <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl">
              <p className="text-slate-500 text-xs font-bold uppercase tracking-wider mb-2">Status</p>
              <p className="text-xl font-bold text-emerald-400">ACTIVE</p>
            </div>
          </div>

          {/* Payment History */}
          <div className="bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden">
            <div className="p-6 border-b border-slate-800 flex justify-between items-center bg-slate-900/50">
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                <History className="text-indigo-400" size={20} /> Payment History
              </h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="bg-slate-950 text-slate-500 text-[10px] uppercase font-bold tracking-widest border-b border-slate-800">
                    <th className="px-6 py-4">Transaction</th>
                    <th className="px-6 py-4">Due Date</th>
                    <th className="px-6 py-4">Amount</th>
                    <th className="px-6 py-4">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800">
                  {tenant.payments?.map((p: any) => (
                    <tr key={p.id} className="hover:bg-slate-800/30 transition-colors">
                      <td className="px-6 py-4">
                        <p className="text-sm font-medium text-white">Monthly Rent</p>
                        <p className="text-xs text-slate-500 capitalize">{p.method.toLowerCase()}</p>
                      </td>
                      <td className="px-6 py-4 text-sm text-slate-400">{new Date(p.dueDate).toLocaleDateString()}</td>
                      <td className="px-6 py-4 text-sm font-bold text-white">₱{p.amount.toLocaleString()}</td>
                      <td className="px-6 py-4">
                        {p.status === 'PAID' ? (
                          <span className="flex items-center gap-1.5 text-emerald-400 text-xs font-bold bg-emerald-500/10 px-2 py-1 rounded-lg border border-emerald-500/20">
                            <CheckCircle2 size={12} /> PAID
                          </span>
                        ) : (
                          <span className="flex items-center gap-1.5 text-amber-400 text-xs font-bold bg-amber-500/10 px-2 py-1 rounded-lg border border-amber-500/20">
                            <Clock size={12} /> PENDING
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Right Column: Requirements & Notes */}
        <div className="space-y-8">
          {/* Documents Section */}
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6">
            <h2 className="text-lg font-bold text-white mb-6 flex items-center gap-2">
              <FileText className="text-indigo-400" size={20} /> Documents
            </h2>
            <div className="space-y-3">
              <div className="bg-slate-950 border border-slate-800 p-4 rounded-2xl flex items-center justify-between group cursor-pointer hover:border-indigo-500/30 transition-all">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-indigo-500/10 rounded-lg text-indigo-400 group-hover:bg-indigo-600 group-hover:text-white transition-all">
                    <FileText size={18} />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-white">Valid ID (Front)</p>
                    <p className="text-[10px] text-slate-500">Uploaded on Mar 12, 2024</p>
                  </div>
                </div>
                <Download size={16} className="text-slate-600 group-hover:text-indigo-400" />
              </div>
              <div className="bg-slate-950 border border-slate-800 p-4 rounded-2xl flex items-center justify-between group cursor-pointer hover:border-indigo-500/30 transition-all">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-indigo-500/10 rounded-lg text-indigo-400 group-hover:bg-indigo-600 group-hover:text-white transition-all">
                    <CreditCard size={18} />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-white">Proof of Enrollment</p>
                    <p className="text-[10px] text-slate-500">Uploaded on Mar 12, 2024</p>
                  </div>
                </div>
                <Download size={16} className="text-slate-600 group-hover:text-indigo-400" />
              </div>
            </div>
          </div>

          {/* Emergency Contact */}
          <div className="bg-slate-900/50 border border-indigo-500/10 rounded-3xl p-6">
            <h2 className="text-lg font-bold text-indigo-400 mb-4 flex items-center gap-2">
              <ShieldAlert size={20} /> Emergency Contact
            </h2>
            <div className="space-y-4">
              <div>
                <p className="text-[10px] text-slate-500 font-bold uppercase mb-1">Contact Name</p>
                <p className="text-sm text-white font-medium">Maria Clara</p>
              </div>
              <div>
                <p className="text-[10px] text-slate-500 font-bold uppercase mb-1">Relationship</p>
                <p className="text-sm text-white font-medium">Mother</p>
              </div>
              <div>
                <p className="text-[10px] text-slate-500 font-bold uppercase mb-1">Phone Number</p>
                <p className="text-sm text-indigo-400 font-bold hover:underline cursor-pointer">+63 923 456 7890</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
