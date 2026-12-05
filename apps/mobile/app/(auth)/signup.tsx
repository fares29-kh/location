/**
 * Signup screen
 */

import { View, StyleSheet, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { Text, TextInput, Button, HelperText, SegmentedButtons } from 'react-native-paper';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter, Link } from 'expo-router';
import { useState } from 'react';

import { authApi } from '@/api/auth';
import { signupSchema, type SignupInput } from '@/lib/validation';
import { getErrorMessage } from '@/lib/errors';

export default function SignupScreen() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const {
    control,
    handleSubmit,
    formState: { errors },
    setValue,
  } = useForm<SignupInput>({
    resolver: zodResolver(signupSchema),
    defaultValues: {
      email: '',
      password: '',
      displayName: '',
      portal: 'client',
    },
  });

  const onSubmit = (data: SignupInput): void => {
    void (async () => {
      setIsLoading(true);
      setError(null);

      try {
        await authApi.signup(data);
        setSuccess(true);
        // In real app: navigate to OTP verification screen
        setTimeout(() => {
          router.replace('/login');
        }, 2000);
      } catch (err: unknown) {
        setError(getErrorMessage(err));
      } finally {
        setIsLoading(false);
      }
    })();
  };

  if (success) {
    return (
      <View style={[styles.container, styles.center]}>
        <Text variant="headlineMedium">Inscription réussie !</Text>
        <Text variant="bodyMedium" style={styles.successText}>
          Un code de vérification a été envoyé à votre email.
        </Text>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}
    >
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.content}>
          <Text variant="headlineLarge" style={styles.title}>
            Inscription
          </Text>
          <Text variant="bodyMedium" style={styles.subtitle}>
            Créez votre compte DriveTN
          </Text>

          <View style={styles.form}>
            <Controller
              control={control}
              name="portal"
              render={({ field: { value } }) => (
                <SegmentedButtons
                  value={value}
                  onValueChange={(newValue) => {
                    setValue('portal', newValue as 'client' | 'agency');
                  }}
                  buttons={[
                    {
                      value: 'client',
                      label: 'Client',
                    },
                    {
                      value: 'agency',
                      label: 'Agence',
                    },
                  ]}
                />
              )}
            />

            <Controller
              control={control}
              name="displayName"
              render={({ field: { onChange, onBlur, value } }) => (
                <>
                  <TextInput
                    label="Nom complet"
                    mode="outlined"
                    value={value}
                    onChangeText={onChange}
                    onBlur={onBlur}
                    error={!!errors.displayName}
                    autoCapitalize="words"
                  />
                  {errors.displayName && (
                    <HelperText type="error" visible={!!errors.displayName}>
                      {/* eslint-disable-next-line @typescript-eslint/no-unsafe-member-access */}
                      {errors.displayName.message ?? ''}
                    </HelperText>
                  )}
                </>
              )}
            />

            <Controller
              control={control}
              name="email"
              render={({ field: { onChange, onBlur, value } }) => (
                <>
                  <TextInput
                    label="Email"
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
              S'inscrire
            </Button>

            <Link href="/login" asChild>
              <Button mode="text">Déjà un compte ? Se connecter</Button>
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
  center: {
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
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
  successText: {
    marginTop: 16,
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
