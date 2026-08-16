import React from 'react';
import { StyleSheet, View, ScrollView, Text } from 'react-native';
import { COLORS, FONTS, SPACING } from '../utils/theme';
import { calculateHealthScore } from '../utils/scoringEngine';
import { recommendationService } from '../services/recommendationService';
import HealthScoreCard from '../components/HealthScoreCard';
import NutritionCard from '../components/NutritionCard';
import IngredientList from '../components/IngredientList';
import AllergenWarning from '../components/AllergenWarning';
import HealthInsight from '../components/HealthInsight';
import AlternativeCard from '../components/AlternativeCard';
import CustomButton from '../components/CustomButton';

export default function ProductAnalysisScreen({ route, navigation }) {
  const { productName, scanData } = route.params || {};

  const resolvedName = productName || 'Sample Food Product';
  
  // Set up default nutrition values if not provided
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

  // Run dynamic calculation through rule-based scoring engine!
  const scoringResult = calculateHealthScore(resolvedNutrition);

  const resolvedScore = scanData?.score ?? scoringResult.score;
  const resolvedGrade = scanData?.healthGrade ?? scoringResult.healthGrade;
  const resolvedColor = scanData?.color ?? scoringResult.color;
  const resolvedConcerns = scanData?.concerns ?? scoringResult.concerns;
  const resolvedInsight = scanData?.notes ?? scoringResult.notes;

  const resolvedIngredients = scanData?.ingredients || [
    { name: 'Rolled Oats', safety: 'safe', type: 'grain' },
    { name: 'Whey Protein', safety: 'safe', type: 'protein base' },
    { name: 'Sliced Almonds', safety: 'safe', type: 'nut' },
    { name: 'Honey', safety: 'safe', type: 'natural sweetener' },
    { name: 'Cane Sugar', safety: 'warning', type: 'added sweetener' },
    { name: 'Sodium Benzoate (E211)', safety: 'danger', type: 'preservative' }
  ];

  const resolvedAllergens = scanData?.allergens || ['Gluten', 'Nuts'];
  const resolvedCategory = scanData?.category || (resolvedName.toLowerCase().includes('juice') ? 'beverage' : resolvedName.toLowerCase().includes('chips') ? 'snack' : 'grain');

  // Fetch mock alternatives based on category from modular recommendation service
  const alternatives = recommendationService.getAlternatives(resolvedCategory);

  const handleCompare = (alternativeProduct) => {
    // Navigate to Compare screen inside MainTabs with parameters pre-loaded
    navigation.navigate('MainTabs', {
      screen: 'Compare',
      params: {
        productA: {
          name: resolvedName,
          score: resolvedScore,
          grade: resolvedGrade,
          color: resolvedColor,
          emoji: resolvedName.toLowerCase().includes('juice') ? '🍊' : resolvedName.toLowerCase().includes('chips') ? '🥔' : resolvedName.toLowerCase().includes('noodles') ? '🍜' : '🥗',
          nutrition: resolvedNutrition
        },
        productB: alternativeProduct
      }
    });
  };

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

      {/* 6. Better Alternatives Section */}
      <View style={styles.alternativesSection}>
        <Text style={styles.sectionTitle}>🍀 Better Alternatives</Text>
        <Text style={styles.sectionSubtitle}>Healthy substitutes recommended in this food category</Text>
        
        {alternatives.map((alt) => (
          <AlternativeCard
            key={alt.id}
            product={alt}
            onCompare={handleCompare}
          />
        ))}
      </View>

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
  alternativesSection: {
    marginTop: SPACING.lg,
    marginBottom: SPACING.md,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: FONTS.bold,
    color: COLORS.text,
    marginBottom: 2,
  },
  sectionSubtitle: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginBottom: SPACING.sm,
  },
  actionRow: {
    marginTop: SPACING.sm,
    marginBottom: SPACING.md,
  },
});
