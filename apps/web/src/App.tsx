import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useAuthStore } from './stores/auth.store';

// Layouts
import AppLayout from './layouts/AppLayout';

// Auth Pages
import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';

// Owner/Admin Pages
import DashboardPage from './pages/dashboard/DashboardPage';
import TenantsPage from './pages/tenants/TenantsPage';
import TenantDetailPage from './pages/tenants/TenantDetailPage';
import FinancePage from './pages/finance/FinancePage';
import CalendarPage from './pages/rooms/CalendarPage';
import MaintenancePage from './pages/maintenance/MaintenancePage';
import AnnouncementsPage from './pages/announcements/AnnouncementsPage';
import MessagesPage from './pages/messages/MessagesPage';
import SettingsPage from './pages/settings/SettingsPage';
import PropertiesPage from './pages/properties/PropertiesPage';
import RoomListPage from './pages/rooms/RoomsPage';

const ProtectedRoute = ({ children, roles }: { children: React.ReactNode; roles?: string[] }) => {
  const { user, accessToken } = useAuthStore();
  if (!accessToken || !user) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/dashboard" replace />;
  return <>{children}</>;
};

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public */}
        <Route path="/login"    element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />

        {/* Protected */}
        <Route element={<ProtectedRoute><AppLayout /></ProtectedRoute>}>
          <Route path="/"             element={<Navigate to="/dashboard" replace />} />
          <Route path="/dashboard"    element={<DashboardPage />} />
          <Route path="/tenants" element={<TenantsPage />} />
          <Route path="/tenants/:id" element={<TenantDetailPage />} />
          <Route path="/finance" element={<FinancePage />} />
          <Route path="/rooms/calendar" element={<CalendarPage />} />
          <Route path="/rooms" element={<RoomListPage />} />
          <Route path="/maintenance"  element={<MaintenancePage />} />
          <Route path="/announcements" element={<AnnouncementsPage />} />
          <Route path="/messages"     element={<MessagesPage />} />
          <Route path="/settings"     element={<SettingsPage />} />
          <Route path="/properties"   element={<PropertiesPage />} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
