/**
 * Search screen - vehicle offers from the public API
 */

import type { OfferSearch } from '@drivetn/types';
import { useState } from 'react';
import { FlatList, RefreshControl, StyleSheet, View } from 'react-native';
import { ActivityIndicator, Button, Searchbar, Text, TextInput } from 'react-native-paper';

import { OfferCard } from '@/components/OfferCard';
import { useOffers } from '@/hooks/useOffers';

export default function SearchScreen() {
  const [location, setLocation] = useState('');
  const [pickup, setPickup] = useState('');
  const [returnDate, setReturnDate] = useState('');
  const [filters, setFilters] = useState<OfferSearch>({});

  const applyFilters = (): void => {
    const next: OfferSearch = {};
    const trimmedLocation = location.trim();
    const trimmedPickup = pickup.trim();
    const trimmedReturn = returnDate.trim();
    if (trimmedLocation.length > 0) next.location = trimmedLocation;
    if (/^\d{4}-\d{2}-\d{2}$/.test(trimmedPickup)) next.pickup = trimmedPickup;
    if (/^\d{4}-\d{2}-\d{2}$/.test(trimmedReturn)) next.return = trimmedReturn;
    setFilters(next);
  };

  const { data, isLoading, isFetching, isError, refetch, error } = useOffers(filters);
  const offers = data?.offers ?? [];

  return (
    <View style={styles.container}>
      <View style={styles.filters}>
        <Searchbar
          placeholder="Lieu slug (ex: tunis-aeroport)"
          value={location}
          onChangeText={setLocation}
          onSubmitEditing={applyFilters}
          onIconPress={applyFilters}
        />
        <View style={styles.dates}>
          <TextInput
            label="Début YYYY-MM-DD"
            mode="outlined"
            dense
            value={pickup}
            onChangeText={setPickup}
            style={styles.dateInput}
          />
          <TextInput
            label="Fin YYYY-MM-DD"
            mode="outlined"
            dense
            value={returnDate}
            onChangeText={setReturnDate}
            style={styles.dateInput}
          />
        </View>
        <Button mode="contained-tonal" onPress={applyFilters}>
          Rechercher
        </Button>
      </View>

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
  filters: {
    padding: 16,
    gap: 10,
  },
  dates: {
    flexDirection: 'row',
    gap: 8,
  },
  dateInput: {
    flex: 1,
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
