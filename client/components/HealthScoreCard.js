import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { COLORS, FONTS, SPACING, SHADOWS } from '../utils/theme';

export default function HealthScoreCard({ productName, score, grade, color }) {
  let ratingText = 'MODERATE';
  let ratingTextColor = COLORS.warning;

  if (score >= 80) {
    ratingText = 'GOOD';
    ratingTextColor = COLORS.success;
  } else if (score >= 90) {
    ratingText = 'EXCELLENT';
    ratingTextColor = COLORS.success;
  } else if (score < 40) {
    ratingText = 'POOR';
    ratingTextColor = COLORS.danger;
  }

  return (
    <View style={styles.card}>
      <Text style={styles.productName}>{productName}</Text>
      
      <View style={styles.scoreRow}>
        {/* Prominent Circular Score Gauge */}
        <View style={[styles.circleDial, { borderColor: color }]}>
          <Text style={styles.scoreNumber}>{score}</Text>
          <Text style={styles.scoreScale}>/100</Text>
        </View>

        <View style={styles.detailsBox}>
          <Text style={styles.verdictLabel}>Safety Assessment</Text>
          <Text style={[styles.verdictText, { color: ratingTextColor }]}>{ratingText}</Text>
          
          <View style={[styles.gradeBadge, { backgroundColor: color }]}>
            <Text style={styles.gradeChar}>{grade}</Text>
            <Text style={styles.gradeLabel}>Grade</Text>
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.card,
    borderRadius: 24,
    padding: SPACING.md + 4,
    marginBottom: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOWS.medium,
  },
  productName: {
    fontSize: 20,
    fontWeight: FONTS.heavy,
    color: COLORS.text,
    textAlign: 'center',
    marginBottom: SPACING.md,
  },
  scoreRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
  },
  circleDial: {
    width: 100,
    height: 100,
    borderRadius: 50,
    borderWidth: 7,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.background,
    ...SHADOWS.subtle,
  },
  scoreNumber: {
    fontSize: 28,
    fontWeight: FONTS.heavy,
    color: COLORS.text,
    lineHeight: 32,
  },
  scoreScale: {
    fontSize: 11,
    color: COLORS.textSecondary,
    fontWeight: FONTS.bold,
  },
  detailsBox: {
    alignItems: 'flex-start',
    paddingLeft: SPACING.sm,
  },
  verdictLabel: {
    fontSize: 11,
    color: COLORS.textSecondary,
    fontWeight: FONTS.bold,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 2,
  },
  verdictText: {
    fontSize: 18,
    fontWeight: FONTS.heavy,
    marginBottom: SPACING.sm,
  },
  gradeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 5,
    paddingHorizontal: 12,
    borderRadius: 8,
    ...SHADOWS.subtle,
  },
  gradeChar: {
    fontSize: 18,
    fontWeight: FONTS.heavy,
    color: COLORS.white,
    marginRight: 6,
  },
  gradeLabel: {
    fontSize: 10,
    fontWeight: FONTS.bold,
    color: COLORS.white,
    textTransform: 'uppercase',
  },
});
