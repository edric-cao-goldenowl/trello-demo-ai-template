import type { ReactNode } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { LayoutGrid, LogOut } from 'lucide-react';
import { useAuthStore } from '@/store/auth.store';
import { Button } from '@/components/ui/button';
import { logout as logoutRequest } from '@/lib/services/auth';

interface AppShellProps {
  children: ReactNode;
}

export function AppShell({ children }: AppShellProps): ReactNode {
  const user = useAuthStore((state) => state.user);
  const clear = useAuthStore((state) => state.clear);
  const navigate = useNavigate();

  async function handleLogout(): Promise<void> {
    try {
      await logoutRequest();
    } finally {
      clear();
      navigate('/login', { replace: true });
    }
  }

  return (
    <div className="flex min-h-screen flex-col">
      <header className="flex h-14 shrink-0 items-center justify-between border-b border-border bg-background px-4">
        <Link to="/" className="flex items-center gap-2 font-semibold">
          <LayoutGrid className="h-5 w-5" />
          TaskFlow
        </Link>
        <div className="flex items-center gap-3">
          {user ? (
            <span className="text-sm text-muted-foreground">{user.name}</span>
          ) : null}
          <Button variant="ghost" size="sm" onClick={handleLogout}>
            <LogOut className="h-4 w-4" />
            Log out
          </Button>
        </div>
      </header>
      <main className="flex-1">{children}</main>
    </div>
  );
}
