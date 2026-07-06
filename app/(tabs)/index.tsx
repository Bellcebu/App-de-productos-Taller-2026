import { BrandCard } from '@/components/BrandCard';
import { CategoryCard } from '@/components/CategoryCard';
import { ThemedText } from '@/components/themed-text';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useFavorites } from '@/hooks/useFavorites';
import { useFoodFacts } from '@/hooks/useFoodFacts';
import Ionicons from '@expo/vector-icons/Ionicons';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const CATEGORIES = [
  {
    id: 'beverages',
    name: 'bebidas',
    color: '#2196F3',
    icon: 'glass-cocktail' as const,
    textColor: '#FFFFFF',
    searchTerm: 'beverages',
  },
  {
    id: 'dairies',
    name: 'lácteos',
    color: '#FFE082',
    icon: 'egg-outline' as const,
    textColor: '#5D4037', 
    searchTerm: 'dairies',
  },
  {
    id: 'snacks',
    name: 'snacks',
    color: '#E91E63', 
    icon: 'cookie' as const,
    textColor: '#FFFFFF',
    searchTerm: 'snacks',
  },
  {
    id: 'breakfasts',
    name: 'desayunos',
    color: '#FF9800', 
    icon: 'coffee' as const,
    textColor: '#FFFFFF',
    searchTerm: 'breakfasts',
  },
  {
    id: 'desserts',
    name: 'postres',
    color: '#9C27B0', 
    icon: 'ice-cream' as const,
    textColor: '#FFFFFF',
    searchTerm: 'desserts',
  },
  {
    id: 'chocolates',
    name: 'chocolates',
    color: '#3E2723', 
    icon: 'candy' as const,
    textColor: '#FFFFFF',
    searchTerm: 'chocolates',
  },
  {
    id: 'biscuits-and-cakes',
    name: 'galletas y pasteles',
    color: '#8D6E63',
    icon: 'cake-variant' as const,
    textColor: '#FFFFFF',
    searchTerm: 'biscuits',
  },
  {
    id: 'cereals-and-potatoes',
    name: 'cereales y papas',
    color: '#009688', 
    icon: 'barley' as const,
    textColor: '#FFFFFF',
    searchTerm: 'cereals',
  },
  {
    id: 'meals',
    name: 'comidas',
    color: '#E53935', 
    icon: 'food' as const,
    textColor: '#FFFFFF',
    searchTerm: 'meals',
  },
  {
    id: 'plant-based-foods',
    name: 'alimentos vegetales',
    color: '#4CAF50', 
    icon: 'leaf' as const,
    textColor: '#FFFFFF',
    searchTerm: 'plant-based-foods',
  },
];

const TASTE_TAGS = [
  'chocolates',
  'galletas',
  'salsas',
  'pastas',
  'mermeladas',
  'panes',
];

const TASTE_API_MAPPING: Record<string, string> = {
  'chocolates': 'chocolates',
  'galletas': 'biscuits',
  'salsas': 'sauces',
  'pastas': 'pastas',
  'mermeladas': 'jams',
  'panes': 'breads',
};

const BRANDS = [
  { id: 'nestle', name: 'nestle', logoText: 'Nestlé', logoBg: '#FFFFFF', logoColor: '#3A3A3A', logoUrl: 'https://1000marcas.net/wp-content/uploads/2020/01/Nestle-Log%D0%BE.png', logoSize: 128 },
  { id: 'coca-cola', name: 'coca-cola', logoText: 'Coca-Cola', logoBg: '#FFEBEE', logoColor: '#C62828', logoUrl: 'https://upload.wikimedia.org/wikipedia/commons/2/24/Coca-Cola_bottle_cap.svg', logoSize: 140 },
  { id: 'pepsi', name: 'pepsi', logoText: 'Pepsi', logoBg: '#E8EAF6', logoColor: '#1A237E', logoUrl: 'https://images.icon-icons.com/2699/PNG/512/pepsi_logo_icon_168910.png', logoSize: 140 },
  { id: 'danone', name: 'danone', logoText: 'Danone', logoBg: '#E0F7FA', logoColor: '#006064', logoUrl: 'https://www.servicenow.com/content/dam/servicenow-assets/public/en-us/digital-graphics/ds-logos/logo-danone.png', logoSize: 93 },
  { id: 'kelloggs', name: 'kelloggs', logoText: "Kellogg's", logoBg: '#FCE4EC', logoColor: '#880E4F', logoUrl: 'https://1000marcas.net/wp-content/uploads/2020/02/logo-Kelloggs.png', logoSize: 131 },
  { id: 'unilever', name: 'unilever', logoText: 'Unilever', logoBg: '#ECEFF1', logoColor: '#37474F', logoUrl: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTNaR79LXUPmhW-vLt2KXuae7o8b7obcoTQ5Q&s', logoSize: 140 },
  { id: 'mondelez', name: 'mondelez', logoText: 'Mondelēz', logoBg: '#EDE7F6', logoColor: '#4A148C', logoUrl: 'https://w7.pngwing.com/pngs/847/736/png-transparent-mondelez-international-india-logo-business-brand-india-purple-violet-text-thumbnail.png', logoSize: 140 },
  { id: 'mars', name: 'mars', logoText: 'Mars', logoBg: '#E8F5E9', logoColor: '#1B5E20', logoUrl: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcT5p6iE90Bs0_I2JvujlurMVDCwIswka20gYg&s', logoSize: 140 },
  { id: 'ferrero', name: 'ferrero', logoText: 'Ferrero', logoBg: '#FFFDE7', logoColor: '#F57F17', logoUrl: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRLz0Din3fEG-CgJ0JvJRT90QXftZoqG5L5qA&s', logoSize: 131 },
  { id: 'lactalis', name: 'lactalis', logoText: 'Lactalis', logoBg: '#EFEBE9', logoColor: '#4E342E', logoUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/9/9f/Lactalis_logo.svg/3840px-Lactalis_logo.svg.png', logoSize: 131 },
];

const COUNTRIES = [
  { code: 'world', name: 'Mundo (Global)', flag: '🌎', subdomain: 'world' },
  { code: 'ar', name: 'Argentina', flag: '🇦🇷', subdomain: 'ar' },
  { code: 'es', name: 'España', flag: '🇪🇸', subdomain: 'es' },
  { code: 'mx', name: 'México', flag: '🇲🇽', subdomain: 'mx' },
  { code: 'us', name: 'Estados Unidos', flag: '🇺🇸', subdomain: 'us' },
  { code: 'br', name: 'Brasil', flag: '🇧🇷', subdomain: 'br' },
  { code: 'fr', name: 'Francia', flag: '🇫🇷', subdomain: 'fr' },
];

export default function HomeScreen() {
  const colorScheme = useColorScheme() ?? 'light';
  const isDark = colorScheme === 'dark';

  const [modalVisible, setModalVisible] = useState(false);
  const [activeQuery, setActiveQuery] = useState<{ type: 'category' | 'brand' | 'label'; value: string; labelName: string } | null>(null);
  
  const [selectedCountry, setSelectedCountry] = useState('ar');
  const [countryModalVisible, setCountryModalVisible] = useState(false);

  const { isFavorite, toggleFavorite, tick } = useFavorites();
  const router = useRouter();
  const { data: foodData, isLoading, error } = useFoodFacts(
    activeQuery?.type || 'category',
    activeQuery?.value || '',
    selectedCountry
  );

  const handleOpenQuery = (type: 'category' | 'brand' | 'label', value: string, labelName: string) => {
    const apiValue = type === 'label' ? (TASTE_API_MAPPING[value] || value) : value;
    setActiveQuery({ type, value: apiValue, labelName });
    setModalVisible(true);
  };

  return (
    <SafeAreaView style={[styles.safeArea, isDark && styles.darkSafeArea]}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.categoriesHeader}>
          <ThemedText style={styles.categoriesTitle}>Categorías</ThemedText>
          <Pressable 
            style={[styles.worldButton, isDark && styles.darkWorldButton]} 
            onPress={() => setCountryModalVisible(true)}
          >
            <ThemedText style={styles.worldButtonText}>
              {COUNTRIES.find(c => c.subdomain === selectedCountry)?.flag || '🌎'}
            </ThemedText>
            <Ionicons name="globe-outline" size={20} color={isDark ? '#ECEDEE' : '#11181C'} style={{ marginLeft: 6 }} />
          </Pressable>
        </View>

        <View style={styles.gridContainer}>
          {CATEGORIES.map((category) => (
            <CategoryCard
              key={category.id}
              category={category}
              onPress={() => handleOpenQuery('category', category.searchTerm, category.name)}
            />
          ))}
        </View>

        <View style={styles.sectionHeader}>
          <ThemedText style={styles.sectionTitle}>Refinar por gusto</ThemedText>
        </View>

        <View style={styles.chipsContainer}>
          {TASTE_TAGS.map((tag) => (
            <Pressable
              key={tag}
              style={[styles.tasteChip, isDark && styles.darkTasteChip]}
              onPress={() => handleOpenQuery('category', TASTE_API_MAPPING[tag] || tag, `productos: ${tag}`)}
            >
              <ThemedText style={[styles.tasteChipText, isDark && styles.darkTasteChipText]}>
                {tag}
              </ThemedText>
            </Pressable>
          ))}
        </View>

        <View style={styles.sectionHeaderNoMargin}>
          <ThemedText style={styles.sectionTitle}>Marcas globales</ThemedText>
        </View>

        <View style={styles.gridContainer}>
          {BRANDS.map((brand) => (
            <BrandCard
              key={brand.id}
              brand={brand}
              isDark={isDark}
              onPress={() => handleOpenQuery('brand', brand.name, brand.logoText)}
            />
          ))}
        </View>
      </ScrollView>

      <Modal
        visible={modalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <Pressable style={styles.modalDismissArea} onPress={() => setModalVisible(false)} />
          <View style={[styles.modalSheet, isDark && styles.darkModalSheet]}>
            <View style={[styles.modalHandle, isDark && styles.darkHandle]} />

            <View style={styles.modalHeader}>
              <View>
                <ThemedText style={styles.modalTitle} numberOfLines={1}>
                  {activeQuery?.labelName || 'Selecciones Curadas'}
                </ThemedText>
              </View>
              <Pressable
                style={[styles.closeButton, isDark && styles.darkCloseButton]}
                onPress={() => setModalVisible(false)}
              >
                <Ionicons name="close" size={20} color={isDark ? '#FFF' : '#000'} />
              </Pressable>
            </View>

            {isLoading ? (
              <View style={styles.modalLoader}>
                <ActivityIndicator size="large" color="#007A4B" />
                <ThemedText style={styles.modalLoaderText} lightColor="#687076" darkColor="#9BA1A6">
                  Trayendo productos...
                </ThemedText>
              </View>
            ) : error ? (
              <View style={styles.modalLoader}>
                <Ionicons name="alert-circle" size={40} color="#D32F2F" />
                <ThemedText style={styles.modalErrorText}>{error.message || 'Error al cargar la base de datos pública.'}</ThemedText>
              </View>
            ) : foodData && foodData.products && foodData.products.length > 0 ? (
              <FlatList
                data={foodData.products}
                keyExtractor={(item) => item.code}
                extraData={tick}
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.modalList}
                renderItem={({ item }) => (
                  <Pressable
                    style={[styles.productItemCard, isDark && styles.darkProductCard]}
                    onPress={() => {
                      setModalVisible(false);
                      setTimeout(() => router.push(`/product/${item.code}`), 300);
                    }}
                  >
                    <View style={styles.productThumbnailContainer}>
                      {item.image_front_url || item.image_url ? (
                        <Image
                          source={{ uri: item.image_front_url || item.image_url }}
                          style={styles.productThumbnail}
                        />
                      ) : (
                        <View style={[styles.noImagePlaceholder, isDark && styles.darkNoImagePlaceholder]}>
                          <Ionicons name="fast-food" size={24} color="#888" />
                        </View>
                      )}
                    </View>
                    <View style={styles.productMeta}>
                      <ThemedText style={styles.productNameTitle} numberOfLines={2}>
                        {item.product_name || 'Producto sin nombre'}
                      </ThemedText>
                      <ThemedText style={styles.productBrandSubtitle} lightColor="#687076" darkColor="#9BA1A6" numberOfLines={1}>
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
            ) : (
              <View style={styles.modalLoader}>
                <Ionicons name="leaf" size={40} color="#888" />
                <ThemedText style={styles.modalLoaderText} lightColor="#687076" darkColor="#9BA1A6">
                  No se encontraron productos en esta categoría.
                </ThemedText>
              </View>
            )}
          </View>
        </View>
      </Modal>

      <Modal
        animationType="fade"
        transparent={true}
        visible={countryModalVisible}
        onRequestClose={() => setCountryModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <Pressable style={styles.modalDismissArea} onPress={() => setCountryModalVisible(false)} />
          <View style={[styles.countryModalSheet, isDark && styles.darkModalSheet]}>
            <View style={styles.modalHandle} />
            <View style={styles.modalHeader}>
              <View>
                <ThemedText style={styles.modalLabel} lightColor="#687076" darkColor="#98A2B3">REGIONES</ThemedText>
                <ThemedText style={styles.modalTitle}>Seleccionar Región</ThemedText>
              </View>
              <Pressable
                style={[styles.closeButton, isDark && styles.darkCloseButton]}
                onPress={() => setCountryModalVisible(false)}
              >
                <Ionicons name="close" size={20} color={isDark ? '#ECEDEE' : '#11181C'} />
              </Pressable>
            </View>

            <ScrollView contentContainerStyle={styles.countryList} showsVerticalScrollIndicator={false}>
              {COUNTRIES.map((country) => {
                const isSelected = selectedCountry === country.subdomain;
                return (
                  <Pressable
                    key={country.code}
                    style={[
                      styles.countryRow,
                      isDark && styles.darkCountryRow,
                      isSelected && (isDark ? styles.selectedCountryRowDark : styles.selectedCountryRowLight)
                    ]}
                    onPress={() => {
                      setSelectedCountry(country.subdomain);
                      setCountryModalVisible(false);
                    }}
                  >
                    <View style={styles.countryFlagName}>
                      <ThemedText style={styles.countryFlag}>{country.flag}</ThemedText>
                      <ThemedText style={[styles.countryName, isSelected && styles.selectedCountryName]}>
                        {country.name}
                      </ThemedText>
                    </View>
                    {isSelected && (
                      <Ionicons name="checkmark-circle" size={22} color="#007A4B" />
                    )}
                  </Pressable>
                );
              })}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#E9E9EB',
  },
  darkSafeArea: {
    backgroundColor: '#121212',
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F0EFEA',
  },
  darkBorder: {
    borderBottomColor: '#222',
  },
  brandTitle: {
    fontSize: 16,
    fontWeight: '800',
    letterSpacing: 0.5,
    fontFamily: 'System',
    color: '#1A3326',
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 90,
  },
  introContainer: {
    marginVertical: 16,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#007A4B', 
    letterSpacing: 1.5,
    marginBottom: 6,
  },
  headline: {
    fontSize: 34,
    fontWeight: '800',
    lineHeight: 40,
    letterSpacing: -0.5,
    color: '#11181C',
  },
  consciousText: {
    color: '#007A4B',
    fontStyle: 'italic',
    fontWeight: '800',
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 32,
    marginBottom: 16,
  },
  sectionHeaderNoMargin: {
    marginTop: 36,
    marginBottom: 22,
  },
  categoriesHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 48,
    marginBottom: 22,
  },
  categoriesTitle: {
    fontSize: 32,
    fontWeight: '800',
    lineHeight: 40,
    paddingBottom: 8,
  },
  worldButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#E2E2E5',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.02,
    shadowRadius: 4,
    elevation: 1,
  },
  darkWorldButton: {
    backgroundColor: '#1E1E1E',
    borderColor: '#2A2A2A',
  },
  worldButtonText: {
    fontSize: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '800',
    lineHeight: 26,
    paddingBottom: 6,
  },
  sectionSubtitle: {
    fontSize: 12,
    marginTop: 2,
    marginBottom: 16,
  },
  viewLibraryText: {
    fontSize: 12,
    color: '#687076',
    fontWeight: '700',
    textDecorationLine: 'underline',
  },
  gridContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  chipsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: -4,
  },
  tasteChip: {
    backgroundColor: '#E8F5E9',
    borderRadius: 20,
    paddingHorizontal: 15,
    paddingVertical: 9,
    margin: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.02,
    shadowRadius: 4,
    elevation: 1,
  },
  darkTasteChip: {
    backgroundColor: '#1E2C22',
  },
  tasteChipText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#007A4B',
  },
  darkTasteChipText: {
    color: '#A5D6A7',
  },

  darkText: {
    color: '#ECEDEE',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
    justifyContent: 'flex-end',
  },
  modalDismissArea: {
    flex: 1,
  },
  modalSheet: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingHorizontal: 24,
    paddingBottom: 40,
    maxHeight: '82%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.1,
    shadowRadius: 15,
    elevation: 10,
  },
  darkModalSheet: {
    backgroundColor: '#000000',
  },
  countryModalSheet: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingHorizontal: 24,
    paddingBottom: 40,
    maxHeight: '60%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.1,
    shadowRadius: 15,
    elevation: 10,
  },
  countryList: {
    paddingBottom: 20,
  },
  countryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 14,
    marginBottom: 8,
    backgroundColor: '#FAFAF9',
  },
  darkCountryRow: {
    backgroundColor: '#1C1C1E',
  },
  selectedCountryRowLight: {
    backgroundColor: '#E8F5E9',
  },
  selectedCountryRowDark: {
    backgroundColor: '#1E2C22',
  },
  countryFlagName: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  countryFlag: {
    fontSize: 22,
    marginRight: 12,
  },
  countryName: {
    fontSize: 15,
    fontWeight: '600',
  },
  selectedCountryName: {
    color: '#007A4B',
    fontWeight: '700',
  },
  modalHandle: {
    width: 40,
    height: 5,
    borderRadius: 2.5,
    backgroundColor: '#E4E4E7',
    alignSelf: 'center',
    marginTop: 12,
    marginBottom: 20,
  },
  darkHandle: {
    backgroundColor: '#3A3A3C',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  modalLabel: {
    fontSize: 10,
    fontWeight: '800',
    color: '#007A4B',
    letterSpacing: 1.5,
    marginBottom: 4,
  },
  modalTitle: {
    fontSize: 24,
    fontWeight: '800',
    textTransform: 'capitalize',
    maxWidth: 240,
  },
  closeButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#F4F4F5',
    alignItems: 'center',
    justifyContent: 'center',
  },
  darkCloseButton: {
    backgroundColor: '#2C2C2E',
  },
  modalLoader: {
    paddingVertical: 60,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalLoaderText: {
    marginTop: 16,
    fontSize: 14,
    textAlign: 'center',
  },
  modalErrorText: {
    marginTop: 12,
    fontSize: 14,
    color: '#D32F2F',
    textAlign: 'center',
    paddingHorizontal: 20,
  },
  modalList: {
    paddingBottom: 20,
  },
  productItemCard: {
    flexDirection: 'row',
    backgroundColor: '#E9E9EB',
    borderRadius: 16,
    padding: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E2E2E5',
    alignItems: 'center',
  },
  darkProductCard: {
    backgroundColor: '#121212',
    borderColor: '#1F1F1F',
  },
  productThumbnailContainer: {
    width: 76,
    height: 76,
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: '#EAEAEA',
  },
  productThumbnail: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  noImagePlaceholder: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#EAEAEA',
  },
  darkNoImagePlaceholder: {
    backgroundColor: '#3C3C3E',
  },
  productMeta: {
    flex: 1,
    paddingLeft: 14,
    justifyContent: 'center',
  },
  productNameTitle: {
    fontSize: 15,
    fontWeight: '700',
    marginBottom: 4,
  },
  productBrandSubtitle: {
    fontSize: 12,
    marginBottom: 8,
  },
  curatedBadgeContainer: {
    flexDirection: 'row',
  },
  curatedBadge: {
    backgroundColor: '#E8F5E9',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  curatedBadgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#007A4B',
  },
  heartButton: {
    paddingLeft: 10,
    paddingVertical: 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
