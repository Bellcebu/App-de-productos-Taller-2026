import React from 'react';
import { Pressable, View, StyleSheet } from 'react-native';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { ThemedText } from './themed-text';

export interface Category {
  id: string;
  name: string;
  color: string;
  icon: keyof typeof MaterialCommunityIcons.glyphMap;
  textColor: string;
  searchTerm: string;
}

interface CategoryCardProps {
  category: Category;
  onPress: () => void;
}

export function CategoryCard({ category, onPress }: CategoryCardProps) {
  return (
    <Pressable
      style={[styles.categoryCard, { backgroundColor: category.color }]}
      onPress={onPress}
    >
      <View style={styles.iconWrapper}>
        <MaterialCommunityIcons
          name={category.icon}
          size={60}
          color={category.textColor}
          style={styles.categoryIcon}
        />
      </View>
      <ThemedText style={[styles.categoryCardTitle, { color: category.textColor }]}>
        {category.name}
      </ThemedText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  categoryCard: {
    width: '48%',
    height: 135,
    borderRadius: 16,
    padding: 16,
    justifyContent: 'flex-end',
    marginBottom: 12,
    overflow: 'hidden',
    position: 'relative',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  iconWrapper: {
    position: 'absolute',
    right: 8,
    top: 8,
    opacity: 0.22,
  },
  categoryIcon: {
    transform: [{ rotate: '-10deg' }],
  },
  categoryCardTitle: {
    fontSize: 15,
    fontWeight: '800',
    letterSpacing: -0.2,
    textTransform: 'lowercase',
  },
});
