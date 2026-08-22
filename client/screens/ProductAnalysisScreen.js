import React, { useState, useEffect } from 'react';
import { StyleSheet, View, ScrollView, Text, ActivityIndicator } from 'react-native';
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

  const [alternatives, setAlternatives] = useState([]);
  const [loadingAlternatives, setLoadingAlternatives] = useState(true);

  const getScoreColor = (score) => {
    if (score >= 80) return COLORS.success || '#10B981';
    if (score >= 60) return COLORS.success || '#10B981';
    if (score >= 40) return COLORS.warning || '#F59E0B';
    if (score >= 20) return '#F97316';
    return COLORS.danger || '#EF4444';
  };

  useEffect(() => {
    let active = true;
    const fetchAlternatives = async () => {
      setLoadingAlternatives(true);
      try {
        const data = await recommendationService.getAlternativesAsync(resolvedName, resolvedCategory);
        if (active) {
          const processed = data.map((alt, idx) => ({
            ...alt,
            id: alt.id || `alt-${idx}-${Date.now()}`,
            color: alt.color || getScoreColor(alt.score)
          }));
          setAlternatives(processed);
        }
      } catch (err) {
        console.error('[ANALYSIS SCREEN] Error fetching alternatives:', err);
      } finally {
        if (active) {
          setLoadingAlternatives(false);
        }
      }
    };
    fetchAlternatives();
    return () => { active = false; };
  }, [resolvedName, resolvedCategory]);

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
        productB: {
          ...alternativeProduct,
          color: alternativeProduct.color || getScoreColor(alternativeProduct.score)
        }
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
        
        {loadingAlternatives ? (
          <ActivityIndicator size="small" color={COLORS.primary} style={{ marginVertical: SPACING.md }} />
        ) : alternatives.length > 0 ? (
          alternatives.map((alt) => (
            <AlternativeCard
              key={alt.id}
              product={alt}
              onCompare={handleCompare}
            />
          ))
        ) : (
          <Text style={styles.noAlternativesText}>No healthier alternatives found for this product.</Text>
        )}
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
  noAlternativesText: {
    color: COLORS.textSecondary,
    fontSize: 12,
    fontStyle: 'italic',
    textAlign: 'center',
    marginVertical: SPACING.md,
  },
});
