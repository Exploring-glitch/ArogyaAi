import { COLORS } from './theme';

/**
 * Parses numeric value from a string (e.g., "12.8 g" -> 12.8)
 */
function parseGrams(val) {
  if (val === undefined || val === null) return 0;
  if (typeof val === 'number') return val;
  const num = parseFloat(val.toString().replace(/[^\d.]/g, ''));
  return isNaN(num) ? 0 : num;
}

/**
 * Parses sodium specifically, converting grams to milligrams if "g" unit is specified (e.g. "0.22 g" -> 220 mg)
 */
function parseSodium(val) {
  if (val === undefined || val === null) return 0;
  if (typeof val === 'number') return val;
  const str = val.toString().toLowerCase().trim();
  const num = parseFloat(str.replace(/[^\d.]/g, ''));
  if (isNaN(num)) return 0;

  // If unit is grams (e.g. "0.22 g" or "0.22g") instead of mg
  if (str.includes('g') && !str.includes('mg')) {
    return num * 1000;
  }
  return num;
}

/**
 * Rule-based health scoring engine for ArogyaAi.
 * Calculates score from 0 to 100 based on nutritional components per 100g.
 * 
 * @param {Object} nutrition - Nutrient values (calories, sugar, sodium, fat, saturatedFat, protein, fibre)
 */
export function calculateHealthScore(nutrition) {
  const calories = parseGrams(nutrition.calories);
  const sugar = parseGrams(nutrition.sugar);
  const fat = parseGrams(nutrition.fat);
  const saturatedFat = parseGrams(nutrition.saturatedFat);
  const protein = parseGrams(nutrition.protein);
  const fibre = parseGrams(nutrition.fibre);
  const sodium = parseSodium(nutrition.sodium); // in mg

  // Base score start
  let score = 50;

  // 1. Deduct Calories (max -10)
  // 80 kcal = -2 points
  const calorieDeduction = Math.min(10, Math.floor(calories / 80) * 2);
  score -= calorieDeduction;

  // 2. Deduct Sugar (max -30)
  // 3g sugar = -3 points
  const sugarDeduction = Math.min(30, Math.floor(sugar / 3) * 3);
  score -= sugarDeduction;

  // 3. Deduct Sodium (max -30)
  // 80mg sodium = -3 points
  const sodiumDeduction = Math.min(30, Math.floor(sodium / 80) * 3);
  score -= sodiumDeduction;

  // 4. Deduct Saturated Fat (max -20)
  // 1g saturated fat = -2 points
  const satFatDeduction = Math.min(20, Math.floor(saturatedFat / 1) * 2);
  score -= satFatDeduction;

  // 5. Add Protein (max +15)
  // 1.5g protein = +3 points
  const proteinAddition = Math.min(15, Math.floor(protein / 1.5) * 3);
  score += proteinAddition;

  // 6. Add Fibre (max +20)
  // 0.8g fiber = +4 points
  const fibreAddition = Math.min(20, Math.floor(fibre / 0.8) * 4);
  score += fibreAddition;

  // 7. Low-content Bonuses
  if (sugar < 5) score += 5;
  if (saturatedFat < 1.5) score += 5;
  if (sodium < 120) score += 5;

  // Clamp final score between 0 and 100
  const finalScore = Math.max(0, Math.min(100, score));

  // Determine Grade & Verdict
  let healthGrade = 'C';
  let color = COLORS.warning;
  let rating = 'MODERATE';

  if (finalScore >= 80) {
    healthGrade = 'A';
    color = COLORS.success;
    rating = 'EXCELLENT';
  } else if (finalScore >= 60) {
    healthGrade = 'B';
    color = COLORS.success;
    rating = 'GOOD';
  } else if (finalScore >= 40) {
    healthGrade = 'C';
    color = COLORS.warning;
    rating = 'MODERATE';
  } else if (finalScore >= 20) {
    healthGrade = 'D';
    color = COLORS.warning;
    rating = '#F97316'; // Orange warning
    rating = 'POOR';
  } else {
    healthGrade = 'E';
    color = COLORS.danger;
    rating = 'BAD';
  }

  // Generate Explanations and Concerns
  const positiveInsights = [];
  const healthConcerns = [];

  // Sugar Feedback
  if (sugar > 15) {
    healthConcerns.push('⚠️ High Sugar content (exceeds 15g/100g)');
  } else if (sugar < 5) {
    positiveInsights.push('✓ Low sugar content');
  } else {
    positiveInsights.push('✓ Moderate sugar level');
  }

  // Sodium Feedback
  if (sodium > 400) {
    healthConcerns.push('⚠️ High Sodium levels (exceeds 400mg/100g)');
  } else if (sodium < 120) {
    positiveInsights.push('✓ Low sodium content');
  } else {
    positiveInsights.push('✓ Moderate sodium level');
  }

  // Saturated Fat Feedback
  if (saturatedFat > 4) {
    healthConcerns.push('⚠️ High Saturated Fat (exceeds 4g/100g)');
  } else if (saturatedFat < 1.5) {
    positiveInsights.push('✓ Low saturated fat');
  }

  // Protein Feedback
  if (protein > 8) {
    positiveInsights.push('✓ Good source of protein');
  } else if (protein < 2) {
    healthConcerns.push('⚠️ Low protein content');
  }

  // Fibre Feedback
  if (fibre > 4) {
    positiveInsights.push('✓ Good fiber content');
  } else if (fibre < 1.5) {
    healthConcerns.push('⚠️ Low fiber content');
  }

  // Build a summary explanation/AI Insight text representation
  let insightText = '';
  if (finalScore >= 80) {
    insightText = 'This product is highly nutritious and clean. It is rich in positive nutrients like protein/fibre with negligible sodium, saturated fats, or added sugars. Highly recommended for daily consumption.';
  } else if (finalScore >= 60) {
    insightText = 'A healthy food choice overall. It has good nutritional balance, though you should verify sugar or saturated fat levels depending on your active dietary profile.';
  } else if (finalScore >= 40) {
    insightText = 'This product has moderate health concerns. We suggest limiting intake due to moderate sodium or sugar content. Check the ingredients breakdown for artificial additives.';
  } else {
    insightText = 'This product is heavily processed, with excessive sugar, sodium, or trans fats. Regular intake can affect cholesterol and cardiovascular health. We recommend choosing healthier natural alternatives.';
  }

  return {
    score: finalScore,
    healthGrade,
    color,
    rating,
    concerns: healthConcerns,
    insights: positiveInsights,
    notes: insightText
  };
}
export default calculateHealthScore;
