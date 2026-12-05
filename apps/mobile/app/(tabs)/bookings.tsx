/**
 * Bookings screen - User's reservations
 */

import { View, StyleSheet } from 'react-native';
import { Text } from 'react-native-paper';

export default function BookingsScreen() {
  return (
    <View style={styles.container}>
      <Text variant="headlineMedium">Mes Réservations</Text>
      <Text variant="bodyMedium" style={styles.subtitle}>
        À implémenter : liste des réservations
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: '#fff',
  },
  subtitle: {
    marginTop: 8,
    color: '#666',
  },
});
