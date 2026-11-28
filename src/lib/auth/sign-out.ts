import { createClient } from '@/lib/supabase/client';
import { purgeUserOfflineCache } from '@/lib/offline/automatic-cacher';

export async function executeSignOut(options?: { ownerId?: string; redirectTo?: string }) {
  const targetRedirect = options?.redirectTo || '/login';

  try {
    // 1. Purge Dexie IndexedDB offline cached data immediately
    await purgeUserOfflineCache(options?.ownerId);

    // 2. Clear browser storage
    if (typeof window !== 'undefined') {
      window.localStorage.clear();
      window.sessionStorage.clear();
    }

    // 3. Execute client signout and server route signout in parallel with 1000ms max timeout
    const supabase = createClient();
    const signoutPromises = [
      supabase.auth.signOut().catch(() => {}),
      fetch('/auth/signout', { method: 'POST' }).catch(() => {}),
    ];

    const timeoutPromise = new Promise((resolve) => setTimeout(resolve, 1000));
    await Promise.race([Promise.allSettled(signoutPromises), timeoutPromise]);
  } catch {
    // Graceful fallback
  } finally {
    if (typeof window !== 'undefined') {
      window.location.href = targetRedirect;
    }
  }
}

