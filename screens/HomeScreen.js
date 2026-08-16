import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { COLORS, FONTS, SPACING, SHADOWS } from '../utils/theme';
import FeatureCard from '../components/FeatureCard';

export default function HomeScreen({ navigation }) {
  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* Hero Welcome Card */}
      <View style={styles.heroCard}>
        <Text style={styles.heroTagline}>Your Food Companion</Text>
        <Text style={styles.heroTitle}>ArogyaAi Intelligence</Text>
        <Text style={styles.heroSubtitle}>
          Scan barcodes or ingredient lists to discover chemical additives, nutritional scores, and healthy alternatives instantly.
        </Text>
      </View>

      {/* Health Profile Widget */}
      <View style={styles.healthProfile}>
        <View style={styles.healthStats}>
          <Text style={styles.healthStatsTitle}>Today's Safety Score</Text>
          <Text style={[styles.healthStatsValue, { color: COLORS.success }]}>94% Clean</Text>
        </View>
        <View style={styles.healthDivider} />
        <View style={styles.healthStats}>
          <Text style={styles.healthStatsTitle}>Allergen Filter</Text>
          <Text style={[styles.healthStatsValue, { color: COLORS.warning }]}>Active (2)</Text>
        </View>
      </View>

      {/* Screen Routing Shortcuts */}
      <Text style={styles.sectionTitle}>Quick Shortcuts</Text>

      <FeatureCard
        title="AI Label Scanner"
        description="Point your camera at any food product or ingredient label."
        icon="📸"
        onPress={() => navigation.navigate('Scanner')}
      />

      <FeatureCard
        title="Compare Products"
        description="Select two products side-by-side to choose the healthier option."
        icon="⚖️"
        onPress={() => navigation.navigate('Compare')}
      />

      <FeatureCard
        title="My Dietary Preferences"
        description="Update allergen watchlists, sodium limits, and vegan status."
        icon="⚙️"
        onPress={() => navigation.navigate('Profile')}
      />

      <View style={styles.infoBox}>
        <Text style={styles.infoTitle}>💡 Food Fact of the Day</Text>
        <Text style={styles.infoBody}>
          Chemical preservatives like Sodium Benzoate can react with Vitamin C to form benzene, a known carcinogen. Always check the ingredients list!
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  content: {
    padding: SPACING.md,
    paddingBottom: SPACING.xl,
  },
  heroCard: {
    backgroundColor: COLORS.primary,
    borderRadius: 20,
    padding: SPACING.lg,
    marginBottom: SPACING.md,
    ...SHADOWS.medium,
  },
  heroTagline: {
    color: '#A7F3D0',
    fontWeight: FONTS.bold,
    fontSize: 11,
    textTransform: 'uppercase',
    letterSpacing: 1.5,
    marginBottom: SPACING.xs,
  },
  heroTitle: {
    color: COLORS.white,
    fontWeight: FONTS.heavy,
    fontSize: 26,
    marginBottom: SPACING.sm,
  },
  heroSubtitle: {
    color: '#E6F4EA',
    fontSize: 13,
    lineHeight: 18,
    fontWeight: FONTS.regular,
  },
  healthProfile: {
    backgroundColor: COLORS.card,
    borderRadius: 16,
    padding: SPACING.md,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOWS.subtle,
  },
  healthStats: {
    flex: 1,
    alignItems: 'center',
  },
  healthStatsTitle: {
    fontSize: 11,
    color: COLORS.textSecondary,
    fontWeight: FONTS.semibold,
    marginBottom: 4,
  },
  healthStatsValue: {
    fontSize: 16,
    fontWeight: FONTS.bold,
  },
  healthDivider: {
    width: 1,
    height: 36,
    backgroundColor: COLORS.border,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: FONTS.bold,
    color: COLORS.text,
    marginBottom: SPACING.xs,
  },
  infoBox: {
    backgroundColor: '#FFFBEB',
    borderRadius: 16,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: '#FEF3C7',
    marginTop: SPACING.lg,
  },
  infoTitle: {
    color: '#B45309',
    fontWeight: FONTS.bold,
    fontSize: 13,
    marginBottom: 6,
  },
  infoBody: {
    color: '#78350F',
    fontSize: 12,
    lineHeight: 16,
  },
});
