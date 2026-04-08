import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';

export function ProtectedRoute() {
  const { user, isLoading } = useAuth();
  const hasToken = !!localStorage.getItem('access_token');

  // Still loading the user from a stored token — show spinner
  if (isLoading && hasToken) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-muted-foreground">Loading…</p>
      </div>
    );
  }

  // No user (no token, expired token, fetch failed) → redirect to login
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
}
