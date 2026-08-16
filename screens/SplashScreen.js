import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { COLORS, FONTS, SPACING, SHADOWS } from '../utils/theme';

export default function SplashScreen({ navigation }) {
  const { width } = useWindowDimensions();

  // Animation values
  const fadeAnim = useRef(new Animated.Value(0)).current;      // Logo/brand opacity
  const scaleAnim = useRef(new Animated.Value(0.9)).current;    // Logo/brand scale
  const textFadeAnim = useRef(new Animated.Value(0)).current;   // Subtitle/tagline opacity
  const lineTranslateY = useRef(new Animated.Value(-40)).current; // Scan line animation

  useEffect(() => {
    // Logo entrance animation
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 1000,
        useNativeDriver: true,
      }),
      Animated.timing(scaleAnim, {
        toValue: 1,
        duration: 1200,
        useNativeDriver: true,
      })
    ]).start();

    // Staggered text fade-in
    Animated.timing(textFadeAnim, {
      toValue: 1,
      duration: 800,
      delay: 500,
      useNativeDriver: true,
    }).start();

    // Continuous scan-line looping animation
    Animated.loop(
      Animated.sequence([
        Animated.timing(lineTranslateY, {
          toValue: 40,
          duration: 1200,
          useNativeDriver: true,
        }),
        Animated.timing(lineTranslateY, {
          toValue: -40,
          duration: 1200,
          useNativeDriver: true,
        })
      ])
    ).start();

    // Transition timer
    const timer = setTimeout(() => {
      navigation.replace('MainTabs');
    }, 2800);

    return () => clearTimeout(timer);
  }, [navigation]);

  return (
    <View style={styles.container}>
      <Animated.View style={[
        styles.centerContainer,
        {
          opacity: fadeAnim,
          transform: [{ scale: scaleAnim }]
        }
      ]}>
        
        {/* Glow Visual Scan Target Wrapper */}
        <View style={styles.glowOuterRing}>
          <View style={styles.scanTarget}>
            {/* Visual elements representing AI Food Scanning */}
            <Text style={styles.logoEmoji}>🥗</Text>
            {/* Animated Laser line overlay */}
            <Animated.View style={[
              styles.laserLine,
              { transform: [{ translateY: lineTranslateY }] }
            ]} />
          </View>
        </View>

        {/* Brand Name */}
        <Text style={styles.appName}>ArogyaAi</Text>
      </Animated.View>

      {/* Footer / Subtitles and Tagline */}
      <Animated.View style={[styles.footerContainer, { opacity: textFadeAnim }]}>
        <Text style={styles.subtitle}>AI-POWERED FOOD INTELLIGENCE</Text>
        <View style={styles.separator} />
        <Text style={styles.tagline}>Scan. Understand. Compare. Choose Better.</Text>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
    justifyContent: 'center',
    alignItems: 'center',
  },
  centerContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    flex: 1,
  },
  glowOuterRing: {
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: 'rgba(5, 150, 105, 0.05)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: SPACING.md,
    borderWidth: 1,
    borderColor: 'rgba(5, 150, 105, 0.1)',
  },
  scanTarget: {
    width: 110,
    height: 110,
    borderRadius: 55,
    backgroundColor: COLORS.white,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: COLORS.primary,
    position: 'relative',
    overflow: 'hidden',
    ...SHADOWS.medium,
  },
  logoEmoji: {
    fontSize: 48,
  },
  laserLine: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 3,
    backgroundColor: COLORS.success,
    shadowColor: COLORS.success,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 5,
    elevation: 3,
  },
  appName: {
    fontSize: 36,
    fontWeight: FONTS.heavy,
    color: COLORS.primary,
    letterSpacing: 1,
    marginTop: SPACING.sm,
  },
  footerContainer: {
    alignItems: 'center',
    position: 'absolute',
    bottom: SPACING.xl * 1.5,
    width: '85%',
  },
  subtitle: {
    fontSize: 11,
    fontWeight: FONTS.bold,
    color: COLORS.text,
    letterSpacing: 2.5,
    marginBottom: SPACING.sm,
    textAlign: 'center',
  },
  separator: {
    width: 40,
    height: 2,
    backgroundColor: COLORS.primary,
    marginBottom: SPACING.sm,
    borderRadius: 1,
  },
  tagline: {
    fontSize: 13,
    fontWeight: FONTS.medium,
    color: COLORS.textSecondary,
    textAlign: 'center',
    lineHeight: 18,
    letterSpacing: 0.3,
  },
});
