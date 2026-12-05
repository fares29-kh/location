/**
 * Root layout with auth guard
 * Verifies session on mount and redirects based on auth state
 */

import { useEffect } from 'react';
import { Slot, useRouter, useSegments } from 'expo-router';

import { Providers } from '@/components/Providers';
import { authApi } from '@/api/auth';
import { useAuthStore } from '@/stores/authStore';

export default function RootLayout() {
  const { isAuthenticated, isLoading, setUser } = useAuthStore();
  const segments = useSegments();
  const router = useRouter();

  // Check stored session on mount
  useEffect(() => {
    const checkSession = async (): Promise<void> => {
      try {
        const user = await authApi.me();
        setUser(user);
      } catch {
        // No valid session
        setUser(null);
      }
    };

    void checkSession();
  }, [setUser]);

  // Redirect based on auth state
  useEffect(() => {
    if (isLoading) {
      return;
    }

    const inAuthGroup = segments[0] === '(auth)';

    if (!isAuthenticated && !inAuthGroup) {
      // Redirect to login if not authenticated
      router.replace('/login');
    } else if (isAuthenticated && inAuthGroup) {
      // Redirect to app if authenticated
      router.replace('/(tabs)');
    }
  }, [isAuthenticated, isLoading, segments, router]);

  return (
    <Providers>
      <Slot />
    </Providers>
  );
}
