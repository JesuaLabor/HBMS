import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, BedDouble, Users, CreditCard,
  Wrench, Megaphone, MessageSquare, Settings, LogOut, Building2,
  Calendar, PieChart
} from 'lucide-react';
import { useAuthStore } from '../stores/auth.store';
import toast from 'react-hot-toast';

const nav = [
  { to: '/dashboard',     icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/properties',    icon: Building2,        label: 'Properties' },
  { to: '/rooms',         icon: BedDouble,        label: 'Rooms' },
  { to: '/rooms/calendar', icon: Calendar,         label: 'Calendar' },
  { to: '/tenants',       icon: Users,            label: 'Tenants' },
  { to: '/finance',       icon: PieChart,         label: 'Finance' },
  { to: '/payments',      icon: CreditCard,       label: 'Payments' },
  { to: '/maintenance',   icon: Wrench,           label: 'Maintenance' },
  { to: '/announcements', icon: Megaphone,        label: 'Announcements' },
  { to: '/messages',      icon: MessageSquare,    label: 'Messages' },
  { to: '/settings',      icon: Settings,         label: 'Settings' },
];

export default function Sidebar() {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    toast.success('Logged out');
    navigate('/login');
  };

  return (
    <aside className="w-64 bg-surface-card border-r border-surface-border flex flex-col h-screen sticky top-0">
      {/* Logo */}
      <div className="px-5 py-5 border-b border-surface-border">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 bg-primary-600 rounded-xl flex items-center justify-center shadow-glow">
            <Building2 size={18} className="text-white" />
          </div>
          <div>
            <p className="font-bold text-white text-sm leading-none">HBMS</p>
            <p className="text-[11px] text-gray-500 mt-0.5">Boarding House Manager</p>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 p-3 space-y-0.5 overflow-y-auto">
        {nav.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
          >
            <Icon size={17} />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>

      {/* User + Logout */}
      <div className="p-3 border-t border-surface-border">
        <div className="flex items-center gap-3 px-3 py-2 mb-1">
          <div className="w-8 h-8 rounded-full bg-primary-600 flex items-center justify-center text-xs font-bold flex-shrink-0">
            {user?.profilePhoto
              ? <img src={user.profilePhoto} alt="" className="w-8 h-8 rounded-full object-cover" />
              : user?.name?.charAt(0).toUpperCase()}
          </div>
          <div className="min-w-0">
            <p className="text-sm font-medium text-white truncate">{user?.name}</p>
            <p className="text-[11px] text-gray-500 truncate capitalize">{user?.role?.toLowerCase()}</p>
          </div>
        </div>
        <button onClick={handleLogout} className="nav-link w-full text-red-400 hover:text-red-300 hover:bg-red-500/10">
          <LogOut size={17} />
          <span>Logout</span>
        </button>
      </div>
    </aside>
  );
}
