/**
 * Vehicle offer card for search results
 */

import { formatMillimes, type Offer } from '@drivetn/types';
import { useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { Card, Chip, Text } from 'react-native-paper';

import { useOfferStore } from '@/stores/offerStore';

interface OfferCardProps {
  offer: Offer;
}

export function OfferCard({ offer }: OfferCardProps): React.JSX.Element {
  const router = useRouter();
  const setSelected = useOfferStore((s) => s.setSelected);
  const cover = offer.photos.at(0);
  const priceLabel = formatMillimes(offer.dailyRateMillimes, 'fr');

  const onPress = (): void => {
    setSelected(offer);
    router.push({
      pathname: '/vehicles/[id]',
      params: { id: offer.vehicleId },
    });
  };

  return (
    <Card style={styles.card} onPress={onPress}>
      {cover !== undefined ? (
        <Card.Cover source={{ uri: cover.thumbUrl }} style={styles.cover} />
      ) : (
        <View style={[styles.cover, styles.coverPlaceholder]}>
          <Text variant="bodyMedium">Pas de photo</Text>
        </View>
      )}

      <Card.Content style={styles.content}>
        <Text variant="titleMedium" numberOfLines={1}>
          {offer.brand} {offer.model}
        </Text>
        <Text variant="bodySmall" style={styles.meta}>
          {offer.year} · {offer.transmission} · {offer.seats} places
        </Text>

        <View style={styles.chips}>
          {offer.airConditioning ? <Chip compact>Clim</Chip> : null}
          <Chip compact>{offer.fuel}</Chip>
        </View>

        <View style={styles.footer}>
          <Text variant="bodySmall" numberOfLines={1} style={styles.agency}>
            {offer.agency.name}
          </Text>
          <Text variant="titleSmall" style={styles.price}>
            {priceLabel}/jour
          </Text>
        </View>
      </Card.Content>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    marginBottom: 12,
  },
  cover: {
    height: 160,
  },
  coverPlaceholder: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#f3f4f6',
  },
  content: {
    paddingTop: 12,
    gap: 4,
  },
  meta: {
    color: '#6b7280',
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 8,
  },
  footer: {
    marginTop: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },
  agency: {
    flex: 1,
    color: '#6b7280',
  },
  price: {
    color: '#2563eb',
  },
});
