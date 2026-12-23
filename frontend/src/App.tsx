import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { ProtectedRoute } from './components/layout/ProtectedRoute';
import { Login } from './pages/Login';
import { AdminLogin } from './pages/AdminLogin';
import { Signup } from './pages/Signup';
import { StudentDashboard } from './pages/StudentDashboard';
import { StaffDashboard } from './pages/StaffDashboard';
import { MySessions } from './pages/MySessions';
import { AdminDashboard } from './pages/AdminDashboard';
import { Loader2 } from 'lucide-react';

function AppRoutes() {
  const { token, isAdmin, isStaff, isInitialized } = useAuth();

  if (!isInitialized) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-[#0a0a0a] transition-colors duration-300">
        <Loader2 className="animate-spin text-brand-600" size={32} />
      </div>
    );
  }

  const defaultHome = isAdmin ? '/admin' : isStaff ? '/staff' : '/';

  return (
    <Routes>
      <Route path="/login" element={token ? <Navigate to={defaultHome} replace /> : <Login />} />
      <Route path="/admin-login" element={token ? <Navigate to={defaultHome} replace /> : <AdminLogin />} />
      <Route path="/signup" element={token ? <Navigate to={defaultHome} replace /> : <Signup />} />
      <Route path="/register" element={<Navigate to="/signup" replace />} />
      
      <Route element={<ProtectedRoute />}>
        <Route path="/" element={<StudentDashboard />} />
        <Route path="/sessions" element={<MySessions />} />
      </Route>

      <Route element={<ProtectedRoute requireStaff />}>
        <Route path="/staff" element={<StaffDashboard />} />
      </Route>

      <Route element={<ProtectedRoute requireAdmin />}>
        <Route path="/admin" element={<AdminDashboard />} />
      </Route>

      <Route path="*" element={<Navigate to={defaultHome} replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <ThemeProvider defaultTheme="system" storageKey="lab-provedio-theme">
      <AuthProvider>
        <Router>
          <AppRoutes />
        </Router>
      </AuthProvider>
    </ThemeProvider>
  );
}
