import Ionicons from '@expo/vector-icons/Ionicons';
import { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import * as Haptics from 'expo-haptics';
import React, { useEffect } from 'react';
import { Platform, Pressable, StyleSheet, Text, useColorScheme, useWindowDimensions, View } from 'react-native';
import Animated, {
  useAnimatedProps,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';

const AnimatedPath = Animated.createAnimatedComponent(Path);

const springConfig = {
  damping: 18,
  stiffness: 110,
  mass: 0.9,
};

export default function CurvedTabBar({ state, descriptors, navigation }: BottomTabBarProps) {
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  const centerX = width / 2;

  const centers = [centerX - 100, centerX, centerX + 100];

  const activeIndex = state.index;

  const translateX = useSharedValue(centers[activeIndex]);

  useEffect(() => {
    translateX.value = withSpring(centers[activeIndex], springConfig);
  }, [activeIndex, centers, translateX]);

  const bottomPadding = Math.max(insets.bottom, 16);
  const totalHeight = 78 + bottomPadding;

  const animatedProps = useAnimatedProps(() => {
    const x = translateX.value;

    const path = `
      M 0 20
      L ${x - 56} 20
      C ${x - 30} 20, ${x - 32} 58, ${x} 58
      C ${x + 32} 58, ${x + 30} 20, ${x + 56} 20
      L ${width} 20
      L ${width} ${totalHeight}
      L 0 ${totalHeight}
      Z
    `;
    return { d: path };
  });

  const animatedCircleStyle = useAnimatedStyle(() => {
    return {
      transform: [
        { translateX: translateX.value - 32 },
        { translateY: 0 },
      ],
    };
  });
  const handlePress = (routeKey: string, routeName: string, index: number) => {
    const event = navigation.emit({
      type: 'tabPress',
      target: routeKey,
      canPreventDefault: true,
    });

    if (state.index !== index && !event.defaultPrevented) {
      if (Platform.OS === 'ios') {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      }
      navigation.navigate(routeName);
    }
  };

  const getActiveIcon = (index: number) => {
    switch (index) {
      case 0:
        return 'home';
      case 1:
        return 'search';
      case 2:
      default:
        return 'heart';
    }
  };

  return (
    <View style={[styles.tabContainer, { height: totalHeight }]}>
      <Svg width={width} height={totalHeight} style={styles.svgBackground}>
        <AnimatedPath animatedProps={animatedProps} fill={isDark ? '#000000' : '#FFFFFF'} />
      </Svg>
      <Animated.View style={[styles.activeBubble, animatedCircleStyle]}>
        <Ionicons name={getActiveIcon(activeIndex)} size={30} color="#FFFFFF" />
      </Animated.View>

      <View style={styles.buttonsRow}>
        {state.routes.map((route, index) => {
          const isFocused = state.index === index;
          let iconName: keyof typeof Ionicons.glyphMap = 'home-outline';
          if (route.name === 'explore') iconName = 'search-outline';
          if (route.name === 'favorites') iconName = 'heart-outline';

          let labelText = 'INICIO';
          if (route.name === 'explore') labelText = 'BUSCAR';
          if (route.name === 'favorites') labelText = 'FAVORITOS';

          return (
            <Pressable
              key={route.key}
              accessibilityRole="button"
              accessibilityState={isFocused ? { selected: true } : {}}
              onPress={() => handlePress(route.key, route.name, index)}
              style={styles.tabButton}
            >
              {!isFocused && (
                <>
                  <Ionicons
                    name={iconName}
                    size={24}
                    color={isDark ? '#8E8E93' : '#8E8E93'}
                    style={styles.inactiveIcon}
                  />
                  <Text style={[styles.labelText, isDark && styles.darkLabelText]}>
                    {labelText}
                  </Text>
                </>
              )}
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  tabContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'transparent',
    elevation: 10,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
  },
  svgBackground: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
  },
  activeBubble: {
    position: 'absolute',
    top: 0,
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#007A4B',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#007A4B',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 6,
  },
  buttonsRow: {
    flexDirection: 'row',
    height: 64,
    width: 300,
    alignSelf: 'center',
    marginTop: 20,
  },
  tabButton: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    height: '100%',
  },
  inactiveIcon: {
    opacity: 0.8,
  },
  labelText: {
    fontSize: 9,
    fontWeight: '800',
    color: '#8E8E93',
    marginTop: 4,
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },
  darkLabelText: {
    color: '#8E8E93',
  },
});
