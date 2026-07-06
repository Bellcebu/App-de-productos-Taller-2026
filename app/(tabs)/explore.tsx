import BarcodeScannerModal from '@/components/BarcodeScannerModal';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useFavorites } from '@/hooks/useFavorites';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, Image, Pressable, StyleSheet, TextInput, View } from 'react-native';

interface SearchProduct {
  code: string;
  product_name?: string;
  brands?: string;
  image_front_url?: string;
  image_url?: string;
}

export default function SearchScreen() {
  const colorScheme = useColorScheme() ?? 'light';
  const isDark = colorScheme === 'dark';
  const { isFavorite, toggleFavorite, tick } = useFavorites();
  const router = useRouter();

  const [query, setQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [products, setProducts] = useState<SearchProduct[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Pagination & Scanner states
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [totalCount, setTotalCount] = useState<number | null>(null);
  const [scannerVisible, setScannerVisible] = useState(false);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedQuery(query);
    }, 600);

    return () => {
      clearTimeout(handler);
    };
  }, [query]);

  // Reset pagination state when query changes
  useEffect(() => {
    setPage(1);
    setHasMore(true);
    setTotalCount(null);
  }, [debouncedQuery]);

  useEffect(() => {
    let active = true;
    const searchProducts = async () => {
      if (!debouncedQuery.trim()) {
        setProducts([]);
        setTotalCount(null);
        return;
      }

      if (page === 1) {
        setLoading(true);
      } else {
        setLoadingMore(true);
      }
      setError(null);

      const maxRetries = 2;
      let attempt = 0;
      let success = false;

      while (attempt <= maxRetries && !success) {
        try {
          const url = `https://ar.openfoodfacts.org/cgi/search.pl?search_terms=${encodeURIComponent(
            debouncedQuery
          )}&search_simple=1&action=process&json=1&page=${page}&page_size=10&fields=code,product_name,brands,image_front_url,image_url&lc=es`;

          const controller = new AbortController();
          const timeoutId = setTimeout(() => controller.abort(), 8000);

          const res = await fetch(url, {
            signal: controller.signal,
            headers: {
              'User-Agent': 'DigitalEpicurean - Expo Mobile App - Version 1.0.0',
            },
          });

          clearTimeout(timeoutId);

          if (!res.ok) throw new Error('Error al conectar con el servidor');
          const data = await res.json();
          if (!active) return;

          const newProducts = data.products || [];
          setProducts(prev => (page === 1 ? newProducts : [...prev, ...newProducts]));
          setHasMore(newProducts.length === 10);
          if (page === 1) {
            setTotalCount(data.count || 0);
          }
          success = true;
        } catch (err: any) {
          attempt++;
          if (attempt > maxRetries) {
            if (err.name === 'AbortError') {
              setError('La búsqueda tardó demasiado. Por favor, intenta de nuevo.');
            } else {
              setError(err.message || 'Error al buscar productos');
            }
          } else {
            await new Promise(resolve => setTimeout(resolve, 1000));
          }
        }
      }
      
      if (active) {
        setLoading(false);
        setLoadingMore(false);
      }
    };

    searchProducts();

    return () => {
      active = false;
    };
  }, [debouncedQuery, page]);

  const loadMore = () => {
    if (!loading && !loadingMore && hasMore && debouncedQuery.trim()) {
      setPage(prev => prev + 1);
    }
  };

  const renderFooter = () => {
    if (!loadingMore) return null;
    return (
      <View style={styles.footerLoader}>
        <ActivityIndicator size="small" color="#2E7D32" />
      </View>
    );
  };

  return (
    <ThemedView style={[styles.container, isDark && styles.darkContainer]}>
      <View style={styles.header}>
        <ThemedText style={styles.title}>Buscar</ThemedText>

        <View style={styles.searchRow}>
          <View style={[styles.searchBar, isDark && styles.darkSearchBar, { flex: 1 }]}>
            <Ionicons name="search" size={20} color="#687076" style={styles.searchIcon} />
            <TextInput
              value={query}
              onChangeText={setQuery}
              placeholder="¿Cuál producto deseas?"
              placeholderTextColor="#888"
              style={[styles.input, isDark && styles.darkInput]}
              autoCapitalize="none"
            />
            {query.length > 0 && (
              <Pressable onPress={() => setQuery('')}>
                <Ionicons name="close-circle" size={18} color="#888" />
              </Pressable>
            )}
          </View>
          <Pressable
            style={[styles.barcodeButton, isDark && styles.darkBarcodeButton]}
            onPress={() => setScannerVisible(true)}
          >
            <Ionicons name="barcode-outline" size={24} color={isDark ? '#ECEDEE' : '#11181C'} />
          </Pressable>
        </View>

        {totalCount !== null && totalCount > 0 && (
          <ThemedText style={styles.resultsCount} lightColor="#687076" darkColor="#98A2B3">
            {`${totalCount.toLocaleString()} productos encontrados`}
          </ThemedText>
        )}
      </View>

      {loading ? (
        <View style={styles.loaderContainer}>
          <ActivityIndicator size="large" color="#2E7D32" />
          <ThemedText style={styles.loadingText} lightColor="#687076" darkColor="#98A2B3">
            Trayendo productos...
          </ThemedText>
        </View>
      ) : error ? (
        <View style={styles.errorContainer}>
          <Ionicons name="alert-circle" size={48} color="#D32F2F" />
          <ThemedText style={styles.errorText}>{error}</ThemedText>
        </View>
      ) : products.length > 0 ? (
        <FlatList
          data={products}
          keyExtractor={(item) => item.code}
          extraData={tick}
          contentContainerStyle={styles.listContent}
          onEndReached={loadMore}
          onEndReachedThreshold={0.4}
          ListFooterComponent={renderFooter}
          renderItem={({ item }) => (
            <Pressable
              style={[styles.card, isDark && styles.darkCard]}
              onPress={() => router.push(`/product/${item.code}`)}
            >
              <View style={styles.imageContainer}>
                {item.image_front_url || item.image_url ? (
                  <Image source={{ uri: item.image_front_url || item.image_url }} style={styles.productImage} />
                ) : (
                  <View style={[styles.noImage, isDark && styles.darkNoImage]}>
                    <Ionicons name="nutrition" size={32} color="#888" />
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
                  toggleFavorite({
                    code: item.code,
                    product_name: item.product_name,
                    brands: item.brands,
                    image_front_url: item.image_front_url,
                    image_url: item.image_url,
                  });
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
      ) : debouncedQuery.trim() ? (
        <View style={styles.emptyContainer}>
          <Ionicons name="search" size={48} color="#888" />
          <ThemedText style={styles.emptyText} lightColor="#687076" darkColor="#98A2B3">{`No se encontraron productos para "${debouncedQuery}"`}</ThemedText>
        </View>
      ) : (
        <View style={styles.emptyContainer}>
          <Ionicons name="fast-food-outline" size={60} color="#2E7D32" style={{ opacity: 0.8 }} />
          <ThemedText style={styles.emptyText} lightColor="#687076" darkColor="#98A2B3">Ingrese un producto</ThemedText>
        </View>
      )}

      <BarcodeScannerModal
        visible={scannerVisible}
        onClose={() => setScannerVisible(false)}
        onProductScanned={(code) => {
          router.push(`/product/${code}`);
        }}
      />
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
    paddingBottom: 15,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    paddingHorizontal: 15,
    height: 52,
    borderWidth: 1,
    borderColor: '#E6E6E6',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.03,
    shadowRadius: 6,
    elevation: 2,
  },
  darkSearchBar: {
    backgroundColor: '#1E1E1E',
    borderColor: '#333333',
  },
  searchIcon: {
    marginRight: 10,
  },
  input: {
    flex: 1,
    fontSize: 16,
    color: '#11181C',
  },
  darkInput: {
    color: '#ECEDEE',
  },
  barcodeButton: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    width: 52,
    height: 52,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 10,
    borderWidth: 1,
    borderColor: '#E6E6E6',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.03,
    shadowRadius: 6,
    elevation: 2,
  },
  darkBarcodeButton: {
    backgroundColor: '#1E1E1E',
    borderColor: '#333333',
  },
  resultsCount: {
    fontSize: 13,
    fontWeight: '600',
    marginTop: 12,
    marginLeft: 4,
  },
  loaderContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  loadingText: {
    marginTop: 15,
    fontSize: 15,
  },
  footerLoader: {
    paddingVertical: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  errorText: {
    marginTop: 10,
    color: '#D32F2F',
    textAlign: 'center',
  },
  listContent: {
    paddingHorizontal: 20,
    paddingBottom: 110,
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
    width: 80,
    height: 80,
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
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 4,
  },
  brandName: {
    fontSize: 13,
    marginBottom: 6,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  emptyText: {
    marginTop: 15,
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 22,
  },
  heartButton: {
    paddingLeft: 10,
    paddingVertical: 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
