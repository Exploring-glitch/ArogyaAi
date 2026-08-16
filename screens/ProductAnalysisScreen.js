import React from 'react';
import { StyleSheet, Text, View, ScrollView } from 'react-native';
import { COLORS, FONTS, SPACING, SHADOWS } from '../utils/theme';
import CustomButton from '../components/CustomButton';

export default function ProductAnalysisScreen({ route, navigation }) {
  const { productName, scanData } = route.params || {
    productName: 'Sample Product',
    scanData: {
      score: 75,
      healthGrade: 'B',
      color: COLORS.success,
      ingredients: [
        { name: 'Water', safety: 'safe', type: 'base' },
        { name: 'Sugar', safety: 'warning', type: 'sweetener' },
        { name: 'Artificial Flavor', safety: 'danger', type: 'synthetic' }
      ],
      additives: 1,
      notes: 'Contains artificial flavor. Limit consumption.'
    }
  };

  const getSafetyBadgeStyle = (safety) => {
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
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* Product Summary Header */}
      <View style={styles.headerCard}>
        <Text style={styles.productName}>{productName}</Text>
        
        <View style={styles.scoreContainer}>
          <View style={[styles.scoreDial, { borderColor: scanData.color }]}>
            <Text style={styles.scoreNumber}>{scanData.score}</Text>
            <Text style={styles.scoreLabel}>Score</Text>
          </View>
          
          <View style={styles.gradeSection}>
            <Text style={styles.gradeTitle}>Health Grade</Text>
            <View style={[styles.gradeBadge, { backgroundColor: scanData.color }]}>
              <Text style={styles.gradeChar}>{scanData.healthGrade}</Text>
            </View>
          </View>
        </View>

        <View style={styles.statsRow}>
          <View style={styles.statBox}>
            <Text style={styles.statVal}>{scanData.ingredients.length}</Text>
            <Text style={styles.statLabel}>Ingredients</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statBox}>
            <Text style={styles.statVal}>{scanData.additives}</Text>
            <Text style={styles.statLabel}>Additives</Text>
          </View>
        </View>
      </View>

      {/* Analysis Notes */}
      <View style={styles.notesCard}>
        <Text style={styles.notesTitle}>📋 Editor's Verdict</Text>
        <Text style={styles.notesBody}>{scanData.notes}</Text>
      </View>

      {/* Ingredient Safety List */}
      <Text style={styles.sectionTitle}>Ingredients Breakdown</Text>
      
      {scanData.ingredients.map((item, index) => {
        const badge = getSafetyBadgeStyle(item.safety);
        return (
          <View key={index} style={styles.ingredientRow}>
            <View style={styles.ingredientInfo}>
              <Text style={styles.ingredientName}>{item.name}</Text>
              <Text style={styles.ingredientType}>{item.type}</Text>
            </View>
            <View style={[styles.safetyBadge, { backgroundColor: badge.bg }]}>
              <Text style={[styles.safetyText, { color: badge.text }]}>{badge.label}</Text>
            </View>
          </View>
        );
      })}

      <View style={styles.buttonContainer}>
        <CustomButton
          title="Back to Dashboard"
          onPress={() => navigation.goBack()}
          variant="secondary"
        />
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
  headerCard: {
    backgroundColor: COLORS.card,
    borderRadius: 24,
    padding: SPACING.lg,
    alignItems: 'center',
    marginBottom: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOWS.medium,
  },
  productName: {
    fontSize: 22,
    fontWeight: FONTS.heavy,
    color: COLORS.text,
    textAlign: 'center',
    marginBottom: SPACING.md,
  },
  scoreContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    width: '100%',
    marginVertical: SPACING.sm,
  },
  scoreDial: {
    width: 90,
    height: 90,
    borderRadius: 45,
    borderWidth: 6,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scoreNumber: {
    fontSize: 26,
    fontWeight: FONTS.heavy,
    color: COLORS.text,
  },
  scoreLabel: {
    fontSize: 10,
    color: COLORS.textSecondary,
    fontWeight: FONTS.bold,
    textTransform: 'uppercase',
  },
  gradeSection: {
    alignItems: 'center',
  },
  gradeTitle: {
    fontSize: 12,
    color: COLORS.textSecondary,
    fontWeight: FONTS.bold,
    marginBottom: 6,
  },
  gradeBadge: {
    width: 54,
    height: 54,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    ...SHADOWS.subtle,
  },
  gradeChar: {
    fontSize: 28,
    fontWeight: FONTS.heavy,
    color: COLORS.white,
  },
  statsRow: {
    flexDirection: 'row',
    width: '100%',
    marginTop: SPACING.md,
    paddingTop: SPACING.md,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  statBox: {
    flex: 1,
    alignItems: 'center',
  },
  statVal: {
    fontSize: 18,
    fontWeight: FONTS.bold,
    color: COLORS.text,
  },
  statLabel: {
    fontSize: 11,
    color: COLORS.textSecondary,
    fontWeight: FONTS.medium,
    marginTop: 2,
  },
  statDivider: {
    width: 1,
    height: 30,
    backgroundColor: COLORS.border,
  },
  notesCard: {
    backgroundColor: '#F0F9FF',
    borderWidth: 1,
    borderColor: '#E0F2FE',
    borderRadius: 16,
    padding: SPACING.md,
    marginBottom: SPACING.lg,
  },
  notesTitle: {
    color: '#0369A1',
    fontWeight: FONTS.bold,
    fontSize: 14,
    marginBottom: 4,
  },
  notesBody: {
    color: '#0C4A6E',
    fontSize: 13,
    lineHeight: 18,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: FONTS.bold,
    color: COLORS.text,
    marginBottom: SPACING.sm,
  },
  ingredientRow: {
    backgroundColor: COLORS.card,
    borderRadius: 14,
    padding: SPACING.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginVertical: 4,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOWS.subtle,
  },
  ingredientInfo: {
    flex: 1,
    paddingRight: SPACING.sm,
  },
  ingredientName: {
    fontSize: 14,
    fontWeight: FONTS.bold,
    color: COLORS.text,
    marginBottom: 2,
  },
  ingredientType: {
    fontSize: 11,
    color: COLORS.textSecondary,
    textTransform: 'capitalize',
  },
  safetyBadge: {
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 8,
  },
  safetyText: {
    fontSize: 11,
    fontWeight: FONTS.bold,
  },
  buttonContainer: {
    marginTop: SPACING.lg,
    marginBottom: SPACING.md,
  },
});
