import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { COLORS, FONTS, SPACING, SHADOWS } from '../utils/theme';

export default function HealthInsight({ insights, concerns }) {
  const mockConcerns = concerns || [
    '⚠️ High Sugar Content (Contains refined sugar syrup)',
    '⚠️ Saturated Fat limits exceeded'
  ];

  const mockInsightText = insights || 'This product is highly processed. It contains artificial flavorings and chemical preservatives that could impact cardiovascular health with daily consumption. Choosing organic alternatives is highly recommended.';

  return (
    <View style={styles.card}>
      <Text style={styles.cardTitle}>✨ AI Health Insights</Text>
      
      {mockConcerns.length > 0 && (
        <View style={styles.concernsContainer}>
          {mockConcerns.map((concern, idx) => (
            <Text key={idx} style={styles.concernItem}>
              {concern}
            </Text>
          ))}
        </View>
      )}

      <View style={styles.insightBox}>
        <Text style={styles.insightHeader}>💡 AI Recommendation:</Text>
        <Text style={styles.insightBody}>{mockInsightText}</Text>
      </View>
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
    marginBottom: SPACING.sm,
  },
  concernsContainer: {
    marginBottom: SPACING.sm,
  },
  concernItem: {
    fontSize: 12,
    fontWeight: FONTS.semibold,
    color: COLORS.danger,
    marginVertical: 4,
    lineHeight: 16,
  },
  insightBox: {
    backgroundColor: '#F0F9FF',
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: '#E0F2FE',
  },
  insightHeader: {
    fontSize: 12,
    fontWeight: FONTS.bold,
    color: '#0369A1',
    marginBottom: 4,
  },
  insightBody: {
    fontSize: 12,
    color: '#0C4A6E',
    lineHeight: 18,
  },
});
