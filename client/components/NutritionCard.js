import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { COLORS, FONTS, SPACING, SHADOWS } from '../utils/theme';

export default function NutritionCard({ nutrition }) {
  const data = nutrition || {
    calories: '120 kcal',
    protein: '6 g',
    carbohydrates: '18 g',
    sugar: '2 g',
    fat: '3.5 g',
    saturatedFat: '0.5 g',
    fibre: '4 g',
    sodium: '80 mg'
  };

  const NutrientItem = ({ label, value, flag }) => {
    let flagStyle = {};
    if (flag === 'high') {
      flagStyle = { color: COLORS.danger, fontWeight: FONTS.bold };
    } else if (flag === 'good') {
      flagStyle = { color: COLORS.success, fontWeight: FONTS.bold };
    }

    return (
      <View style={styles.nutrientBox}>
        <Text style={styles.nutrientLabel}>{label}</Text>
        <Text style={[styles.nutrientValue, flagStyle]}>{value}</Text>
      </View>
    );
  };

  return (
    <View style={styles.card}>
      <Text style={styles.cardTitle}>Nutrition Facts (per 100g)</Text>
      
      <View style={styles.grid}>
        <View style={styles.row}>
          <NutrientItem label="Calories" value={data.calories} />
          <NutrientItem label="Protein" value={data.protein} flag={parseFloat(data.protein) > 5 ? 'good' : ''} />
        </View>
        
        <View style={styles.row}>
          <NutrientItem label="Carbs" value={data.carbohydrates} />
          <NutrientItem label="Sugar" value={data.sugar} flag={parseFloat(data.sugar) > 10 ? 'high' : ''} />
        </View>

        <View style={styles.row}>
          <NutrientItem label="Fats" value={data.fat} />
          <NutrientItem label="Sat. Fat" value={data.saturatedFat} flag={parseFloat(data.saturatedFat) > 3 ? 'high' : ''} />
        </View>

        <View style={styles.row}>
          <NutrientItem label="Fibre" value={data.fibre} flag={parseFloat(data.fibre) > 3 ? 'good' : ''} />
          <NutrientItem label="Sodium" value={data.sodium} flag={parseFloat(data.sodium) > 400 ? 'high' : ''} />
        </View>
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
    marginBottom: SPACING.md,
  },
  grid: {
    width: '100%',
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: SPACING.sm,
  },
  nutrientBox: {
    flex: 1,
    backgroundColor: COLORS.background,
    borderRadius: 10,
    padding: 10,
    marginHorizontal: 4,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  nutrientLabel: {
    fontSize: 10,
    color: COLORS.textSecondary,
    fontWeight: FONTS.bold,
    textTransform: 'uppercase',
    marginBottom: 2,
  },
  nutrientValue: {
    fontSize: 14,
    fontWeight: FONTS.semibold,
    color: COLORS.text,
  },
});
