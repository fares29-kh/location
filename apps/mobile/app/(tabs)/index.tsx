/**
 * Search screen - vehicle offers from the public API
 */

import type { OfferSearch } from '@drivetn/types';
import { useMemo, useState } from 'react';
import { FlatList, RefreshControl, StyleSheet, View } from 'react-native';
import { ActivityIndicator, Searchbar, Text } from 'react-native-paper';

import { OfferCard } from '@/components/OfferCard';
import { useOffers } from '@/hooks/useOffers';

export default function SearchScreen() {
  const [location, setLocation] = useState('');
  const [submittedLocation, setSubmittedLocation] = useState('');

  const filters = useMemo<OfferSearch>(() => {
    const trimmed = submittedLocation.trim();
    return trimmed.length > 0 ? { location: trimmed } : {};
  }, [submittedLocation]);

  const { data, isLoading, isFetching, isError, refetch, error } = useOffers(filters);
  const offers = data?.offers ?? [];

  return (
    <View style={styles.container}>
      <Searchbar
        placeholder="Lieu (aéroport, ville...)"
        value={location}
        onChangeText={setLocation}
        onSubmitEditing={() => {
          setSubmittedLocation(location);
        }}
        onIconPress={() => {
          setSubmittedLocation(location);
        }}
        style={styles.searchbar}
      />

      {isLoading ? (
        <View style={styles.center}>
          <ActivityIndicator />
          <Text style={styles.hint}>Chargement des offres…</Text>
        </View>
      ) : isError ? (
        <View style={styles.center}>
          <Text variant="titleMedium">Impossible de charger les offres</Text>
          <Text style={styles.hint}>
            {error instanceof Error ? error.message : 'Erreur réseau'}
          </Text>
          <Text style={styles.link} onPress={() => void refetch()}>
            Réessayer
          </Text>
        </View>
      ) : (
        <FlatList
          data={offers}
          keyExtractor={(item) => item.vehicleId}
          contentContainerStyle={styles.list}
          refreshControl={
            <RefreshControl
              refreshing={isFetching && !isLoading}
              onRefresh={() => void refetch()}
            />
          }
          ListEmptyComponent={
            <View style={styles.center}>
              <Text variant="titleMedium">Aucune offre</Text>
              <Text style={styles.hint}>Essayez un autre lieu ou retirez le filtre.</Text>
            </View>
          }
          ListHeaderComponent={
            <Text variant="bodyMedium" style={styles.count}>
              {offers.length} véhicule{offers.length > 1 ? 's' : ''}
              {data?.days ? ` · ${data.days} jour${data.days > 1 ? 's' : ''}` : ''}
            </Text>
          }
          renderItem={({ item }) => <OfferCard offer={item} />}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  searchbar: {
    margin: 16,
  },
  list: {
    paddingHorizontal: 16,
    paddingBottom: 24,
  },
  count: {
    marginBottom: 12,
    color: '#6b7280',
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    gap: 8,
  },
  hint: {
    color: '#6b7280',
    textAlign: 'center',
  },
  link: {
    marginTop: 8,
    color: '#2563eb',
    fontWeight: '600',
  },
});
