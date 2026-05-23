import { Image } from 'expo-image';
import React, { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { ThemedText } from './themed-text';

export interface Brand {
  id: string;
  name: string;
  logoText: string;
  logoBg: string;
  logoColor: string;
  logoUrl?: string;
  logoSize?: number;
}

interface BrandCardProps {
  brand: Brand;
  isDark: boolean;
  onPress: () => void;
}

export function BrandCard({ brand, isDark, onPress }: BrandCardProps) {
  const [imageError, setImageError] = useState(false);

  const finalLogoUrl = brand.logoUrl;

  return (
    <Pressable
      style={styles.brandCard}
      onPress={onPress}
    >
      <View style={[
        styles.brandLogoCircle,
        isDark && styles.darkBrandCircle,
        { backgroundColor: finalLogoUrl && !imageError ? '#FFFFFF' : brand.logoBg }
      ]}>
        {finalLogoUrl && !imageError ? (
          <Image
            source={{ uri: finalLogoUrl }}
            style={[
              styles.brandLogoImage,
              brand.logoSize ? { width: brand.logoSize, height: brand.logoSize } : null
            ]}
            contentFit="contain"
            transition={200}
            onError={() => setImageError(true)}
          />
        ) : (
          <ThemedText style={[styles.brandLogoText, { color: brand.logoColor }]}>
            {brand.logoText[0]}
          </ThemedText>
        )}
      </View>
      <ThemedText style={styles.brandNameText} numberOfLines={1}>
        {brand.logoText}
      </ThemedText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  brandCard: {
    width: '48%',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  brandLogoCircle: {
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#E2E2E5',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 3,
    overflow: 'hidden',
  },
  darkBrandCircle: {
    borderColor: '#333333',
  },
  brandLogoImage: {
    width: 109,
    height: 109,
  },
  brandLogoText: {
    fontSize: 24,
    fontWeight: '900',
  },
  brandNameText: {
    fontSize: 13,
    fontWeight: '700',
    textAlign: 'center',
  },
});
