/**
 * Create booking request for a selected vehicle
 */

import { zodResolver } from '@hookform/resolvers/zod';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { ScrollView, StyleSheet, View } from 'react-native';
import { Button, HelperText, Text, TextInput } from 'react-native-paper';

import { useCreateBooking } from '@/hooks/useBookings';
import { getErrorMessage } from '@/lib/errors';
import { labelFr } from '@/lib/locale';
import { createBookingSchema, type CreateBookingInput } from '@/lib/validation';
import { useOfferStore } from '@/stores/offerStore';

function tomorrowKey(): string {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  return d.toISOString().slice(0, 10);
}

function plusDaysKey(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

export default function NewBookingScreen() {
  const router = useRouter();
  const { vehicleId: vehicleIdParam } = useLocalSearchParams<{ vehicleId?: string }>();
  const offer = useOfferStore((s) => s.selected);
  const createBooking = useCreateBooking();
  const [error, setError] = useState<string | null>(null);

  const vehicleId =
    typeof vehicleIdParam === 'string' && vehicleIdParam.length > 0
      ? vehicleIdParam
      : (offer?.vehicleId ?? '');

  const defaultLocation = offer?.pickupLocations[0]?.slug ?? '';

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<CreateBookingInput>({
    resolver: zodResolver(createBookingSchema),
    defaultValues: {
      vehicleId,
      pickup: tomorrowKey(),
      return: plusDaysKey(3),
      location: defaultLocation,
      note: '',
    },
  });

  const locationHint = useMemo(() => {
    if (!offer) return 'slug du lieu (ex: tunis-aeroport)';
    return offer.pickupLocations.map((l) => `${l.slug} (${labelFr(l.name)})`).join(' · ');
  }, [offer]);

  if (!vehicleId || offer?.vehicleId !== vehicleId) {
    return (
      <View style={styles.center}>
        <Text variant="titleMedium">Véhicule requis</Text>
        <Button
          mode="contained"
          onPress={() => {
            router.replace('/(tabs)');
          }}
        >
          Retour recherche
        </Button>
      </View>
    );
  }

  const onSubmit = (data: CreateBookingInput): void => {
    void (async () => {
      setError(null);
      try {
        const booking = await createBooking.mutateAsync({
          ...data,
          note: data.note?.trim() ? data.note.trim() : undefined,
        });
        router.replace({
          pathname: '/bookings/[id]',
          params: { id: booking.id },
        });
      } catch (err: unknown) {
        setError(getErrorMessage(err));
      }
    })();
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text variant="headlineSmall">Nouvelle réservation</Text>
      <Text variant="bodyMedium" style={styles.meta}>
        {offer.brand} {offer.model} · {offer.agency.name}
      </Text>

      <View style={styles.form}>
        <Controller
          control={control}
          name="pickup"
          render={({ field: { onChange, onBlur, value } }) => (
            <>
              <TextInput
                label="Début (YYYY-MM-DD)"
                mode="outlined"
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                error={!!errors.pickup}
              />
              {errors.pickup ? (
                <HelperText type="error" visible>
                  {errors.pickup.message ?? ''}
                </HelperText>
              ) : null}
            </>
          )}
        />

        <Controller
          control={control}
          name="return"
          render={({ field: { onChange, onBlur, value } }) => (
            <>
              <TextInput
                label="Fin (YYYY-MM-DD)"
                mode="outlined"
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                error={!!errors.return}
              />
              {errors.return ? (
                <HelperText type="error" visible>
                  {errors.return.message ?? ''}
                </HelperText>
              ) : null}
            </>
          )}
        />

        <Controller
          control={control}
          name="location"
          render={({ field: { onChange, onBlur, value } }) => (
            <>
              <TextInput
                label="Lieu (slug)"
                mode="outlined"
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                error={!!errors.location}
                autoCapitalize="none"
              />
              <HelperText type="info" visible>
                {locationHint}
              </HelperText>
              {errors.location ? (
                <HelperText type="error" visible>
                  {errors.location.message ?? ''}
                </HelperText>
              ) : null}
            </>
          )}
        />

        <Controller
          control={control}
          name="note"
          render={({ field: { onChange, onBlur, value } }) => (
            <>
              <TextInput
                label="Note (optionnel)"
                mode="outlined"
                value={value ?? ''}
                onChangeText={onChange}
                onBlur={onBlur}
                error={!!errors.note}
                multiline
              />
              {errors.note ? (
                <HelperText type="error" visible>
                  {errors.note.message ?? ''}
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
          onPress={() => void handleSubmit(onSubmit)()}
          loading={createBooking.isPending}
          disabled={createBooking.isPending}
        >
          Envoyer la demande
        </Button>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  content: { padding: 16, paddingBottom: 40, gap: 8 },
  meta: { color: '#6b7280', marginBottom: 12 },
  form: { gap: 10 },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    padding: 24,
    backgroundColor: '#fff',
  },
});
