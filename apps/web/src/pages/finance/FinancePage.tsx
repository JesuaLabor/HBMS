import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { 
  DollarSign, TrendingUp, TrendingDown,
  ArrowUpRight, ArrowDownRight, 
  Download, FileSpreadsheet, FileText,
  Plus, Calendar, MoreHorizontal,
  ChevronRight, Filter
} from 'lucide-react';
import { api } from '../../lib/api';

export default function FinancePage() {
  const [filter, setFilter] = useState('ALL');

  const { data: summary } = useQuery({
    queryKey: ['payments/summary'],
    queryFn: () => api.get('/payments/summary').then(r => r.data.data),
  });

  return (
    <div className="p-8 max-w-6xl mx-auto space-y-8">
      {/* Financial Overview Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-slate-900 border border-slate-800 p-6 rounded-3xl relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:scale-110 transition-transform">
            <DollarSign size={80} className="text-emerald-500" />
          </div>
          <div className="p-3 bg-emerald-500/10 rounded-2xl w-fit mb-4">
            <DollarSign size={20} className="text-emerald-500" />
          </div>
          <p className="text-slate-500 text-xs font-bold uppercase tracking-wider mb-2">Monthly Revenue</p>
          <div className="flex items-baseline gap-2">
            <h3 className="text-2xl font-bold text-white">₱{summary?.monthlyRevenue?.toLocaleString() || '142.5k'}</h3>
            <span className="text-emerald-400 text-xs font-bold flex items-center gap-0.5"><ArrowUpRight size={14} /> 12%</span>
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 p-6 rounded-3xl relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:scale-110 transition-transform">
            <TrendingDown size={80} className="text-rose-500" />
          </div>
          <div className="p-3 bg-rose-500/10 rounded-2xl w-fit mb-4">
            <TrendingDown size={20} className="text-rose-500" />
          </div>
          <p className="text-slate-500 text-xs font-bold uppercase tracking-wider mb-2">Monthly Expenses</p>
          <div className="flex items-baseline gap-2">
            <h3 className="text-2xl font-bold text-white">₱12,450</h3>
            <span className="text-rose-400 text-xs font-bold flex items-center gap-0.5"><ArrowDownRight size={14} /> 4%</span>
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 p-6 rounded-3xl relative overflow-hidden group">
          <p className="text-slate-500 text-xs font-bold uppercase tracking-wider mb-2">Pending Payments</p>
          <h3 className="text-2xl font-bold text-amber-500">₱{((summary?.pendingCount || 0) * 4500).toLocaleString()}</h3>
          <p className="text-[10px] text-slate-500 mt-2 font-medium">From {summary?.pendingCount || 4} tenants</p>
        </div>

        <div className="bg-slate-900 border border-indigo-500/20 p-6 rounded-3xl relative overflow-hidden group bg-indigo-600/5">
          <p className="text-slate-500 text-xs font-bold uppercase tracking-wider mb-2">Net Profit (MTD)</p>
          <h3 className="text-3xl font-bold text-indigo-400">₱130,050</h3>
          <p className="text-[10px] text-indigo-500/50 mt-2 font-bold select-none cursor-pointer hover:underline flex items-center gap-1">Details <ChevronRight size={10} /></p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Expense List Section */}
        <div className="lg:col-span-2 space-y-6">
          <div className="flex justify-between items-center px-2">
            <h2 className="text-xl font-bold text-white flex items-center gap-3">
              Expenses Thread <span className="text-xs text-slate-500 font-medium bg-slate-900 px-2 py-0.5 rounded-lg">Real-time</span>
            </h2>
            <div className="flex gap-2">
              <button className="p-2.5 bg-slate-900 text-slate-400 hover:text-white rounded-xl border border-slate-800 transition-all"><Filter size={18} /></button>
              <button className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white px-5 py-2.5 rounded-xl font-bold transition-all text-sm shadow-lg shadow-indigo-600/20">
                <Plus size={16} /> Add Expense
              </button>
            </div>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden divide-y divide-slate-800/50 shadow-2xl">
            {[1, 2, 3].map(item => (
              <div key={item} className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 hover:bg-slate-800/20 transition-all group">
                <div className="flex items-center gap-4">
                  <div className="p-3 bg-slate-800 rounded-2xl text-rose-400">
                    <TrendingDown size={20} />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-white group-hover:text-rose-400 transition-colors">Electric Bill - HBMS-01</h4>
                    <div className="flex items-center gap-3 mt-1">
                      <span className="text-[10px] text-slate-500 font-bold uppercase flex items-center gap-1"><Calendar size={10} /> Apr 12, 2024</span>
                      <span className="text-[10px] text-rose-500/70 font-bold uppercase tracking-widest bg-rose-500/5 px-2 py-0.5 rounded-lg border border-rose-500/10">Utilities</span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center justify-between sm:justify-end gap-6">
                  <span className="text-lg font-bold text-white">₱4,250.00</span>
                  <button className="p-2 text-slate-600 hover:text-indigo-400 transition-colors"><MoreHorizontal size={20} /></button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Report Export Section */}
        <div className="space-y-6">
          <h2 className="text-xl font-bold text-white px-2">Reports & Exports</h2>
          
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-8 space-y-6 flex flex-col items-center text-center">
            <div className="w-20 h-20 bg-indigo-500/10 rounded-full flex items-center justify-center mb-2 shadow-inner border border-indigo-500/10">
              <Download size={32} className="text-indigo-500" />
            </div>
            <div className="space-y-2">
              <h3 className="text-lg font-bold text-white">Download Financial Summary</h3>
              <p className="text-sm text-slate-500 leading-relaxed">Generate detailed P&L reports, tenant payment records, and property expense breakdowns.</p>
            </div>
            
            <div className="grid grid-cols-2 gap-3 w-full">
              <button className="flex items-center justify-center gap-2 bg-slate-800 hover:bg-slate-700 text-white p-4 rounded-2xl transition-all border border-slate-700/50 group">
                <FileSpreadsheet size={20} className="text-emerald-500 group-hover:scale-110 transition-transform" />
                <div className="text-left"><p className="text-[10px] font-bold text-slate-500 uppercase">Excel</p><p className="text-xs font-bold">.XLSX</p></div>
              </button>
              <button className="flex items-center justify-center gap-2 bg-slate-800 hover:bg-slate-700 text-white p-4 rounded-2xl transition-all border border-slate-700/50 group">
                <FileText size={20} className="text-rose-500 group-hover:scale-110 transition-transform" />
                <div className="text-left"><p className="text-[10px] font-bold text-slate-500 uppercase">Acrobat</p><p className="text-xs font-bold">.PDF</p></div>
              </button>
            </div>

            <div className="pt-4 w-full">
              <label className="text-[10px] text-slate-600 font-bold uppercase tracking-widest block text-left mb-3">Include Data Points:</label>
              <div className="space-y-2">
                <label className="flex items-center gap-3 p-3 rounded-xl hover:bg-slate-950 transition-colors cursor-pointer group">
                  <input type="checkbox" className="w-4 h-4 rounded border-slate-800 bg-slate-900 text-indigo-600 focus:ring-indigo-500/20" checked readOnly/>
                  <span className="text-xs text-slate-400 font-medium group-hover:text-indigo-400 transition-colors">Individual Tenant Statements</span>
                </label>
                <label className="flex items-center gap-3 p-3 rounded-xl hover:bg-slate-950 transition-colors cursor-pointer group">
                   <input type="checkbox" className="w-4 h-4 rounded border-slate-800 bg-slate-900 text-indigo-600 focus:ring-indigo-500/20" checked readOnly/>
                  <span className="text-xs text-slate-400 font-medium group-hover:text-indigo-400 transition-colors">Expense Categorization</span>
                </label>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
