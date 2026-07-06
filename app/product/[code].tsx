import NutritionalTable from '@/components/NutritionalTable';
import ProductBarcode from '@/components/ProductBarcode';
import NutriScoreVisualizer from '@/components/NutriScoreVisualizer';
import EcoScoreVisualizer from '@/components/EcoScoreVisualizer';
import { ThemedText } from '@/components/themed-text';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useFavorites } from '@/hooks/useFavorites';
import { useProductDetail } from '@/hooks/useProductDetail';
import Ionicons from '@expo/vector-icons/Ionicons';
import { Image } from 'expo-image';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  Share,
  StatusBar,
  StyleSheet,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

// ─── Helpers ────────────────────────────────────────────────────────────────

function formatNum(val?: number, decimals = 1): string {
  if (val === undefined || val === null) return '—';
  return val % 1 === 0 ? `${val}` : val.toFixed(decimals);
}

function cleanAllergens(tags?: string[]): string {
  if (!tags || tags.length === 0) return '';
  return tags
    .map(t => t.replace(/^en:/, '').replace(/-/g, ' '))
    .map(t => t.charAt(0).toUpperCase() + t.slice(1))
    .join(', ');
}

// ─── Main Screen ─────────────────────────────────────────────────────────────

export default function ProductDetailScreen() {
  const { code } = useLocalSearchParams<{ code: string }>();
  const router = useRouter();
  const colorScheme = useColorScheme() ?? 'light';
  const isDark = colorScheme === 'dark';
  const insets = useSafeAreaInsets();

  const { data, isLoading, error } = useProductDetail(code ?? '');
  const { isFavorite, toggleFavorite } = useFavorites();

  const product = data?.product;

  const handleShare = async () => {
    if (!product) return;
    try {
      await Share.share({
        message: `${product.product_name || 'Producto'} — ${product.brands || ''}\nhttps://world.openfoodfacts.org/product/${code}`,
      });
    } catch (_) { }
  };

  const heroColor = isDark ? '#1A1A2E' : '#F0F0F5';

  return (
    <View style={[styles.screen, isDark && styles.darkScreen]}>
      <StatusBar barStyle="light-content" />

      {/* ── HEADER ── */}
      <View style={[styles.header, { paddingTop: insets.top + 8 }]}>
        <Pressable onPress={() => router.back()} style={styles.headerBtn} hitSlop={10}>
          <Ionicons name="arrow-back" size={24} color="#FFF" />
        </Pressable>
        <ThemedText style={styles.headerTitle} lightColor="#FFF" darkColor="#FFF" numberOfLines={1}>
          {product?.brands || 'Detalle'}
        </ThemedText>
        <Pressable onPress={handleShare} style={styles.headerBtn} hitSlop={10}>
          <Ionicons name="share-outline" size={24} color="#FFF" />
        </Pressable>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {isLoading ? (
          <View style={styles.centered}>
            <ActivityIndicator size="large" color="#007A4B" />
            <ThemedText style={styles.loadingText} lightColor="#687076" darkColor="#9BA1A6">
              Cargando producto...
            </ThemedText>
          </View>
        ) : error || !product ? (
          <View style={styles.centered}>
            <Ionicons name="alert-circle-outline" size={52} color="#D32F2F" />
            <ThemedText style={styles.errorText}>No se pudo cargar el producto.</ThemedText>
          </View>
        ) : (
          <>
            {/* ── HERO IMAGE ── */}
            <View style={[styles.hero, { backgroundColor: heroColor }]}>
              {product.image_front_url || product.image_url ? (
                <Image
                  source={{ uri: product.image_front_url || product.image_url }}
                  style={styles.heroImage}
                  contentFit="contain"
                />
              ) : (
                <View style={styles.heroPlaceholder}>
                  <Ionicons name="fast-food-outline" size={80} color={isDark ? '#444' : '#CCC'} />
                </View>
              )}
            </View>

            {/* ── MAIN CARD ── */}
            <View style={[styles.card, isDark && styles.darkCard]}>

              {/* Brand + Name row with heart button */}
              <View style={styles.titleRow}>
                <View style={styles.titleLeft}>
                  {product.brands && (
                    <ThemedText style={styles.brandLabel} lightColor="#687076" darkColor="#9BA1A6">
                      {product.brands.toUpperCase()}
                    </ThemedText>
                  )}
                  <ThemedText style={styles.productTitle}>
                    {product.product_name || 'Producto sin nombre'}
                  </ThemedText>
                  {product.quantity && (
                    <ThemedText style={styles.quantity} lightColor="#687076" darkColor="#9BA1A6">
                      {product.quantity}
                    </ThemedText>
                  )}
                </View>
                <Pressable
                  onPress={() => toggleFavorite({
                    code: product.code,
                    product_name: product.product_name,
                    brands: product.brands,
                    image_front_url: product.image_front_url,
                    image_url: product.image_url,
                  })}
                  style={styles.cardHeart}
                  hitSlop={10}
                >
                  <Ionicons
                    name="heart"
                    size={34}
                    color={isFavorite(product.code) ? '#E53935' : '#E0E0E0'}
                  />
                </Pressable>
              </View>

              {/* ── SCORES ROW ── */}
              {(product.nutriscore_grade || product.ecoscore_grade) ? (
                <View style={styles.scoresRow}>
                  <NutriScoreVisualizer score={product.nutriscore_grade} />
                  <EcoScoreVisualizer score={product.ecoscore_grade} />
                </View>
              ) : null}

              {/* ── QUICK MACROS ── */}
              {product.nutriments && (
                <View style={[styles.macrosRow, isDark && styles.darkMacrosRow]}>
                  <View style={styles.macroItem}>
                    <ThemedText style={styles.macroValue}>
                      {formatNum(product.nutriments.energy_kcal_100g ?? (product.nutriments.energy_100g ? product.nutriments.energy_100g / 4.184 : undefined), 0)} kcal
                    </ThemedText>
                    <ThemedText style={styles.macroLabel} lightColor="#687076" darkColor="#9BA1A6">energía</ThemedText>
                  </View>
                  <View style={styles.macroDivider} />
                  <View style={styles.macroItem}>
                    <ThemedText style={styles.macroValue}>{formatNum(product.nutriments.fat_100g)}g</ThemedText>
                    <ThemedText style={styles.macroLabel} lightColor="#687076" darkColor="#9BA1A6">grasas</ThemedText>
                  </View>
                  <View style={styles.macroDivider} />
                  <View style={styles.macroItem}>
                    <ThemedText style={styles.macroValue}>{formatNum(product.nutriments.carbohydrates_100g)}g</ThemedText>
                    <ThemedText style={styles.macroLabel} lightColor="#687076" darkColor="#9BA1A6">carbos</ThemedText>
                  </View>
                  <View style={styles.macroDivider} />
                  <View style={styles.macroItem}>
                    <ThemedText style={styles.macroValue}>{formatNum(product.nutriments.proteins_100g)}g</ThemedText>
                    <ThemedText style={styles.macroLabel} lightColor="#687076" darkColor="#9BA1A6">proteína</ThemedText>
                  </View>
                </View>
              )}

              {/* ── INGREDIENTS ── */}
              <View style={styles.section}>
                <View style={styles.sectionHeader}>
                  <Ionicons name="leaf" size={18} color="#007A4B" style={{ marginRight: 6 }} />
                  <ThemedText style={styles.sectionTitle}>Ingredientes</ThemedText>
                </View>
                {product.ingredients_text ? (
                  <ThemedText style={styles.ingredientsText} lightColor="#444" darkColor="#CCC">
                    {product.ingredients_text}
                  </ThemedText>
                ) : (
                  <View style={[styles.warningBox, isDark && styles.darkWarningBox]}>
                    <Ionicons name="alert-circle-outline" size={20} color="#FFA000" style={{ marginRight: 8 }} />
                    <ThemedText style={styles.warningText} lightColor="#FFA000" darkColor="#FFB300">
                      Sin información
                    </ThemedText>
                  </View>
                )}
              </View>

              {/* ── ALLERGENS ── */}
              {product.allergens_tags && product.allergens_tags.length > 0 && (
                <View style={styles.allergenRow}>
                  <Ionicons name="warning-outline" size={14} color="#9BA1A6" style={{ marginRight: 5, marginTop: 1 }} />
                  <ThemedText style={styles.allergenSimpleText} lightColor="#687076" darkColor="#9BA1A6">
                    Alérgenos: {cleanAllergens(product.allergens_tags)}
                  </ThemedText>
                </View>
              )}

              {/* ── NUTRITIONAL TABLE COMPONENT ── */}
              {product.nutriments && Object.keys(product.nutriments).length > 0 ? (
                <NutritionalTable
                  nutriments={product.nutriments}
                  servingSize={product.serving_size}
                />
              ) : (
                <View style={styles.section}>
                  <View style={styles.sectionHeader}>
                    <Ionicons name="bar-chart" size={18} color="#007A4B" style={{ marginRight: 6 }} />
                    <ThemedText style={styles.sectionTitle}>Valores nutricionales</ThemedText>
                  </View>
                  <View style={[styles.warningBox, isDark && styles.darkWarningBox]}>
                    <Ionicons name="alert-circle-outline" size={20} color="#FFA000" style={{ marginRight: 8 }} />
                    <ThemedText style={styles.warningText} lightColor="#FFA000" darkColor="#FFB300">
                      Sin información
                    </ThemedText>
                  </View>
                </View>
              )}

              {/* ── BARCODE COMPONENT ── */}
              <ProductBarcode code={product.code} />

              {/* Source note */}
              <View style={styles.sourceNote}>
                <Ionicons name="information-circle-outline" size={13} color="#9BA1A6" style={{ marginRight: 4 }} />
                <ThemedText style={styles.sourceNoteText} lightColor="#9BA1A6" darkColor="#687076">
                  Datos de Open Food Facts · openfoodfacts.org
                </ThemedText>
              </View>
            </View>
          </>
        )}
      </ScrollView>
    </View>
  );
}

// ─── Styles ──────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#E9E9EB' },
  darkScreen: { backgroundColor: '#121212' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 8,
    paddingBottom: 10,
    paddingHorizontal: 16,
    backgroundColor: '#007A4B',
    zIndex: 10,
  },
  headerBtn: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.15)',
  },
  headerTitle: {
    flex: 1,
    textAlign: 'center',
    fontSize: 16,
    fontWeight: '700',
    marginHorizontal: 12,
    letterSpacing: 0.3,
  },
  scroll: { flex: 1 },
  scrollContent: { paddingBottom: 0 },
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingVertical: 80 },
  loadingText: { marginTop: 16, fontSize: 14 },
  errorText: { marginTop: 12, fontSize: 15, color: '#D32F2F', textAlign: 'center', paddingHorizontal: 40 },

  hero: {
    height: 280,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  heroImage: { width: '80%', height: '90%' },
  heroPlaceholder: { alignItems: 'center', justifyContent: 'center', flex: 1 },

  card: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    marginTop: -20,
    paddingHorizontal: 20,
    paddingTop: 28,
    paddingBottom: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
  },
  darkCard: { backgroundColor: '#1C1C1E' },

  brandLabel: { fontSize: 12, fontWeight: '700', letterSpacing: 1.2, marginBottom: 6 },
  productTitle: { fontSize: 24, fontWeight: '800', lineHeight: 30, marginBottom: 4 },
  quantity: { fontSize: 13, marginBottom: 20 },

  titleRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 4,
  },
  titleLeft: { flex: 1, marginRight: 12 },
  cardHeart: {
    paddingTop: 4,
    alignItems: 'center',
    justifyContent: 'flex-start',
  },

  macrosRow: {
    flexDirection: 'row',
    backgroundColor: '#F5F5F7',
    borderRadius: 16,
    paddingVertical: 14,
    paddingHorizontal: 8,
    marginBottom: 24,
    alignItems: 'center',
  },
  darkMacrosRow: { backgroundColor: '#2C2C2E' },
  macroItem: { flex: 1, alignItems: 'center' },
  macroValue: { fontSize: 15, fontWeight: '700' },
  macroLabel: { fontSize: 10, marginTop: 2 },
  macroDivider: { width: 1, height: 30, backgroundColor: '#DDDDE0' },

  section: { marginBottom: 24 },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 10 },
  sectionTitle: { fontSize: 16, fontWeight: '700' },

  ingredientsText: { fontSize: 14, lineHeight: 22 },

  allergenRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 20,
  },
  allergenSimpleText: { fontSize: 13, lineHeight: 18, flex: 1 },

  sourceNote: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 8,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#EBEBEB',
  },
  sourceNoteText: { fontSize: 11 },
  scoresRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 24,
  },
  warningBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF8E1',
    borderRadius: 14,
    padding: 12,
    borderWidth: 1,
    borderColor: '#FFE082',
    marginTop: 4,
  },
  darkWarningBox: {
    backgroundColor: '#2C2000',
    borderColor: '#5D4000',
  },
  warningText: {
    fontSize: 14,
    fontWeight: '700',
  },
});