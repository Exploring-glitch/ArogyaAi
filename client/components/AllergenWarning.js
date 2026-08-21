import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { COLORS, FONTS, SPACING, SHADOWS } from '../utils/theme';

export default function AllergenWarning({ allergens }) {
  if (!allergens || allergens.length === 0) {
    return (
      <View style={[styles.card, styles.safeCard]}>
        <Text style={styles.safeText}>✓ No allergen watch flags triggered for your profile.</Text>
      </View>
    );
  }

  return (
    <View style={[styles.card, styles.warningCard]}>
      <Text style={styles.warningTitle}>⚠️ Allergen Alert</Text>
      <Text style={styles.warningSubtitle}>
        This product contains ingredients matching your allergen watchlist:
      </Text>
      
      <View style={styles.chipsContainer}>
        {allergens.map((item, index) => (
          <View key={index} style={styles.allergenChip}>
            <Text style={styles.chipText}>🚫 {item}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 16,
    padding: SPACING.md,
    marginBottom: SPACING.md,
    borderWidth: 1,
  },
  safeCard: {
    backgroundColor: '#ECFDF5',
    borderColor: '#A7F3D0',
  },
  safeText: {
    color: '#065F46',
    fontSize: 13,
    fontWeight: FONTS.semibold,
  },
  warningCard: {
    backgroundColor: '#FFFBEB',
    borderColor: '#FDE68A',
    ...SHADOWS.subtle,
  },
  warningTitle: {
    fontSize: 15,
    fontWeight: FONTS.heavy,
    color: '#B45309',
    marginBottom: 4,
  },
  warningSubtitle: {
    fontSize: 12,
    color: '#78350F',
    lineHeight: 16,
    marginBottom: SPACING.sm,
  },
  chipsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  allergenChip: {
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FCA5A5',
    borderRadius: 8,
    paddingVertical: 6,
    paddingHorizontal: 12,
    marginRight: 8,
    marginBottom: 6,
  },
  chipText: {
    color: '#991B1B',
    fontSize: 12,
    fontWeight: FONTS.bold,
  },
});
