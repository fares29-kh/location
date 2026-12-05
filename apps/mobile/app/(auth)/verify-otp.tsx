/**
 * Email OTP verification after signup
 */

import { zodResolver } from '@hookform/resolvers/zod';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { KeyboardAvoidingView, Platform, StyleSheet, View } from 'react-native';
import { Button, HelperText, Text, TextInput } from 'react-native-paper';

import { authApi } from '@/api/auth';
import { getErrorMessage } from '@/lib/errors';
import { storage } from '@/lib/storage';
import { emailOtpVerifySchema, type EmailOtpVerifyInput } from '@/lib/validation';
import { useAuthStore } from '@/stores/authStore';

export default function VerifyOtpScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ email?: string }>();
  const setUser = useAuthStore((s) => s.setUser);
  const [isLoading, setIsLoading] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);

  const emailParam = typeof params.email === 'string' ? params.email : '';

  const {
    control,
    handleSubmit,
    getValues,
    formState: { errors },
  } = useForm<EmailOtpVerifyInput>({
    resolver: zodResolver(emailOtpVerifySchema),
    defaultValues: {
      email: emailParam,
      code: '',
    },
  });

  const onSubmit = (data: EmailOtpVerifyInput): void => {
    void (async () => {
      setIsLoading(true);
      setError(null);
      try {
        const result = await authApi.verifySignup(data);
        if (result.status === 'authenticated') {
          if ('accessToken' in result && 'refreshToken' in result) {
            const { accessToken, refreshToken } = result;
            if (typeof accessToken === 'string' && typeof refreshToken === 'string') {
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

  const onResend = (): void => {
    void (async () => {
      setIsResending(true);
      setError(null);
      setInfo(null);
      try {
        const email = getValues('email');
        await authApi.requestOtp({ purpose: 'SIGNUP', email });
        setInfo('Un nouveau code a été envoyé.');
      } catch (err: unknown) {
        setError(getErrorMessage(err));
      } finally {
        setIsResending(false);
      }
    })();
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}
    >
      <View style={styles.content}>
        <Text variant="headlineLarge" style={styles.title}>
          Vérification
        </Text>
        <Text variant="bodyMedium" style={styles.subtitle}>
          Entrez le code reçu par email pour activer votre compte.
        </Text>

        <View style={styles.form}>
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
                  autoCapitalize="none"
                  keyboardType="email-address"
                />
                {errors.email ? (
                  <HelperText type="error" visible>
                    {errors.email.message ?? ''}
                  </HelperText>
                ) : null}
              </>
            )}
          />

          <Controller
            control={control}
            name="code"
            render={({ field: { onChange, onBlur, value } }) => (
              <>
                <TextInput
                  label="Code"
                  mode="outlined"
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  error={!!errors.code}
                  keyboardType="number-pad"
                  autoComplete="one-time-code"
                />
                {errors.code ? (
                  <HelperText type="error" visible>
                    {errors.code.message ?? ''}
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
          {info ? (
            <HelperText type="info" visible>
              {info}
            </HelperText>
          ) : null}

          <Button
            mode="contained"
            onPress={() => void handleSubmit(onSubmit)()}
            loading={isLoading}
            disabled={isLoading}
          >
            Confirmer
          </Button>

          <Button mode="text" onPress={onResend} loading={isResending} disabled={isResending}>
            Renvoyer le code
          </Button>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  content: { flex: 1, padding: 24, justifyContent: 'center' },
  title: { textAlign: 'center', marginBottom: 8 },
  subtitle: { textAlign: 'center', color: '#666', marginBottom: 24 },
  form: { gap: 12 },
});
