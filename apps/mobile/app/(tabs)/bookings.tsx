/**
 * Customer bookings list
 */

import type { CustomerBooking } from '@drivetn/types';
import { formatMillimes } from '@drivetn/types';
import { useRouter } from 'expo-router';
import { FlatList, RefreshControl, StyleSheet, View } from 'react-native';
import { ActivityIndicator, Card, Text } from 'react-native-paper';

import { useMyBookings } from '@/hooks/useBookings';
import { labelFr } from '@/lib/locale';

function BookingCard({
  booking,
  onPress,
}: {
  booking: CustomerBooking;
  onPress: () => void;
}): React.JSX.Element {
  return (
    <Card style={styles.card} onPress={onPress}>
      <Card.Content style={styles.cardContent}>
        <Text variant="titleMedium">
          {booking.vehicle.brand} {booking.vehicle.model}
        </Text>
        <Text variant="bodySmall" style={styles.meta}>
          {booking.reference} · {booking.status}
        </Text>
        <Text variant="bodyMedium">
          {booking.pickupAt.slice(0, 10)} → {booking.returnAt.slice(0, 10)}
        </Text>
        <Text variant="bodySmall" style={styles.meta}>
          {labelFr(booking.pickupLocation)} · {booking.agency.name}
        </Text>
        <Text variant="titleSmall" style={styles.price}>
          {formatMillimes(booking.totalMillimes, 'fr')}
        </Text>
      </Card.Content>
    </Card>
  );
}

export default function BookingsScreen() {
  const router = useRouter();
  const { data, isLoading, isFetching, isError, refetch, error } = useMyBookings();
  const bookings = data ?? [];

  if (isLoading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator />
      </View>
    );
  }

  if (isError) {
    return (
      <View style={styles.center}>
        <Text variant="titleMedium">Impossible de charger</Text>
        <Text style={styles.meta}>{error instanceof Error ? error.message : 'Erreur réseau'}</Text>
        <Text style={styles.link} onPress={() => void refetch()}>
          Réessayer
        </Text>
      </View>
    );
  }

  return (
    <FlatList
      style={styles.container}
      contentContainerStyle={styles.list}
      data={bookings}
      keyExtractor={(item) => item.id}
      refreshControl={
        <RefreshControl refreshing={isFetching && !isLoading} onRefresh={() => void refetch()} />
      }
      ListEmptyComponent={
        <View style={styles.center}>
          <Text variant="titleMedium">Aucune réservation</Text>
          <Text style={styles.meta}>Cherchez un véhicule pour envoyer une demande.</Text>
        </View>
      }
      renderItem={({ item }) => (
        <BookingCard
          booking={item}
          onPress={() => {
            router.push({
              pathname: '/bookings/[id]',
              params: { id: item.id },
            });
          }}
        />
      )}
    />
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  list: { padding: 16, paddingBottom: 32, flexGrow: 1 },
  card: { marginBottom: 12 },
  cardContent: { gap: 4 },
  meta: { color: '#6b7280' },
  price: { marginTop: 6, color: '#2563eb' },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    gap: 8,
  },
  link: { color: '#2563eb', fontWeight: '600', marginTop: 8 },
});
