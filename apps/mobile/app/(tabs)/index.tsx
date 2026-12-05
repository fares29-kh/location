/**
 * Search screen - Main screen for searching vehicles
 */

import { View, StyleSheet } from 'react-native';
import { Text, Searchbar } from 'react-native-paper';
import { useState } from 'react';

export default function SearchScreen() {
  const [searchQuery, setSearchQuery] = useState('');

  return (
    <View style={styles.container}>
      <Searchbar
        placeholder="Chercher une voiture, ville..."
        onChangeText={setSearchQuery}
        value={searchQuery}
        style={styles.searchbar}
      />

      <View style={styles.content}>
        <Text variant="headlineMedium">Recherche</Text>
        <Text variant="bodyMedium" style={styles.subtitle}>
          À implémenter : recherche et liste des offres
        </Text>
      </View>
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
  content: {
    padding: 16,
  },
  subtitle: {
    marginTop: 8,
    color: '#666',
  },
});
