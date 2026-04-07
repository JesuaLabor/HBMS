import { useState } from 'react';
import { 
  format, startOfMonth, endOfMonth, 
  startOfWeek, endOfWeek, eachDayOfInterval, 
  isSameMonth, isSameDay, addMonths, subMonths,
  isToday
} from 'date-fns';
import { 
  ChevronLeft, ChevronRight, 
  Calendar as CalendarIcon, 
  Info, AlertCircle, CheckCircle2 
} from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { api } from '../../lib/api';

export default function RoomCalendarPage() {
  const [currentDate, setCurrentDate] = useState(new Date());

  const { data: properties = [] } = useQuery({
    queryKey: ['properties/full'],
    queryFn: () => api.get('/properties').then(r => r.data.data),
  });

  const monthStart = startOfMonth(currentDate);
  const monthEnd = endOfMonth(monthStart);
  const startDate = startOfWeek(monthStart);
  const endDate = endOfWeek(monthEnd);
  const calendarDays = eachDayOfInterval({ start: startDate, end: endDate });

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8">
      {/* Header with Navigation */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6 bg-slate-900 border border-slate-800 p-8 rounded-3xl">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-indigo-500/10 rounded-2xl text-indigo-400">
            <CalendarIcon size={24} />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white uppercase tracking-tight">{format(currentDate, 'MMMM yyyy')}</h1>
            <p className="text-slate-500 text-sm">Room availability and lease occupancy overview</p>
          </div>
        </div>
        <div className="flex items-center bg-slate-950 p-1.5 rounded-2xl border border-slate-800">
          <button onClick={() => setCurrentDate(subMonths(currentDate, 1))} className="p-2.5 hover:bg-slate-800 rounded-xl text-slate-400 transition-all"><ChevronLeft size={20} /></button>
          <button onClick={() => setCurrentDate(new Date())} className="px-5 py-2.5 hover:bg-slate-800 rounded-xl text-sm font-bold text-white transition-all">Today</button>
          <button onClick={() => setCurrentDate(addMonths(currentDate, 1))} className="p-2.5 hover:bg-slate-800 rounded-xl text-slate-400 transition-all"><ChevronRight size={20} /></button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Calendar Grid */}
        <div className="lg:col-span-3">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden shadow-2xl">
            {/* Weekday Labels */}
            <div className="grid grid-cols-7 border-b border-slate-800 bg-slate-950/50">
              {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => (
                <div key={day} className="py-4 text-center text-[10px] uppercase font-black tracking-widest text-slate-600 border-r border-slate-800 last:border-0">{day}</div>
              ))}
            </div>

            {/* Days Grid */}
            <div className="grid grid-cols-7">
              {calendarDays.map((day, idx) => {
                const isCurrentMonth = isSameMonth(day, monthStart);
                const isDayToday = isToday(day);

                return (
                  <div 
                    key={idx} 
                    className={`min-h-32 sm:min-h-40 p-4 border-r border-b border-slate-800 last:border-r-0 relative transition-all group hover:bg-slate-800/10 ${!isCurrentMonth ? 'bg-slate-950/30' : ''}`}
                  >
                    <span className={`text-sm font-bold transition-all ${isCurrentMonth ? 'text-white' : 'text-slate-700'} ${isDayToday ? 'w-8 h-8 flex items-center justify-center bg-indigo-600 text-white rounded-lg shadow-lg shadow-indigo-500/20' : ''}`}>
                      {format(day, 'd')}
                    </span>

                    <div className="mt-4 space-y-1.5 overflow-hidden">
                      {/* Mock events/occupancy indicators */}
                      {idx % 5 === 0 && (
                        <div className="bg-emerald-500/10 border border-emerald-500/20 py-1.5 px-2 rounded-lg flex items-center gap-1.5 truncate group/event">
                          <CheckCircle2 size={10} className="text-emerald-500 shrink-0" />
                          <span className="text-[10px] font-bold text-emerald-400 uppercase tracking-tight">Room 101: Move-in</span>
                        </div>
                      )}
                      {idx % 8 === 0 && (
                        <div className="bg-rose-500/10 border border-rose-500/20 py-1.5 px-2 rounded-lg flex items-center gap-1.5 truncate">
                          <AlertCircle size={10} className="text-rose-500 shrink-0" />
                          <span className="text-[10px] font-bold text-rose-400 uppercase tracking-tight">Room 204: Expiring</span>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Sidebar Info */}
        <div className="space-y-6">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6">
            <h3 className="text-sm font-bold text-white mb-6 uppercase tracking-widest text-slate-500">Legend</h3>
            <div className="space-y-5">
              <div className="flex items-center gap-4">
                <div className="w-4 h-4 rounded-md bg-indigo-600" />
                <span className="text-xs font-medium text-slate-400">Current Day</span>
              </div>
              <div className="flex items-center gap-4">
                <div className="w-4 h-4 rounded-md bg-emerald-500/20 border border-emerald-500/30" />
                <span className="text-xs font-medium text-slate-400">New Leases / Move-ins</span>
              </div>
              <div className="flex items-center gap-4">
                <div className="w-4 h-4 rounded-md bg-rose-500/20 border border-rose-500/30" />
                <span className="text-xs font-medium text-slate-400">Expiring Leases</span>
              </div>
              <div className="flex items-center gap-4">
                <div className="w-4 h-4 rounded-md bg-slate-950 border border-slate-800" />
                <span className="text-xs font-medium text-slate-400">Outside Current Month</span>
              </div>
            </div>
          </div>

          <div className="bg-indigo-600 rounded-3xl p-8 relative overflow-hidden group shadow-2xl shadow-indigo-600/20">
            <div className="relative z-10 space-y-4">
               <Info className="text-white/50" />
               <h3 className="text-xl font-bold text-white leading-tight">Upcoming Vacancies</h3>
               <p className="text-indigo-100 text-xs leading-relaxed opacity-80">There are <span className="font-bold underline">3 rooms</span> set to become available next month. Ready to open discovery?</p>
               <button className="bg-white text-indigo-600 w-full py-3 rounded-2xl text-xs font-black uppercase tracking-wider hover:scale-[1.02] active:scale-[0.98] transition-all">Broadcast discovery</button>
            </div>
            <div className="absolute -bottom-6 -right-6 w-32 h-32 bg-white/5 rounded-full blur-2xl group-hover:bg-white/10 transition-all"/>
          </div>
        </div>
      </div>
    </div>
  );
}
