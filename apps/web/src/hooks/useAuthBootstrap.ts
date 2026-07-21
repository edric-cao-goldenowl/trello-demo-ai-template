import { useEffect } from 'react';
import { useAuthStore } from '@/store/auth.store';
import { refresh } from '@/lib/services/auth';

export function useAuthBootstrap(): boolean {
  const isInitialized = useAuthStore((state) => state.isInitialized);
  const setAuth = useAuthStore((state) => state.setAuth);
  const setInitialized = useAuthStore((state) => state.setInitialized);

  useEffect(() => {
    let mounted = true;
    refresh()
      .then((result) => {
        if (mounted) setAuth(result.accessToken, result.user);
      })
      .catch(() => {
        // No valid refresh cookie; user stays logged out.
      })
      .finally(() => {
        if (mounted) setInitialized(true);
      });
    return () => {
      mounted = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return isInitialized;
}
