import { Toaster } from 'react-hot-toast';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import Layout from './components/Layout';
import ProtectedRoute from './components/auth/ProtectedRoute';
import RoleProtectedRoute from './components/auth/RoleProtectedRoute';
import { AppProvider } from './context/AppContext';
import { AuthProvider } from './context/AuthContext';
import DailySchedule from './pages/DailySchedule';
import Dashboard from './pages/Dashboard';
import Employees from './pages/Employees';
import Login from './pages/Login';
import Notifications from './pages/Notifications';
import Reports from './pages/Reports';
import Settings from './pages/Settings';
import Signup from './pages/Signup';
import TaskManagement from './pages/TaskManagement';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />

          <Route
            element={
              <ProtectedRoute>
                <AppProvider>
                  <Layout />
                </AppProvider>
              </ProtectedRoute>
            }
          >
            <Route index element={<Dashboard />} />
            <Route path="schedule" element={<DailySchedule />} />
            <Route path="tasks" element={<TaskManagement />} />
            <Route path="employees" element={<Employees />} />
            <Route path="notifications" element={<Notifications />} />

            {/* Admin-only routes */}
            <Route
              path="reports"
              element={
                <RoleProtectedRoute allowedRoles={['admin']} redirectTo="/">
                  <Reports />
                </RoleProtectedRoute>
              }
            />
            <Route
              path="settings"
              element={
                <RoleProtectedRoute allowedRoles={['admin']} redirectTo="/">
                  <Settings />
                </RoleProtectedRoute>
              }
            />

            {/* Employee-specific routes */}
            <Route
              path="my-performance"
              element={
                <RoleProtectedRoute allowedRoles={['employee']} redirectTo="/reports">
                  <Reports />
                </RoleProtectedRoute>
              }
            />
            <Route
              path="personal-settings"
              element={
                <RoleProtectedRoute allowedRoles={['employee']} redirectTo="/settings">
                  <Settings />
                </RoleProtectedRoute>
              }
            />

            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </BrowserRouter>
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 3500,
          style: {
            borderRadius: '12px',
            fontSize: '13px',
            fontWeight: '500',
          },
        }}
      />
    </AuthProvider>
  );
}
