import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { COLORS, FONTS, SPACING, SHADOWS } from '../utils/theme';

export default function IngredientList({ ingredients }) {
  const data = ingredients || [
    { name: 'Water', safety: 'safe', type: 'base' },
    { name: 'Organic Rolled Oats', safety: 'safe', type: 'cereal' }
  ];

  const getSafetyDetails = (safety) => {
    switch (safety) {
      case 'safe':
        return { bg: '#ECFDF5', text: COLORS.success, label: 'Safe' };
      case 'warning':
        return { bg: '#FFFBEB', text: COLORS.warning, label: 'Moderate' };
      case 'danger':
        return { bg: '#FEF2F2', text: COLORS.danger, label: 'Avoid' };
      default:
        return { bg: '#F1F5F9', text: COLORS.textSecondary, label: 'Unknown' };
    }
  };

  return (
    <View style={styles.card}>
      <Text style={styles.cardTitle}>Ingredients Breakdown</Text>
      
      {data.map((item, index) => {
        const safety = getSafetyDetails(item.safety);
        return (
          <View key={index} style={styles.ingredientRow}>
            <View style={styles.infoCol}>
              <Text style={styles.name}>{item.name}</Text>
              <Text style={styles.type}>{item.type}</Text>
            </View>
            
            <View style={[styles.badge, { backgroundColor: safety.bg }]}>
              <Text style={[styles.badgeText, { color: safety.text }]}>{safety.label}</Text>
            </View>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.card,
    borderRadius: 20,
    padding: SPACING.md,
    marginBottom: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOWS.subtle,
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: FONTS.bold,
    color: COLORS.text,
    marginBottom: SPACING.md,
  },
  ingredientRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  infoCol: {
    flex: 1,
    paddingRight: SPACING.sm,
  },
  name: {
    fontSize: 14,
    fontWeight: FONTS.semibold,
    color: COLORS.text,
    marginBottom: 2,
  },
  type: {
    fontSize: 11,
    color: COLORS.textSecondary,
    textTransform: 'capitalize',
  },
  badge: {
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 8,
  },
  badgeText: {
    fontSize: 10,
    fontWeight: FONTS.bold,
  },
});
