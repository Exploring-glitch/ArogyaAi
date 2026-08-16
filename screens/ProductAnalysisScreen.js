import React from 'react';
import { StyleSheet, View, ScrollView } from 'react-native';
import { COLORS, SPACING } from '../utils/theme';
import HealthScoreCard from '../components/HealthScoreCard';
import NutritionCard from '../components/NutritionCard';
import IngredientList from '../components/IngredientList';
import AllergenWarning from '../components/AllergenWarning';
import HealthInsight from '../components/HealthInsight';
import CustomButton from '../components/CustomButton';

export default function ProductAnalysisScreen({ route, navigation }) {
  const { productName, scanData } = route.params || {};

  const resolvedName = productName || 'Sample Food Product';
  
  const resolvedScore = scanData?.score ?? 82;
  const resolvedGrade = scanData?.healthGrade ?? 'B';
  const resolvedColor = scanData?.color ?? COLORS.success;
  
  const resolvedNutrition = scanData?.nutrition || {
    calories: '245 kcal',
    protein: '8.2 g',
    carbohydrates: '32.4 g',
    sugar: '12.8 g',
    fat: '9.5 g',
    saturatedFat: '1.2 g',
    fibre: '5.4 g',
    sodium: '220 mg'
  };

  const resolvedIngredients = scanData?.ingredients || [
    { name: 'Rolled Oats', safety: 'safe', type: 'grain' },
    { name: 'Whey Protein', safety: 'safe', type: 'protein base' },
    { name: 'Sliced Almonds', safety: 'safe', type: 'nut' },
    { name: 'Honey', safety: 'safe', type: 'natural sweetener' },
    { name: 'Cane Sugar', safety: 'warning', type: 'added sweetener' },
    { name: 'Sodium Benzoate (E211)', safety: 'danger', type: 'preservative' }
  ];

  const resolvedAllergens = scanData?.allergens || ['Gluten', 'Nuts'];

  const resolvedConcerns = scanData?.concerns || [
    '⚠️ Added Sugars (Cane Sugar) present',
    '⚠️ Preservative additives (E211) detected'
  ];

  const resolvedInsight = scanData?.notes || 'This product has a good overall nutrition profile with high protein and fibre, but contains added sugars and sodium benzoate as a chemical preservative. We suggest consuming it in moderate quantities or choosing organic raw granolas.';

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* 1. Health Score Card */}
      <HealthScoreCard
        productName={resolvedName}
        score={resolvedScore}
        grade={resolvedGrade}
        color={resolvedColor}
      />

      {/* 2. Allergen Warnings */}
      <AllergenWarning allergens={resolvedAllergens} />

      {/* 3. AI Insights & Health Concerns */}
      <HealthInsight insights={resolvedInsight} concerns={resolvedConcerns} />

      {/* 4. Nutrition Facts Grid */}
      <NutritionCard nutrition={resolvedNutrition} />

      {/* 5. Ingredient Safety List */}
      <IngredientList ingredients={resolvedIngredients} />

      {/* Action Buttons */}
      <View style={styles.actionRow}>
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
  actionRow: {
    marginTop: SPACING.sm,
    marginBottom: SPACING.md,
  },
});
