import React from 'react';
import { StyleSheet, Text, View, ScrollView } from 'react-native';
import { COLORS, FONTS, SPACING, SHADOWS } from '../utils/theme';
import CustomButton from '../components/CustomButton';

// Parse numeric values from unit strings (e.g. "12.8 g" -> 12.8)
const parseNumberVal = (val) => {
  if (val === undefined || val === null) return 0;
  if (typeof val === 'number') return val;
  const num = parseFloat(val.toString().replace(/[^\d.]/g, ''));
  return isNaN(num) ? 0 : num;
};

// Compare two values and return which product is healthier ('A' or 'B', or null for tie)
const getWinner = (valA, valB, lowerIsBetter = false) => {
  const numA = parseNumberVal(valA);
  const numB = parseNumberVal(valB);
  
  if (numA === numB) return null;
  if (lowerIsBetter) {
    return numA < numB ? 'A' : 'B';
  }
  return numA > numB ? 'A' : 'B';
};

export default function CompareScreen({ route, navigation }) {
  const { productA, productB } = route.params || {};

  // Setup visual templates for fallback if no parameter navigation occurred
  const prodA = productA || {
    name: 'Natural OJ',
    score: 88,
    grade: 'A',
    color: COLORS.success,
    emoji: '🍊',
    price: '₹120',
    nutrition: {
      calories: '45 kcal',
      protein: '0.7 g',
      carbohydrates: '10.4 g',
      sugar: '8.4 g',
      fat: '0.2 g',
      saturatedFat: '0 g',
      fibre: '0.2 g',
      sodium: '2 mg'
    }
  };

  const prodB = productB || {
    name: 'Soda Fuzz',
    score: 24,
    grade: 'E',
    color: COLORS.danger,
    emoji: '🥤',
    price: '₹40',
    nutrition: {
      calories: '150 kcal',
      protein: '0.1 g',
      carbohydrates: '36.5 g',
      sugar: '36.5 g',
      fat: '0 g',
      saturatedFat: '0 g',
      fibre: '0 g',
      sodium: '180 mg'
    }
  };

  const navigateToAnalysis = (productData) => {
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

  // 1. Determine Win Metrics for Goal Card
  const scoreWinner = getWinner(prodA.score, prodB.score, false);
  const betterProduct = scoreWinner === 'A' ? prodA : prodB;
  const otherProduct = scoreWinner === 'A' ? prodB : prodA;
  
  const scoreDiff = Math.abs(prodA.score - prodB.score);
  const sugarDiff = Math.abs(parseNumberVal(prodA.nutrition.sugar) - parseNumberVal(prodB.nutrition.sugar)).toFixed(1);
  const fibreDiff = Math.abs(parseNumberVal(prodA.nutrition.fibre) - parseNumberVal(prodB.nutrition.fibre)).toFixed(1);

  let goalVerdictExplanation = '';
  if (scoreDiff === 0) {
    goalVerdictExplanation = `Both products are nutritionally equivalent. We suggest reviewing the ingredients breakdown to verify chemical preservatives.`;
  } else {
    goalVerdictExplanation = `${betterProduct.name} is the better choice for your goal. It scores ${scoreDiff} points higher, with ${sugarDiff}g less sugar and ${fibreDiff}g more dietary fibre compared to ${otherProduct.name}.`;
  }

  // Helper row component to compare parameters
  const ComparisonRow = ({ label, valA, valB, lowerIsBetter = false }) => {
    const winner = getWinner(valA, valB, lowerIsBetter);
    
    return (
      <View style={styles.tableRow}>
        <Text style={styles.tableLabel}>{label}</Text>
        <Text style={[
          styles.tableValLeft,
          winner === 'A' && styles.winningVal
        ]}>
          {valA} {winner === 'A' ? '✓' : ''}
        </Text>
        <Text style={[
          styles.tableValRight,
          winner === 'B' && styles.winningVal
        ]}>
          {valB} {winner === 'B' ? '✓' : ''}
        </Text>
      </View>
    );
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.header}>Product Comparison</Text>
      <Text style={styles.subheader}>Analyze and compare two food alternatives side-by-side to make the healthier decision.</Text>

      {/* Grid Summary Headers */}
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

      {/* Comparisons Checklist Card */}
      <View style={styles.tableCard}>
        <Text style={styles.tableTitle}>Nutritional Details Comparison</Text>
        
        <ComparisonRow label="Health Score" valA={`${prodA.score}/100`} valB={`${prodB.score}/100`} lowerIsBetter={false} />
        <ComparisonRow label="Calories" valA={prodA.nutrition.calories || '0 kcal'} valB={prodB.nutrition.calories || '0 kcal'} lowerIsBetter={true} />
        <ComparisonRow label="Protein" valA={prodA.nutrition.protein || '0 g'} valB={prodB.nutrition.protein || '0 g'} lowerIsBetter={false} />
        <ComparisonRow label="Sugar" valA={prodA.nutrition.sugar || '0 g'} valB={prodB.nutrition.sugar || '0 g'} lowerIsBetter={true} />
        <ComparisonRow label="Fat" valA={prodA.nutrition.fat || '0 g'} valB={prodB.nutrition.fat || '0 g'} lowerIsBetter={true} />
        <ComparisonRow label="Sat. Fat" valA={prodA.nutrition.saturatedFat || '0 g'} valB={prodB.nutrition.saturatedFat || '0 g'} lowerIsBetter={true} />
        <ComparisonRow label="Fibre" valA={prodA.nutrition.fibre || '0 g'} valB={prodB.nutrition.fibre || '0 g'} lowerIsBetter={false} />
        <ComparisonRow label="Sodium" valA={prodA.nutrition.sodium || '0 mg'} valB={prodB.nutrition.sodium || '0 mg'} lowerIsBetter={true} />
        <ComparisonRow label="Price" valA={prodA.price || '—'} valB={prodB.price || '—'} lowerIsBetter={true} />
      </View>

      {/* Better Choice for Your Goal Section */}
      <View style={styles.verdictCard}>
        <Text style={styles.verdictTitle}>🏆 Better Choice for Your Goal</Text>
        <Text style={styles.verdictBody}>{goalVerdictExplanation}</Text>
      </View>

      {/* Actions */}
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
  winningVal: {
    color: COLORS.success,
    fontWeight: FONTS.bold,
  },
  verdictCard: {
    backgroundColor: '#ECFDF5',
    borderWidth: 1,
    borderColor: '#A7F3D0',
    borderRadius: 16,
    padding: SPACING.md,
    marginBottom: SPACING.lg,
    ...SHADOWS.subtle,
  },
  verdictTitle: {
    fontSize: 14,
    fontWeight: FONTS.bold,
    color: COLORS.primary,
    marginBottom: 4,
  },
  verdictBody: {
    fontSize: 12,
    color: '#065F46',
    lineHeight: 18,
  },
  actionContainer: {
    marginTop: SPACING.xs,
  },
});
