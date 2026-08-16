import React from 'react';
import { StyleSheet, Text, View, TouchableOpacity } from 'react-native';
import { COLORS, FONTS, SPACING, SHADOWS } from '../utils/theme';

export default function AlternativeCard({ product, onCompare }) {
  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <View style={styles.left}>
          <View style={styles.emojiBox}>
            <Text style={styles.emoji}>{product.emoji}</Text>
          </View>
          <View style={styles.meta}>
            <Text style={styles.name} numberOfLines={1}>{product.name}</Text>
            <View style={styles.badgeRow}>
              {/* Reason badge */}
              <View style={styles.reasonBadge}>
                <Text style={styles.reasonText}>✨ {product.reason}</Text>
              </View>
              <Text style={styles.price}>{product.price}</Text>
            </View>
          </View>
        </View>

        {/* Health Score Dial */}
        <View style={[styles.scoreBadge, { backgroundColor: product.color }]}>
          <Text style={styles.scoreVal}>{product.score}</Text>
          <Text style={styles.scoreLabel}>Score</Text>
        </View>
      </View>

      {/* Mini Nutrition specs */}
      <View style={styles.nutritionRow}>
        <View style={styles.nutBox}>
          <Text style={styles.nutLabel}>Sugar</Text>
          <Text style={styles.nutVal}>{product.sugar}</Text>
        </View>
        <View style={styles.nutDivider} />
        <View style={styles.nutBox}>
          <Text style={styles.nutLabel}>Protein</Text>
          <Text style={styles.nutVal}>{product.protein}</Text>
        </View>
      </View>

      {/* Compare button */}
      <TouchableOpacity
        style={styles.compareBtn}
        onPress={() => onCompare(product)}
        activeOpacity={0.8}
      >
        <Text style={styles.compareBtnText}>⚖️ Compare Products</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.card,
    borderRadius: 20,
    padding: SPACING.md,
    marginVertical: 8,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOWS.subtle,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: SPACING.sm + 2,
  },
  left: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    paddingRight: SPACING.sm,
  },
  emojiBox: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: '#F1F5F9',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: SPACING.sm + 2,
  },
  emoji: {
    fontSize: 24,
  },
  meta: {
    flex: 1,
  },
  name: {
    fontSize: 15,
    fontWeight: FONTS.bold,
    color: COLORS.text,
    marginBottom: 4,
  },
  badgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  reasonBadge: {
    backgroundColor: '#ECFDF5',
    borderWidth: 1,
    borderColor: '#A7F3D0',
    borderRadius: 6,
    paddingVertical: 2,
    paddingHorizontal: 8,
    marginRight: SPACING.sm,
  },
  reasonText: {
    color: COLORS.primary,
    fontSize: 10,
    fontWeight: FONTS.bold,
  },
  price: {
    fontSize: 12,
    fontWeight: FONTS.bold,
    color: COLORS.textSecondary,
  },
  scoreBadge: {
    width: 46,
    height: 46,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    ...SHADOWS.subtle,
  },
  scoreVal: {
    fontSize: 16,
    fontWeight: FONTS.heavy,
    color: COLORS.white,
    lineHeight: 18,
  },
  scoreLabel: {
    fontSize: 8,
    color: COLORS.white,
    fontWeight: FONTS.bold,
    textTransform: 'uppercase',
  },
  nutritionRow: {
    flexDirection: 'row',
    backgroundColor: COLORS.background,
    borderRadius: 12,
    paddingVertical: 8,
    paddingHorizontal: SPACING.md,
    alignItems: 'center',
    marginBottom: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  nutBox: {
    flex: 1,
    alignItems: 'center',
  },
  nutDivider: {
    width: 1,
    height: 20,
    backgroundColor: COLORS.border,
  },
  nutLabel: {
    fontSize: 9,
    color: COLORS.textSecondary,
    fontWeight: FONTS.bold,
    textTransform: 'uppercase',
    marginBottom: 2,
  },
  nutVal: {
    fontSize: 13,
    fontWeight: FONTS.bold,
    color: COLORS.text,
  },
  compareBtn: {
    backgroundColor: 'rgba(5, 150, 105, 0.08)',
    borderWidth: 1,
    borderColor: 'rgba(5, 150, 105, 0.15)',
    borderRadius: 10,
    paddingVertical: 10,
    alignItems: 'center',
  },
  compareBtnText: {
    color: COLORS.primary,
    fontSize: 12,
    fontWeight: FONTS.bold,
  },
});
