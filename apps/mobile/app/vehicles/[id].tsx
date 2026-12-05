/**
 * Vehicle offer detail + booking entry point
 */

import { formatMillimes } from '@drivetn/types';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect } from 'react';
import { Image, ScrollView, StyleSheet, View } from 'react-native';
import { ActivityIndicator, Button, Chip, Text } from 'react-native-paper';
import { useQuery } from '@tanstack/react-query';

import { offersApi } from '@/api/offers';
import { labelFr } from '@/lib/locale';
import { useOfferStore } from '@/stores/offerStore';

export default function VehicleDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const offer = useOfferStore((s) => s.selected);
  const vehicleId = typeof id === 'string' ? id : '';

  const availabilityQuery = useQuery({
    queryKey: ['offers', 'availability', vehicleId],
    queryFn: () => offersApi.availability(vehicleId),
    enabled: vehicleId.length > 0,
  });

  useEffect(() => {
    if (offer !== null && offer.vehicleId !== vehicleId) {
      useOfferStore.getState().setSelected(null);
    }
  }, [offer, vehicleId]);

  if (offer?.vehicleId !== vehicleId) {
    return (
      <View style={styles.center}>
        <Text variant="titleMedium">Offre introuvable</Text>
        <Text style={styles.hint}>Revenez à la recherche et sélectionnez un véhicule.</Text>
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

  const cover = offer.photos.at(0);
  const price = formatMillimes(offer.dailyRateMillimes, 'fr');

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {cover !== undefined ? (
        <Image source={{ uri: cover.url }} style={styles.hero} resizeMode="cover" />
      ) : (
        <View style={[styles.hero, styles.heroPlaceholder]}>
          <Text>Pas de photo</Text>
        </View>
      )}

      <Text variant="headlineSmall">
        {offer.brand} {offer.model}
      </Text>
      <Text variant="bodyMedium" style={styles.meta}>
        {offer.year} · {offer.transmission} · {offer.fuel} · {offer.seats} places
      </Text>

      <View style={styles.chips}>
        {offer.airConditioning ? <Chip compact>Climatisation</Chip> : null}
        <Chip compact>{offer.category}</Chip>
        {offer.mileageLimitKm === null ? (
          <Chip compact>Km illimité</Chip>
        ) : (
          <Chip compact>{offer.mileageLimitKm} km/jour</Chip>
        )}
      </View>

      <View style={styles.section}>
        <Text variant="titleMedium">{price} / jour</Text>
        <Text variant="bodySmall" style={styles.meta}>
          Caution : {formatMillimes(offer.depositMillimes, 'fr')}
        </Text>
      </View>

      <View style={styles.section}>
        <Text variant="titleMedium">{offer.agency.name}</Text>
        <Text variant="bodySmall" style={styles.meta}>
          {offer.agency.address}
        </Text>
        {offer.agency.rating !== null ? (
          <Text variant="bodySmall" style={styles.meta}>
            Note {offer.agency.rating.toFixed(1)} / 5 ({offer.agency.reviewsCount} avis)
          </Text>
        ) : null}
      </View>

      <View style={styles.section}>
        <Text variant="titleMedium">Lieux de prise en charge</Text>
        {offer.pickupLocations.map((loc) => (
          <Text key={loc.slug} variant="bodyMedium">
            · {labelFr(loc.name)}
          </Text>
        ))}
      </View>

      <View style={styles.section}>
        <Text variant="titleMedium">Indisponibilités</Text>
        {availabilityQuery.isLoading ? (
          <ActivityIndicator />
        ) : availabilityQuery.data?.unavailable.length ? (
          availabilityQuery.data.unavailable.map((range) => (
            <Text key={`${range.pickup}-${range.return}`} variant="bodyMedium">
              · {range.pickup} → {range.return}
            </Text>
          ))
        ) : (
          <Text variant="bodyMedium" style={styles.meta}>
            Aucune période bloquée connue.
          </Text>
        )}
      </View>

      <Button
        mode="contained"
        style={styles.cta}
        onPress={() => {
          router.push({
            pathname: '/bookings/new',
            params: { vehicleId: offer.vehicleId },
          });
        }}
      >
        Demander une réservation
      </Button>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  content: { padding: 16, paddingBottom: 40, gap: 8 },
  hero: { width: '100%', height: 220, borderRadius: 12, marginBottom: 12 },
  heroPlaceholder: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#f3f4f6',
  },
  meta: { color: '#6b7280' },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginVertical: 8 },
  section: { marginTop: 12, gap: 4 },
  cta: { marginTop: 24 },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    gap: 12,
    backgroundColor: '#fff',
  },
  hint: { color: '#6b7280', textAlign: 'center' },
});
