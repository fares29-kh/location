/**
 * Profile: view, edit, change password, logout
 */

import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { ScrollView, StyleSheet, View } from 'react-native';
import { Button, HelperText, Text, TextInput } from 'react-native-paper';

import { authApi } from '@/api/auth';
import { usersApi } from '@/api/users';
import { getErrorMessage } from '@/lib/errors';
import { storage } from '@/lib/storage';
import {
  changePasswordSchema,
  updateProfileSchema,
  type ChangePasswordInput,
  type UpdateProfileInput,
} from '@/lib/validation';
import { useAuthStore } from '@/stores/authStore';

export default function ProfileScreen() {
  const router = useRouter();
  const { user, setUser, logout } = useAuthStore();
  const [profileError, setProfileError] = useState<string | null>(null);
  const [profileInfo, setProfileInfo] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [passwordInfo, setPasswordInfo] = useState<string | null>(null);
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);

  const profileForm = useForm<UpdateProfileInput>({
    resolver: zodResolver(updateProfileSchema, undefined, { raw: true }),
    values: {
      firstName: user?.firstName ?? '',
      lastName: user?.lastName ?? '',
      email: user?.email ?? '',
      locale: user?.locale ?? 'fr',
    },
  });

  const passwordForm = useForm<ChangePasswordInput>({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: {
      currentPassword: '',
      newPassword: '',
    },
  });

  const handleLogout = (): void => {
    void (async () => {
      try {
        await authApi.logout();
      } catch {
        // continue local logout
      } finally {
        await storage.clearTokens();
        logout();
        router.replace('/login');
      }
    })();
  };

  const onSaveProfile = (data: UpdateProfileInput): void => {
    void (async () => {
      setSavingProfile(true);
      setProfileError(null);
      setProfileInfo(null);
      try {
        const updated = await usersApi.updateProfile(data);
        setUser(updated);
        setProfileInfo('Profil mis à jour.');
      } catch (err: unknown) {
        setProfileError(getErrorMessage(err));
      } finally {
        setSavingProfile(false);
      }
    })();
  };

  const onChangePassword = (data: ChangePasswordInput): void => {
    void (async () => {
      setSavingPassword(true);
      setPasswordError(null);
      setPasswordInfo(null);
      try {
        await usersApi.changePassword(data);
        passwordForm.reset({ currentPassword: '', newPassword: '' });
        setPasswordInfo('Mot de passe modifié.');
      } catch (err: unknown) {
        setPasswordError(getErrorMessage(err));
      } finally {
        setSavingPassword(false);
      }
    })();
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text variant="headlineMedium">Profil</Text>
      {user ? (
        <Text variant="bodyMedium" style={styles.meta}>
          {user.phone} · {user.role}
        </Text>
      ) : null}

      <View style={styles.section}>
        <Text variant="titleMedium">Informations</Text>

        <Controller
          control={profileForm.control}
          name="firstName"
          render={({ field: { onChange, onBlur, value } }) => (
            <TextInput
              label="Prénom"
              mode="outlined"
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
              error={!!profileForm.formState.errors.firstName}
            />
          )}
        />
        <Controller
          control={profileForm.control}
          name="lastName"
          render={({ field: { onChange, onBlur, value } }) => (
            <TextInput
              label="Nom"
              mode="outlined"
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
              error={!!profileForm.formState.errors.lastName}
            />
          )}
        />
        <Controller
          control={profileForm.control}
          name="email"
          render={({ field: { onChange, onBlur, value } }) => (
            <TextInput
              label="Email"
              mode="outlined"
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
              autoCapitalize="none"
              keyboardType="email-address"
              error={!!profileForm.formState.errors.email}
            />
          )}
        />

        {profileError ? (
          <HelperText type="error" visible>
            {profileError}
          </HelperText>
        ) : null}
        {profileInfo ? (
          <HelperText type="info" visible>
            {profileInfo}
          </HelperText>
        ) : null}

        <Button
          mode="contained"
          loading={savingProfile}
          disabled={savingProfile}
          onPress={() => void profileForm.handleSubmit(onSaveProfile)()}
        >
          Enregistrer
        </Button>
      </View>

      <View style={styles.section}>
        <Text variant="titleMedium">Mot de passe</Text>
        <Controller
          control={passwordForm.control}
          name="currentPassword"
          render={({ field: { onChange, onBlur, value } }) => (
            <TextInput
              label="Mot de passe actuel"
              mode="outlined"
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
              secureTextEntry
            />
          )}
        />
        <Controller
          control={passwordForm.control}
          name="newPassword"
          render={({ field: { onChange, onBlur, value } }) => (
            <>
              <TextInput
                label="Nouveau mot de passe"
                mode="outlined"
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                secureTextEntry
                error={!!passwordForm.formState.errors.newPassword}
              />
              {passwordForm.formState.errors.newPassword ? (
                <HelperText type="error" visible>
                  {passwordForm.formState.errors.newPassword.message ?? ''}
                </HelperText>
              ) : null}
            </>
          )}
        />

        {passwordError ? (
          <HelperText type="error" visible>
            {passwordError}
          </HelperText>
        ) : null}
        {passwordInfo ? (
          <HelperText type="info" visible>
            {passwordInfo}
          </HelperText>
        ) : null}

        <Button
          mode="outlined"
          loading={savingPassword}
          disabled={savingPassword}
          onPress={() => void passwordForm.handleSubmit(onChangePassword)()}
        >
          Changer le mot de passe
        </Button>
      </View>

      <Button mode="contained-tonal" onPress={handleLogout} style={styles.logout}>
        Déconnexion
      </Button>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  content: { padding: 16, paddingBottom: 40, gap: 8 },
  meta: { color: '#6b7280', marginBottom: 8 },
  section: { marginTop: 20, gap: 10 },
  logout: { marginTop: 32 },
});
