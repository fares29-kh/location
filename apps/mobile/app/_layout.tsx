/**
 * Root layout with auth guard + stack for detail screens
 */

import { Stack, useRouter, useSegments } from 'expo-router';
import { useEffect } from 'react';

import { authApi } from '@/api/auth';
import { Providers } from '@/components/Providers';
import { useAuthStore } from '@/stores/authStore';

export default function RootLayout() {
  const { isAuthenticated, isLoading, setUser } = useAuthStore();
  const segments = useSegments();
  const router = useRouter();

  useEffect(() => {
    const checkSession = async (): Promise<void> => {
      try {
        const user = await authApi.me();
        setUser(user);
      } catch {
        setUser(null);
      }
    };

    void checkSession();
  }, [setUser]);

  useEffect(() => {
    if (isLoading) {
      return;
    }

    const inAuthGroup = segments[0] === '(auth)';

    if (!isAuthenticated && !inAuthGroup) {
      router.replace('/login');
    } else if (isAuthenticated && inAuthGroup) {
      router.replace('/(tabs)');
    }
  }, [isAuthenticated, isLoading, segments, router]);

  return (
    <Providers>
      <Stack screenOptions={{ headerShown: true }}>
        <Stack.Screen name="(auth)" options={{ headerShown: false }} />
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="vehicles/[id]" options={{ title: 'Véhicule' }} />
        <Stack.Screen name="bookings/new" options={{ title: 'Réserver' }} />
        <Stack.Screen name="bookings/[id]" options={{ title: 'Réservation' }} />
      </Stack>
    </Providers>
  );
}
