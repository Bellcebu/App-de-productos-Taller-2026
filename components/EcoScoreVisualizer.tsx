import Ionicons from '@expo/vector-icons/Ionicons';
import React from 'react';
import { StyleSheet, useColorScheme, View } from 'react-native';
import { ThemedText } from './themed-text';

interface EcoScoreVisualizerProps {
  score?: string; // 'a' | 'b' | 'c' | 'd' | 'e' (case-insensitive)
}

const SCORES = [
  { grade: 'A', color: '#008060', label: 'A' },
  { grade: 'B', color: '#85BB2F', label: 'B' },
  { grade: 'C', color: '#FECB02', label: 'C' },
  { grade: 'D', color: '#EE8100', label: 'D' },
  { grade: 'E', color: '#E63E11', label: 'E' },
];

export default function EcoScoreVisualizer({ score }: EcoScoreVisualizerProps) {
  if (!score) return null;
  const activeGrade = score.toUpperCase();
  const isDark = useColorScheme() === 'dark';

  return (
    <View style={[styles.container, isDark && styles.darkContainer]}>
      <View style={styles.header}>
        <ThemedText style={styles.title} lightColor="#687076" darkColor="#9BA1A6">
          ECO-SCORE
        </ThemedText>
        <Ionicons name="leaf-outline" size={10} color="#008060" style={styles.leafIcon} />
      </View>
      <View style={styles.bar}>
        {SCORES.map((item) => {
          const isActive = item.grade === activeGrade;
          return (
            <View
              key={item.grade}
              style={[
                styles.gradeBox,
                { backgroundColor: item.color },
                isActive ? styles.activeBox : styles.inactiveBox,
              ]}
            >
              <ThemedText
                style={[
                  styles.gradeText,
                  isActive ? styles.activeText : styles.inactiveText,
                ]}
              >
                {item.label}
              </ThemedText>
              {isActive && (
                <Ionicons
                  name="leaf"
                  size={8}
                  color="#FFFFFF"
                  style={styles.activeLeaf}
                />
              )}
            </View>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F7',
    borderRadius: 16,
    paddingVertical: 14,
    paddingHorizontal: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.02,
    shadowRadius: 4,
    elevation: 1,
  },
  darkContainer: {
    backgroundColor: '#2C2C2E',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  title: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1,
  },
  leafIcon: {
    marginLeft: 4,
  },
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: 36,
  },
  gradeBox: {
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 6,
    marginHorizontal: 1.5,
    position: 'relative',
  },
  activeBox: {
    width: 32,
    height: 32,
    transform: [{ scale: 1.15 }],
    borderRadius: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 3,
    zIndex: 1,
  },
  inactiveBox: {
    width: 24,
    height: 24,
    opacity: 0.4,
  },
  gradeText: {
    color: '#FFFFFF',
    fontWeight: '800',
  },
  activeText: {
    fontSize: 15,
    transform: [{ translateY: -2 }],
  },
  inactiveText: {
    fontSize: 12,
  },
  activeLeaf: {
    position: 'absolute',
    bottom: 2,
    alignSelf: 'center',
  },
});
