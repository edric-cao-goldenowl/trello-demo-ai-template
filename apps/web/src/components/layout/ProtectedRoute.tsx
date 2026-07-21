import type { ReactNode } from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuthStore } from '@/store/auth.store';
import { useAuthBootstrap } from '@/hooks/useAuthBootstrap';

export function ProtectedRoute(): ReactNode {
  const isInitialized = useAuthBootstrap();
  const accessToken = useAuthStore((state) => state.accessToken);

  if (!isInitialized) {
    return (
      <div className="flex h-screen items-center justify-center text-sm text-muted-foreground">
        Loading…
      </div>
    );
  }

  if (!accessToken) {
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
}
