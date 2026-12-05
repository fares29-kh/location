/**
 * Signup screen
 */

import { zodResolver } from '@hookform/resolvers/zod';
import { Link, useRouter } from 'expo-router';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { Button, HelperText, SegmentedButtons, Text, TextInput } from 'react-native-paper';

import { authApi } from '@/api/auth';
import { getErrorMessage } from '@/lib/errors';
import { signupSchema, type SignupInput } from '@/lib/validation';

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
    watch,
  } = useForm<SignupInput>({
    resolver: zodResolver(signupSchema),
    defaultValues: {
      firstName: '',
      lastName: '',
      phone: '',
      email: '',
      password: '',
      portal: 'client',
    },
  });

  const portal = watch('portal') ?? 'client';

  const onSubmit = (data: SignupInput): void => {
    void (async () => {
      setIsLoading(true);
      setError(null);

      try {
        await authApi.signup(data);
        setSuccess(true);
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
            <SegmentedButtons
              value={portal}
              onValueChange={(newValue) => {
                setValue('portal', newValue);
              }}
              buttons={[
                { value: 'client', label: 'Client' },
                { value: 'agency', label: 'Agence' },
              ]}
            />

            <Controller
              control={control}
              name="firstName"
              render={({ field: { onChange, onBlur, value } }) => (
                <>
                  <TextInput
                    label="Prénom"
                    mode="outlined"
                    value={value}
                    onChangeText={onChange}
                    onBlur={onBlur}
                    error={!!errors.firstName}
                    autoCapitalize="words"
                  />
                  {errors.firstName ? (
                    <HelperText type="error" visible>
                      {errors.firstName.message ?? ''}
                    </HelperText>
                  ) : null}
                </>
              )}
            />

            <Controller
              control={control}
              name="lastName"
              render={({ field: { onChange, onBlur, value } }) => (
                <>
                  <TextInput
                    label="Nom"
                    mode="outlined"
                    value={value}
                    onChangeText={onChange}
                    onBlur={onBlur}
                    error={!!errors.lastName}
                    autoCapitalize="words"
                  />
                  {errors.lastName ? (
                    <HelperText type="error" visible>
                      {errors.lastName.message ?? ''}
                    </HelperText>
                  ) : null}
                </>
              )}
            />

            <Controller
              control={control}
              name="phone"
              render={({ field: { onChange, onBlur, value } }) => (
                <>
                  <TextInput
                    label="Téléphone"
                    mode="outlined"
                    value={value}
                    onChangeText={onChange}
                    onBlur={onBlur}
                    error={!!errors.phone}
                    keyboardType="phone-pad"
                  />
                  {errors.phone ? (
                    <HelperText type="error" visible>
                      {errors.phone.message ?? ''}
                    </HelperText>
                  ) : null}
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
                  {errors.password ? (
                    <HelperText type="error" visible>
                      {errors.password.message ?? ''}
                    </HelperText>
                  ) : null}
                </>
              )}
            />

            {portal === 'agency' ? (
              <Controller
                control={control}
                name="agencyName"
                render={({ field: { onChange, onBlur, value } }) => (
                  <>
                    <TextInput
                      label="Nom de l'agence"
                      mode="outlined"
                      value={value ?? ''}
                      onChangeText={onChange}
                      onBlur={onBlur}
                      error={!!errors.agencyName}
                    />
                    {errors.agencyName ? (
                      <HelperText type="error" visible>
                        {errors.agencyName.message ?? ''}
                      </HelperText>
                    ) : null}
                  </>
                )}
              />
            ) : null}

            {error ? (
              <HelperText type="error" visible>
                {error}
              </HelperText>
            ) : null}

            <Button
              mode="contained"
              onPress={() => void handleSubmit(onSubmit)()}
              loading={isLoading}
              disabled={isLoading}
              style={styles.button}
            >
              S&apos;inscrire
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
