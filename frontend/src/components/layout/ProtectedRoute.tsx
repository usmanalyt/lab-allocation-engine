import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Navbar } from './Navbar';
import { Loader2 } from 'lucide-react';

interface ProtectedRouteProps {
  requireStaff?: boolean;
  requireAdmin?: boolean;
}

export function ProtectedRoute({ requireStaff = false, requireAdmin = false }: ProtectedRouteProps) {
  const { token, isStaff, isAdmin, isInitialized } = useAuth();

  if (!isInitialized) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-surface-50">
        <Loader2 className="animate-spin text-brand-600" size={32} />
      </div>
    );
  }

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  if (requireAdmin && !isAdmin) {
    return <Navigate to="/" replace />;
  }

  if (requireStaff && !isStaff && !isAdmin) {
    return <Navigate to="/" replace />;
  }

  return (
    <div className="min-h-screen bg-surface-50 md:pb-0 pb-20">
      <Navbar />
      <main className="w-full flex-1">
        <Outlet />
      </main>
    </div>
  );
}
