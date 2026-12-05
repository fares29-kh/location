/**
 * Login screen
 */

import { zodResolver } from '@hookform/resolvers/zod';
import { Link, useRouter } from 'expo-router';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { Button, HelperText, Text, TextInput } from 'react-native-paper';

import { authApi } from '@/api/auth';
import { getErrorMessage } from '@/lib/errors';
import { storage } from '@/lib/storage';
import { loginSchema, type LoginInput } from '@/lib/validation';
import { useAuthStore } from '@/stores/authStore';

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
    // raw: true keeps form values as typed input (needed for identifier transform)
    resolver: zodResolver(loginSchema, undefined, { raw: true }),
    defaultValues: {
      identifier: '',
      password: '',
    },
  });

  const onSubmit = (data: LoginInput): void => {
    void (async () => {
      setIsLoading(true);
      setError(null);

      try {
        const identifier =
          typeof data.identifier === 'string' ? data.identifier.trim() : String(data.identifier);
        const result = await authApi.login(identifier, data.password);

        if (result.status === 'authenticated') {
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
              name="identifier"
              render={({ field: { onChange, onBlur, value } }) => (
                <>
                  <TextInput
                    label="Email ou téléphone"
                    mode="outlined"
                    value={typeof value === 'string' ? value : ''}
                    onChangeText={onChange}
                    onBlur={onBlur}
                    error={!!errors.identifier}
                    keyboardType="email-address"
                    autoCapitalize="none"
                    autoComplete="email"
                  />
                  {errors.identifier ? (
                    <HelperText type="error" visible>
                      {errors.identifier.message ?? ''}
                    </HelperText>
                  ) : null}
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
                    textContentType="password"
                  />
                  {errors.password ? (
                    <HelperText type="error" visible>
                      {errors.password.message === 'REQUIRED'
                        ? 'Mot de passe requis'
                        : (errors.password.message ?? '')}
                    </HelperText>
                  ) : null}
                </>
              )}
            />

            {error ? (
              <HelperText type="error" visible>
                {error}
              </HelperText>
            ) : null}

            <Button
              mode="contained"
              onPress={() => {
                void handleSubmit(onSubmit, () => {
                  setError('Vérifiez l’email/téléphone et le mot de passe.');
                })();
              }}
              loading={isLoading}
              disabled={isLoading}
              style={styles.button}
            >
              Se connecter
            </Button>

            <Link href="/signup" asChild>
              <Button mode="text">Pas encore de compte ? S&apos;inscrire</Button>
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
