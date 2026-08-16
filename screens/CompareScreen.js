import React from 'react';
import { StyleSheet, Text, View, ScrollView } from 'react-native';
import { COLORS, FONTS, SPACING, SHADOWS } from '../utils/theme';
import CustomButton from '../components/CustomButton';

export default function CompareScreen({ navigation }) {
  const navigateToAnalysis = (name, score, grade, color) => {
    navigation.navigate('ProductAnalysis', {
      productName: name,
      scanData: {
        score,
        healthGrade: grade,
        color,
        ingredients: [
          { name: 'Filtered Water', safety: 'safe', type: 'base' },
          { name: 'Concentrated Juice', safety: 'safe', type: 'natural' }
        ],
        additives: 0,
        notes: 'Simulated preview via Compare dashboard.'
      }
    });
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.header}>Product Comparison</Text>
      <Text style={styles.subheader}>Analyze and compare two food alternatives side-by-side to make the healthier decision.</Text>

      {/* Comparison Row */}
      <View style={styles.comparisonGrid}>
        {/* Product A */}
        <View style={[styles.column, styles.leftColumn]}>
          <Text style={styles.productEmoji}>🍊</Text>
          <Text style={styles.productName}>Natural OJ</Text>
          <View style={[styles.gradeBadge, { backgroundColor: '#ECFDF5' }]}>
            <Text style={[styles.gradeText, { color: COLORS.success }]}>Grade A</Text>
          </View>
          <Text style={styles.scoreText}>Score: 88/100</Text>
        </View>

        <Text style={styles.vsText}>VS</Text>

        {/* Product B */}
        <View style={[styles.column, styles.rightColumn]}>
          <Text style={styles.productEmoji}>🥤</Text>
          <Text style={styles.productName}>Soda Fuzz</Text>
          <View style={[styles.gradeBadge, { backgroundColor: '#FEF2F2' }]}>
            <Text style={[styles.gradeText, { color: COLORS.danger }]}>Grade E</Text>
          </View>
          <Text style={styles.scoreText}>Score: 24/100</Text>
        </View>
      </View>

      {/* Attributes Comparison Table */}
      <View style={styles.tableCard}>
        <Text style={styles.tableTitle}>Nutritional & Additive Verdict</Text>
        
        {/* Row 1 */}
        <View style={styles.tableRow}>
          <Text style={styles.tableLabel}>Additives</Text>
          <Text style={[styles.tableValLeft, { color: COLORS.success }]}>0 Additives</Text>
          <Text style={[styles.tableValRight, { color: COLORS.danger }]}>6 Additives</Text>
        </View>

        {/* Row 2 */}
        <View style={styles.tableRow}>
          <Text style={styles.tableLabel}>Sugar</Text>
          <Text style={styles.tableValLeft}>Low (Natural)</Text>
          <Text style={[styles.tableValRight, { color: COLORS.warning }]}>Very High (Added)</Text>
        </View>

        {/* Row 3 */}
        <View style={styles.tableRow}>
          <Text style={styles.tableLabel}>Organic</Text>
          <Text style={[styles.tableValLeft, { color: COLORS.success }]}>Yes</Text>
          <Text style={styles.tableValRight}>No</Text>
        </View>

        {/* Row 4 */}
        <View style={styles.tableRow}>
          <Text style={styles.tableLabel}>Carcinogens</Text>
          <Text style={[styles.tableValLeft, { color: COLORS.success }]}>Free</Text>
          <Text style={[styles.tableValRight, { color: COLORS.danger }]}>Warning</Text>
        </View>
      </View>

      {/* Comparison Actions */}
      <View style={styles.actionContainer}>
        <CustomButton
          title="Analyze Natural OJ Ingredients"
          onPress={() => navigateToAnalysis('Natural OJ', 88, 'A', COLORS.success)}
          variant="primary"
        />
        <CustomButton
          title="Analyze Soda Fuzz Ingredients"
          onPress={() => navigateToAnalysis('Soda Fuzz', 24, 'E', COLORS.danger)}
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
  header: {
    fontSize: 22,
    fontWeight: FONTS.bold,
    color: COLORS.text,
    marginBottom: 4,
  },
  subheader: {
    fontSize: 13,
    color: COLORS.textSecondary,
    marginBottom: SPACING.md,
    lineHeight: 18,
  },
  comparisonGrid: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: COLORS.card,
    borderRadius: 20,
    padding: SPACING.md,
    marginBottom: SPACING.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOWS.subtle,
  },
  column: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: SPACING.xs,
  },
  leftColumn: {
    borderRightWidth: 0.5,
    borderRightColor: COLORS.border,
  },
  rightColumn: {
    borderLeftWidth: 0.5,
    borderLeftColor: COLORS.border,
  },
  vsText: {
    fontSize: 14,
    fontWeight: FONTS.bold,
    color: COLORS.textSecondary,
    paddingHorizontal: SPACING.xs,
  },
  productEmoji: {
    fontSize: 40,
    marginBottom: SPACING.xs,
  },
  productName: {
    fontSize: 15,
    fontWeight: FONTS.bold,
    color: COLORS.text,
    marginBottom: 6,
  },
  gradeBadge: {
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 8,
    marginBottom: 6,
  },
  gradeText: {
    fontSize: 12,
    fontWeight: FONTS.bold,
  },
  scoreText: {
    fontSize: 12,
    color: COLORS.textSecondary,
    fontWeight: FONTS.medium,
  },
  tableCard: {
    backgroundColor: COLORS.card,
    borderRadius: 20,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: SPACING.lg,
    ...SHADOWS.subtle,
  },
  tableTitle: {
    fontSize: 15,
    fontWeight: FONTS.bold,
    color: COLORS.text,
    marginBottom: SPACING.md,
  },
  tableRow: {
    flexDirection: 'row',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    alignItems: 'center',
  },
  tableLabel: {
    width: 90,
    fontSize: 12,
    fontWeight: FONTS.semibold,
    color: COLORS.textSecondary,
  },
  tableValLeft: {
    flex: 1,
    textAlign: 'left',
    fontSize: 12,
    fontWeight: FONTS.medium,
    color: COLORS.text,
    paddingLeft: SPACING.xs,
  },
  tableValRight: {
    flex: 1,
    textAlign: 'right',
    fontSize: 12,
    fontWeight: FONTS.medium,
    color: COLORS.text,
    paddingRight: SPACING.xs,
  },
  actionContainer: {
    marginTop: SPACING.xs,
  },
});
