/**
 * Profile screen - User profile and settings
 */

import { View, StyleSheet } from 'react-native';
import { Button, Text } from 'react-native-paper';
import { useRouter } from 'expo-router';

import { authApi } from '@/api/auth';
import { useAuthStore } from '@/stores/authStore';
import { storage } from '@/lib/storage';

export default function ProfileScreen() {
  const { user, logout } = useAuthStore();
  const router = useRouter();

  const handleLogout = (): void => {
    void (async () => {
      try {
        await authApi.logout();
      } catch {
        // Continue logout even if API call fails
      } finally {
        await storage.clearTokens();
        logout();
        router.replace('/login');
      }
    })();
  };

  return (
    <View style={styles.container}>
      <Text variant="headlineMedium">Profil</Text>

      {user && (
        <View style={styles.section}>
          <Text variant="bodyLarge">Email: {user.email}</Text>
          <Text variant="bodyMedium">Rôle: {user.role}</Text>
        </View>
      )}

      <Button mode="contained" onPress={handleLogout} style={styles.button}>
        Déconnexion
      </Button>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: '#fff',
  },
  section: {
    marginTop: 24,
    gap: 8,
  },
  button: {
    marginTop: 32,
  },
});
