/**
 * Login screen
 */

import { View, StyleSheet, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { Text, TextInput, Button, HelperText } from 'react-native-paper';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter, Link } from 'expo-router';
import { useState } from 'react';

import { authApi } from '@/api/auth';
import { useAuthStore } from '@/stores/authStore';
import { storage } from '@/lib/storage';
import { loginSchema, type LoginInput } from '@/lib/validation';
import { getErrorMessage } from '@/lib/errors';

export default function LoginScreen() {
  const router = useRouter();
  const setUser = useAuthStore((s) => s.setUser);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  });

  const onSubmit = (data: LoginInput): void => {
    void (async () => {
      setIsLoading(true);
      setError(null);

      try {
        // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
        const result = await authApi.login(data.email, data.password);

        if (result.status === 'authenticated') {
          // Mobile: tokens are in the response body
          if ('accessToken' in result && 'refreshToken' in result) {
            const { accessToken, refreshToken } = result;
            if (accessToken && refreshToken) {
              await storage.setTokens(accessToken, refreshToken);
            }
          }
          setUser(result.user);
          router.replace('/(tabs)');
        }
      } catch (err: unknown) {
        setError(getErrorMessage(err));
      } finally {
        setIsLoading(false);
      }
    })();
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}
    >
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.content}>
          <Text variant="headlineLarge" style={styles.title}>
            Connexion
          </Text>
          <Text variant="bodyMedium" style={styles.subtitle}>
            Bienvenue sur DriveTN
          </Text>

          <View style={styles.form}>
            <Controller
              control={control}
              name="email"
              render={({ field: { onChange, onBlur, value } }) => (
                <>
                  <TextInput
                    label="Email ou téléphone"
                    mode="outlined"
                    value={value}
                    onChangeText={onChange}
                    onBlur={onBlur}
                    error={!!errors.email}
                    keyboardType="email-address"
                    autoCapitalize="none"
                    autoComplete="email"
                  />
                  {errors.email && (
                    <HelperText type="error" visible={!!errors.email}>
                      {/* eslint-disable-next-line @typescript-eslint/no-unsafe-member-access */}
                      {errors.email.message ?? ''}
                    </HelperText>
                  )}
                </>
              )}
            />

            <Controller
              control={control}
              name="password"
              render={({ field: { onChange, onBlur, value } }) => (
                <>
                  <TextInput
                    label="Mot de passe"
                    mode="outlined"
                    value={value}
                    onChangeText={onChange}
                    onBlur={onBlur}
                    error={!!errors.password}
                    secureTextEntry
                    autoCapitalize="none"
                    autoComplete="password"
                  />
                  {errors.password && (
                    <HelperText type="error" visible={!!errors.password}>
                      {errors.password.message ?? ''}
                    </HelperText>
                  )}
                </>
              )}
            />

            {error && (
              <HelperText type="error" visible>
                {error}
              </HelperText>
            )}

            <Button
              mode="contained"
              onPress={() => void handleSubmit(onSubmit)()}
              loading={isLoading}
              disabled={isLoading}
              style={styles.button}
            >
              Se connecter
            </Button>

            <Link href="/signup" asChild>
              <Button mode="text">Pas encore de compte ? S'inscrire</Button>
            </Link>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  scroll: {
    flexGrow: 1,
  },
  content: {
    flex: 1,
    padding: 24,
    justifyContent: 'center',
  },
  title: {
    marginBottom: 8,
    textAlign: 'center',
  },
  subtitle: {
    marginBottom: 32,
    textAlign: 'center',
    color: '#666',
  },
  form: {
    gap: 16,
  },
  button: {
    marginTop: 8,
  },
});
