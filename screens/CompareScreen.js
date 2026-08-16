import React from 'react';
import { StyleSheet, Text, View, ScrollView } from 'react-native';
import { COLORS, FONTS, SPACING, SHADOWS } from '../utils/theme';
import CustomButton from '../components/CustomButton';

export default function CompareScreen({ route, navigation }) {
  // Extract custom comparison parameters passed from routing
  const { productA, productB } = route.params || {};

  // Safe fallback definitions if no params are passed
  const prodA = productA || {
    name: 'Natural OJ',
    score: 88,
    grade: 'A',
    color: COLORS.success,
    emoji: '🍊',
    nutrition: {
      sugar: '8.4 g',
      protein: '0.7 g',
      sodium: '2 mg',
      fibre: '0.2 g',
      calories: '45 kcal',
      saturatedFat: '0 g',
    }
  };

  const prodB = productB || {
    name: 'Soda Fuzz',
    score: 24,
    grade: 'E',
    color: COLORS.danger,
    emoji: '🥤',
    nutrition: {
      sugar: '36.5 g',
      protein: '0.1 g',
      sodium: '180 mg',
      fibre: '0 g',
      calories: '150 kcal',
      saturatedFat: '0 g',
    }
  };

  const navigateToAnalysis = (productData) => {
    // Navigate back to details analysis dashboard for selected item
    navigation.navigate('ProductAnalysis', {
      productName: productData.name,
      scanData: productData.scanData || {
        score: productData.score,
        healthGrade: productData.grade,
        color: productData.color,
        nutrition: productData.nutrition,
        ingredients: [
          { name: 'Filtered Base', safety: 'safe', type: 'base' },
          { name: 'Concentrated Extract', safety: 'safe', type: 'flavor' }
        ],
        allergens: [],
        additives: productData.score < 50 ? 3 : 0,
        notes: `Analysis details resolved for ${productData.name} from comparison portal.`
      }
    });
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.header}>Product Comparison</Text>
      <Text style={styles.subheader}>Analyze and compare two food alternatives side-by-side to make the healthier decision.</Text>

      {/* Comparison Grid header */}
      <View style={styles.comparisonGrid}>
        {/* Product A */}
        <View style={[styles.column, styles.leftColumn]}>
          <Text style={styles.productEmoji}>{prodA.emoji || '🥗'}</Text>
          <Text style={styles.productName} numberOfLines={1}>{prodA.name}</Text>
          <View style={[styles.gradeBadge, { backgroundColor: prodA.color }]}>
            <Text style={styles.gradeText}>Grade {prodA.grade}</Text>
          </View>
          <Text style={styles.scoreText}>Score: {prodA.score}/100</Text>
        </View>

        <Text style={styles.vsText}>VS</Text>

        {/* Product B */}
        <View style={[styles.column, styles.rightColumn]}>
          <Text style={styles.productEmoji}>{prodB.emoji || '🥗'}</Text>
          <Text style={styles.productName} numberOfLines={1}>{prodB.name}</Text>
          <View style={[styles.gradeBadge, { backgroundColor: prodB.color }]}>
            <Text style={styles.gradeText}>Grade {prodB.grade}</Text>
          </View>
          <Text style={styles.scoreText}>Score: {prodB.score}/100</Text>
        </View>
      </View>

      {/* Attributes Comparison Table */}
      <View style={styles.tableCard}>
        <Text style={styles.tableTitle}>Nutritional Details Comparison</Text>
        
        {/* Row 1: Score */}
        <View style={styles.tableRow}>
          <Text style={styles.tableLabel}>Score</Text>
          <Text style={[styles.tableValLeft, { color: prodA.color, fontWeight: FONTS.bold }]}>
            {prodA.score}/100
          </Text>
          <Text style={[styles.tableValRight, { color: prodB.color, fontWeight: FONTS.bold }]}>
            {prodB.score}/100
          </Text>
        </View>

        {/* Row 2: Sugar */}
        <View style={styles.tableRow}>
          <Text style={styles.tableLabel}>Sugar</Text>
          <Text style={styles.tableValLeft}>{prodA.nutrition.sugar || '0 g'}</Text>
          <Text style={styles.tableValRight}>{prodB.nutrition.sugar || '0 g'}</Text>
        </View>

        {/* Row 3: Protein */}
        <View style={styles.tableRow}>
          <Text style={styles.tableLabel}>Protein</Text>
          <Text style={styles.tableValLeft}>{prodA.nutrition.protein || '0 g'}</Text>
          <Text style={styles.tableValRight}>{prodB.nutrition.protein || '0 g'}</Text>
        </View>

        {/* Row 4: Sodium */}
        <View style={styles.tableLabelRow}>
          <Text style={styles.tableLabel}>Sodium</Text>
          <Text style={styles.tableValLeft}>{prodA.nutrition.sodium || '0 mg'}</Text>
          <Text style={styles.tableValRight}>{prodB.nutrition.sodium || '0 mg'}</Text>
        </View>

        {/* Row 5: Calories */}
        <View style={styles.tableRow}>
          <Text style={styles.tableLabel}>Calories</Text>
          <Text style={styles.tableValLeft}>{prodA.nutrition.calories || '0 kcal'}</Text>
          <Text style={styles.tableValRight}>{prodB.nutrition.calories || '0 kcal'}</Text>
        </View>

        {/* Row 6: Saturated Fat */}
        <View style={styles.tableRow}>
          <Text style={styles.tableLabel}>Sat. Fat</Text>
          <Text style={styles.tableValLeft}>{prodA.nutrition.saturatedFat || '0 g'}</Text>
          <Text style={styles.tableValRight}>{prodB.nutrition.saturatedFat || '0 g'}</Text>
        </View>
      </View>

      {/* Comparison Actions */}
      <View style={styles.actionContainer}>
        <CustomButton
          title={`Analyze ${prodA.name} Ingredients`}
          onPress={() => navigateToAnalysis(prodA)}
          variant="primary"
        />
        <CustomButton
          title={`Analyze ${prodB.name} Ingredients`}
          onPress={() => navigateToAnalysis(prodB)}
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
    textAlign: 'center',
    width: '90%',
  },
  gradeBadge: {
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 8,
    marginBottom: 6,
    ...SHADOWS.subtle,
  },
  gradeText: {
    fontSize: 12,
    fontWeight: FONTS.bold,
    color: COLORS.white,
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
  tableLabelRow: {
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
