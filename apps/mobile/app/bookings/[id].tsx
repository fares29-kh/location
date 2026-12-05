/**
 * Booking detail: cancel + review
 */

import { canCustomerReview, formatMillimes } from '@drivetn/types';
import { zodResolver } from '@hookform/resolvers/zod';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { Alert, ScrollView, StyleSheet, View } from 'react-native';
import { ActivityIndicator, Button, HelperText, Text, TextInput } from 'react-native-paper';

import { useCancelBooking, useMyBookings, useReviewBooking } from '@/hooks/useBookings';
import { getErrorMessage } from '@/lib/errors';
import { labelFr } from '@/lib/locale';
import {
  cancelBookingSchema,
  createReviewSchema,
  type CancelBookingInput,
  type CreateReviewInput,
} from '@/lib/validation';

export default function BookingDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const bookingId = typeof id === 'string' ? id : '';
  const { data, isLoading, refetch } = useMyBookings();
  const cancelBooking = useCancelBooking();
  const reviewBooking = useReviewBooking();
  const [error, setError] = useState<string | null>(null);

  const booking = useMemo(
    () => data?.find((item) => item.id === bookingId) ?? null,
    [data, bookingId],
  );

  const cancelForm = useForm<CancelBookingInput>({
    resolver: zodResolver(cancelBookingSchema),
    defaultValues: { reason: '' },
  });

  const reviewForm = useForm<CreateReviewInput>({
    resolver: zodResolver(createReviewSchema),
    defaultValues: { rating: 5, comment: '' },
  });

  if (isLoading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator />
      </View>
    );
  }

  if (booking === null) {
    return (
      <View style={styles.center}>
        <Text variant="titleMedium">Réservation introuvable</Text>
        <Button
          mode="contained"
          onPress={() => {
            router.replace('/(tabs)/bookings');
          }}
        >
          Retour
        </Button>
      </View>
    );
  }

  const onCancel = (input: CancelBookingInput): void => {
    Alert.alert('Annuler la réservation ?', 'Cette action est définitive.', [
      { text: 'Non', style: 'cancel' },
      {
        text: 'Oui, annuler',
        style: 'destructive',
        onPress: () => {
          void (async () => {
            setError(null);
            try {
              await cancelBooking.mutateAsync({
                id: booking.id,
                input: {
                  reason: input.reason?.trim() ? input.reason.trim() : undefined,
                },
              });
              await refetch();
            } catch (err: unknown) {
              setError(getErrorMessage(err));
            }
          })();
        },
      },
    ]);
  };

  const onReview = (input: CreateReviewInput): void => {
    void (async () => {
      setError(null);
      try {
        await reviewBooking.mutateAsync({ id: booking.id, input });
        await refetch();
      } catch (err: unknown) {
        setError(getErrorMessage(err));
      }
    })();
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text variant="headlineSmall">
        {booking.vehicle.brand} {booking.vehicle.model}
      </Text>
      <Text variant="bodyMedium" style={styles.meta}>
        {booking.reference} · {booking.status}
      </Text>

      <View style={styles.section}>
        <Text variant="titleMedium">Dates</Text>
        <Text>
          {booking.pickupAt.slice(0, 10)} → {booking.returnAt.slice(0, 10)} ({booking.days} j)
        </Text>
        <Text style={styles.meta}>{labelFr(booking.pickupLocation)}</Text>
      </View>

      <View style={styles.section}>
        <Text variant="titleMedium">Agence</Text>
        <Text>{booking.agency.name}</Text>
        <Text style={styles.meta}>{booking.agency.phone}</Text>
        <Text style={styles.meta}>{booking.agency.address}</Text>
      </View>

      <View style={styles.section}>
        <Text variant="titleMedium">Montants</Text>
        <Text>Total : {formatMillimes(booking.totalMillimes, 'fr')}</Text>
        <Text style={styles.meta}>
          {formatMillimes(booking.dailyRateMillimes, 'fr')}/jour · Caution{' '}
          {formatMillimes(booking.depositMillimes, 'fr')}
        </Text>
      </View>

      {booking.customerNote ? (
        <View style={styles.section}>
          <Text variant="titleMedium">Votre note</Text>
          <Text>{booking.customerNote}</Text>
        </View>
      ) : null}

      {booking.review ? (
        <View style={styles.section}>
          <Text variant="titleMedium">Votre avis</Text>
          <Text>
            {booking.review.rating}/5 — {booking.review.comment}
          </Text>
        </View>
      ) : null}

      {error ? (
        <HelperText type="error" visible>
          {error}
        </HelperText>
      ) : null}

      {booking.canCancel ? (
        <View style={styles.section}>
          <Text variant="titleMedium">Annulation</Text>
          <Controller
            control={cancelForm.control}
            name="reason"
            render={({ field: { onChange, onBlur, value } }) => (
              <TextInput
                label="Motif (optionnel)"
                mode="outlined"
                value={value ?? ''}
                onChangeText={onChange}
                onBlur={onBlur}
              />
            )}
          />
          <Button
            mode="outlined"
            textColor="#b91c1c"
            loading={cancelBooking.isPending}
            disabled={cancelBooking.isPending}
            onPress={() => void cancelForm.handleSubmit(onCancel)()}
          >
            Annuler la réservation
          </Button>
        </View>
      ) : null}

      {booking.review === null && canCustomerReview(booking.status) ? (
        <View style={styles.section}>
          <Text variant="titleMedium">Laisser un avis</Text>
          <Controller
            control={reviewForm.control}
            name="rating"
            render={({ field: { onChange, value } }) => (
              <TextInput
                label="Note (1-5)"
                mode="outlined"
                value={String(value)}
                onChangeText={(text) => {
                  onChange(Number(text) || 0);
                }}
                keyboardType="number-pad"
                error={!!reviewForm.formState.errors.rating}
              />
            )}
          />
          <Controller
            control={reviewForm.control}
            name="comment"
            render={({ field: { onChange, onBlur, value } }) => (
              <>
                <TextInput
                  label="Commentaire"
                  mode="outlined"
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  multiline
                  error={!!reviewForm.formState.errors.comment}
                />
                {reviewForm.formState.errors.comment ? (
                  <HelperText type="error" visible>
                    {reviewForm.formState.errors.comment.message ?? ''}
                  </HelperText>
                ) : null}
              </>
            )}
          />
          <Button
            mode="contained"
            loading={reviewBooking.isPending}
            disabled={reviewBooking.isPending}
            onPress={() => void reviewForm.handleSubmit(onReview)()}
          >
            Publier l&apos;avis
          </Button>
        </View>
      ) : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  content: { padding: 16, paddingBottom: 40, gap: 8 },
  meta: { color: '#6b7280' },
  section: { marginTop: 16, gap: 8 },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    padding: 24,
    backgroundColor: '#fff',
  },
});
