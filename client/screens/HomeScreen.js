import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, View, TouchableOpacity } from 'react-native';
import { COLORS, FONTS, SPACING, SHADOWS } from '../utils/theme';
import CustomButton from '../components/CustomButton';

// Modular Mock Data for Recent Scans - easy to replace with API/database later
const RECENT_SCANS = [
  {
    id: '1',
    name: 'Almond Milk (Unsweetened)',
    grade: 'A',
    score: 92,
    color: COLORS.success,
    category: 'Beverage',
    emoji: '🥛',
  },
  {
    id: '2',
    name: 'Dark Chocolate (85% Cocoa)',
    grade: 'B',
    score: 78,
    color: COLORS.success,
    category: 'Snack',
    emoji: '🍫',
  },
  {
    id: '3',
    name: 'Glazed Donut Loops',
    grade: 'E',
    score: 18,
    color: COLORS.danger,
    category: 'Confectionery',
    emoji: '🍩',
  },
];

const DIETARY_GOALS = [
  { id: '1', label: 'High Protein', emoji: '💪' },
  { id: '2', label: 'Weight Management', emoji: '⚖️' },
  { id: '3', label: 'Healthy Eating', emoji: '🥗' },
  { id: '4', label: 'Fitness', emoji: '🏃' },
];

export default function HomeScreen({ navigation }) {
  const [selectedGoal, setSelectedGoal] = useState('3'); // Default to Healthy Eating

  const handleProductPress = (product) => {
    // Generate mock analysis payload matching scanner redirect format
    navigation.navigate('ProductAnalysis', {
      productName: product.name,
      scanData: {
        score: product.score,
        healthGrade: product.grade,
        color: product.color,
        ingredients: [
          { name: 'Filtered Water', safety: 'safe', type: 'base' },
          { name: 'Organic Raw Ingredients', safety: 'safe', type: 'base' },
          { name: 'Natural Extracts', safety: 'safe', type: 'flavor' },
          { name: 'Slight Sugar/Sodium content', safety: product.score < 50 ? 'danger' : 'warning', type: 'additive' }
        ],
        additives: product.score < 50 ? 4 : 0,
        notes: `Recent scan analysis for ${product.name}. This food item has a health safety score of ${product.score}/100.`
      }
    });
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* Header section */}
      <View style={styles.headerSection}>
        <Text style={styles.greetingText}>Good morning 👋</Text>
        <Text style={styles.headerSubtitle}>What are you eating today?</Text>
      </View>

      {/* Main Scan Card */}
      <View style={styles.scanCard}>
        <View style={styles.scanHeader}>
          <View style={styles.scanIconContainer}>
            <Text style={styles.scanIconEmoji}>📸</Text>
          </View>
          <View style={styles.scanTextContainer}>
            <Text style={styles.scanCardTitle}>Scan a Food Product</Text>
            <Text style={styles.scanCardSubtitle}>Scan a barcode or nutrition label</Text>
          </View>
        </View>
        <CustomButton
          title="Scan Now"
          onPress={() => navigation.navigate('Scanner')}
          variant="primary"
        />
      </View>

      {/* Illness Diet Advisor Card */}
      <View style={[styles.scanCard, { borderColor: '#E2E8F0', marginTop: -SPACING.sm, marginBottom: SPACING.lg }]}>
        <View style={styles.scanHeader}>
          <View style={[styles.scanIconContainer, { backgroundColor: '#FEF2F2' }]}>
            <Text style={styles.scanIconEmoji}>🤒</Text>
          </View>
          <View style={styles.scanTextContainer}>
            <Text style={styles.scanCardTitle}>Illness Diet Advisor</Text>
            <Text style={styles.scanCardSubtitle}>Safe packaged foods to consume during illness</Text>
          </View>
        </View>
        <CustomButton
          title="Open Advisor"
          onPress={() => navigation.navigate('IllnessGuidance')}
          variant="secondary"
        />
      </View>

      {/* Your Goal Section */}
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Your Goal</Text>
        <Text style={styles.sectionSubtitle}>Select a health goal to customize alerts</Text>
      </View>
      
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.goalsScrollView}
        contentContainerStyle={styles.goalsContainer}
      >
        {DIETARY_GOALS.map((goal) => {
          const isSelected = selectedGoal === goal.id;
          return (
            <TouchableOpacity
              key={goal.id}
              style={[
                styles.goalChip,
                isSelected && styles.goalChipSelected,
              ]}
              onPress={() => setSelectedGoal(goal.id)}
              activeOpacity={0.7}
            >
              <Text style={styles.goalEmoji}>{goal.emoji}</Text>
              <Text style={[
                styles.goalLabel,
                isSelected && styles.goalLabelSelected,
              ]}>
                {goal.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {/* Recent Scans Section */}
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Recent Scans</Text>
        <Text style={styles.sectionSubtitle}>Quick review of ingredients analyzed</Text>
      </View>

      <View style={styles.scansList}>
        {RECENT_SCANS.map((item) => (
          <TouchableOpacity
            key={item.id}
            style={styles.recentScanCard}
            onPress={() => handleProductPress(item)}
            activeOpacity={0.7}
          >
            <View style={styles.scanCardLeft}>
              <View style={styles.productEmojiBox}>
                <Text style={styles.productEmoji}>{item.emoji}</Text>
              </View>
              <View style={styles.productInfo}>
                <Text style={styles.productName} numberOfLines={1}>
                  {item.name}
                </Text>
                <Text style={styles.productCategory}>{item.category}</Text>
              </View>
            </View>

            <View style={styles.scanCardRight}>
              <View style={[styles.ratingBadge, { backgroundColor: item.color }]}>
                <Text style={styles.ratingGrade}>{item.grade}</Text>
              </View>
              <Text style={styles.ratingScore}>{item.score}/100</Text>
            </View>
          </TouchableOpacity>
        ))}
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
  headerSection: {
    marginBottom: SPACING.md,
    marginTop: SPACING.xs,
  },
  greetingText: {
    fontSize: 22,
    fontWeight: FONTS.heavy,
    color: COLORS.text,
  },
  headerSubtitle: {
    fontSize: 14,
    color: COLORS.textSecondary,
    fontWeight: FONTS.medium,
    marginTop: 2,
  },
  scanCard: {
    backgroundColor: COLORS.card,
    borderRadius: 20,
    padding: SPACING.md,
    marginBottom: SPACING.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOWS.medium,
  },
  scanHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  scanIconContainer: {
    width: 52,
    height: 52,
    borderRadius: 14,
    backgroundColor: '#ECFDF5',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: SPACING.md,
  },
  scanIconEmoji: {
    fontSize: 26,
  },
  scanTextContainer: {
    flex: 1,
  },
  scanCardTitle: {
    fontSize: 16,
    fontWeight: FONTS.bold,
    color: COLORS.text,
    marginBottom: 2,
  },
  scanCardSubtitle: {
    fontSize: 12,
    color: COLORS.textSecondary,
  },
  sectionHeader: {
    marginBottom: SPACING.sm,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: FONTS.bold,
    color: COLORS.text,
  },
  sectionSubtitle: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  goalsScrollView: {
    marginBottom: SPACING.lg,
    marginHorizontal: -SPACING.md, // Bleed out to screen borders
  },
  goalsContainer: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs,
  },
  goalChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 99,
    paddingVertical: 10,
    paddingHorizontal: 16,
    marginRight: SPACING.sm,
    ...SHADOWS.subtle,
  },
  goalChipSelected: {
    borderColor: COLORS.primary,
    backgroundColor: '#ECFDF5',
    borderWidth: 2,
  },
  goalEmoji: {
    fontSize: 15,
    marginRight: 6,
  },
  goalLabel: {
    fontSize: 13,
    fontWeight: FONTS.semibold,
    color: COLORS.textSecondary,
  },
  goalLabelSelected: {
    color: COLORS.primary,
    fontWeight: FONTS.bold,
  },
  scansList: {
    marginTop: SPACING.xs,
  },
  recentScanCard: {
    backgroundColor: COLORS.card,
    borderRadius: 16,
    padding: SPACING.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginVertical: 6,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOWS.subtle,
  },
  scanCardLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  productEmojiBox: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: '#F1F5F9',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: SPACING.md,
  },
  productEmoji: {
    fontSize: 20,
  },
  productInfo: {
    flex: 1,
    paddingRight: SPACING.sm,
  },
  productName: {
    fontSize: 14,
    fontWeight: FONTS.bold,
    color: COLORS.text,
    marginBottom: 2,
  },
  productCategory: {
    fontSize: 11,
    color: COLORS.textSecondary,
  },
  scanCardRight: {
    alignItems: 'flex-end',
  },
  ratingBadge: {
    width: 32,
    height: 32,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 4,
    ...SHADOWS.subtle,
  },
  ratingGrade: {
    fontSize: 16,
    fontWeight: FONTS.heavy,
    color: COLORS.white,
  },
  ratingScore: {
    fontSize: 10,
    color: COLORS.textSecondary,
    fontWeight: FONTS.bold,
  },
});
