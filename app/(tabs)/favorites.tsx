import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useFavorites } from '@/hooks/useFavorites';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useRouter } from 'expo-router';
import React from 'react';
import { FlatList, Image, Pressable, StyleSheet, View } from 'react-native';

export default function FavoritesScreen() {
  const colorScheme = useColorScheme() ?? 'light';
  const isDark = colorScheme === 'dark';
  const { favorites, isFavorite, toggleFavorite } = useFavorites();
  const router = useRouter();

  return (
    <ThemedView style={[styles.container, isDark && styles.darkContainer]}>
      <View style={styles.header}>
        <ThemedText style={styles.title}>Favoritos</ThemedText>
      </View>

      {favorites.length === 0 ? (
        <View style={styles.emptyContainer}>
          <View style={[styles.iconCircle, { backgroundColor: isDark ? '#2E7D3233' : '#E8F5E9' }]}>
            <Ionicons name="heart" size={48} color="#E53935" />
          </View>
          <ThemedText style={styles.emptyTitle}>Aún sin favoritos</ThemedText>
          <ThemedText style={styles.emptySubtitle} lightColor="#687076" darkColor="#98A2B3">
            Presiona el corazón en cualquier producto para guardarlo aquí.
          </ThemedText>
        </View>
      ) : (
        <FlatList
          data={favorites}
          keyExtractor={(item) => item.code}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          renderItem={({ item }) => (
            <Pressable
              style={[styles.card, isDark && styles.darkCard]}
              onPress={() => router.push(`/product/${item.code}`)}
            >
              <View style={styles.imageContainer}>
                {item.image_front_url || item.image_url ? (
                  <Image
                    source={{ uri: item.image_front_url || item.image_url }}
                    style={styles.productImage}
                  />
                ) : (
                  <View style={[styles.noImage, isDark && styles.darkNoImage]}>
                    <Ionicons name="fast-food" size={28} color="#888" />
                  </View>
                )}
              </View>
              <View style={styles.detailsContainer}>
                <ThemedText style={styles.productName} numberOfLines={2}>
                  {item.product_name || 'Producto sin nombre'}
                </ThemedText>
                <ThemedText style={styles.brandName} lightColor="#687076" darkColor="#98A2B3" numberOfLines={1}>
                  {item.brands || 'Marca desconocida'}
                </ThemedText>
              </View>
              <Pressable
                onPress={(e) => {
                  e.stopPropagation?.();
                  toggleFavorite(item);
                }}
                style={styles.heartButton}
                hitSlop={16}
              >
                <Ionicons
                  name={isFavorite(item.code) ? 'heart' : 'heart-outline'}
                  size={26}
                  color={isFavorite(item.code) ? '#E53935' : '#9BA1A6'}
                />
              </Pressable>
            </Pressable>
          )}
        />
      )}
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#E9E9EB',
  },
  darkContainer: {
    backgroundColor: '#121212',
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 16,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
  },
  listContent: {
    paddingHorizontal: 20,
    paddingBottom: 110,
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 40,
    paddingBottom: 80,
  },
  iconCircle: {
    width: 96,
    height: 96,
    borderRadius: 48,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
    maxWidth: 260,
  },
  card: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 12,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.03,
    shadowRadius: 8,
    elevation: 2,
    borderWidth: 1,
    borderColor: '#F0F0F0',
    alignItems: 'center',
  },
  darkCard: {
    backgroundColor: '#1E1E1E',
    borderColor: '#2A2A2A',
  },
  imageContainer: {
    width: 76,
    height: 76,
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: '#F9F9F9',
  },
  productImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  noImage: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#EAEAEA',
  },
  darkNoImage: {
    backgroundColor: '#2A2A2A',
  },
  detailsContainer: {
    flex: 1,
    paddingLeft: 12,
    justifyContent: 'center',
  },
  productName: {
    fontSize: 15,
    fontWeight: '700',
    marginBottom: 4,
  },
  brandName: {
    fontSize: 13,
  },
  heartButton: {
    paddingLeft: 10,
    paddingVertical: 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
