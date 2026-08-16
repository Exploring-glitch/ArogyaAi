import React from 'react';
import { StyleSheet, Text, View, TouchableOpacity, ScrollView } from 'react-native';
import { COLORS, FONTS, SPACING, SHADOWS } from '../utils/theme';

export default function ScannerScreen({ navigation }) {
  const simulateScan = (productName, scanData) => {
    navigation.navigate('ProductAnalysis', { productName, scanData });
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.header}>AI Scanner Simulator</Text>
      <Text style={styles.subheader}>Select a mock product label to simulate a real-time scanner analysis.</Text>

      {/* Viewfinder Simulator */}
      <View style={styles.viewfinderContainer}>
        <View style={styles.viewfinder}>
          <View style={styles.cornerTopLeft} />
          <View style={styles.cornerTopRight} />
          <View style={styles.cornerBottomLeft} />
          <View style={styles.cornerBottomRight} />
          <View style={styles.scanLine} />
          <Text style={styles.scanText}>📸 CAMERA SIMULATED VIEW</Text>
        </View>
      </View>

      <Text style={styles.sectionTitle}>Simulate Scan Trigger</Text>
      
      <TouchableOpacity
        style={styles.simulateCard}
        onPress={() => simulateScan('Natural Orange Juice', {
          score: 88,
          healthGrade: 'A',
          color: COLORS.success,
          ingredients: [
            { name: 'Water', safety: 'safe', type: 'base' },
            { name: 'Orange Juice Concentrate', safety: 'safe', type: 'natural' },
            { name: 'Ascorbic Acid (Vitamin C)', safety: 'safe', type: 'vitamin' },
            { name: 'Citric Acid', safety: 'safe', type: 'acidity regulator' },
            { name: 'Natural Orange Flavor', safety: 'safe', type: 'flavor' }
          ],
          additives: 0,
          notes: 'High in Vitamin C. No added sugar or artificial sweeteners.'
        })}
        activeOpacity={0.7}
      >
        <Text style={styles.simulateIcon}>🍊</Text>
        <View style={styles.simulateInfo}>
          <Text style={styles.simulateName}>Natural Orange Juice</Text>
          <Text style={styles.simulateDesc}>Healthy natural juice label</Text>
        </View>
        <Text style={styles.arrow}>→</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.simulateCard}
        onPress={() => simulateScan('Crunchy Potato Chips', {
          score: 42,
          healthGrade: 'D',
          color: COLORS.danger,
          ingredients: [
            { name: 'Potatoes', safety: 'safe', type: 'base' },
            { name: 'Vegetable Oil', safety: 'warning', type: 'fat' },
            { name: 'Monosodium Glutamate (E621)', safety: 'danger', type: 'flavor enhancer' },
            { name: 'Sodium Benzoate (E211)', safety: 'danger', type: 'preservative' },
            { name: 'Salt', safety: 'warning', type: 'sodium' }
          ],
          additives: 2,
          notes: 'High in saturated fats and sodium. Contains flavor enhancers.'
        })}
        activeOpacity={0.7}
      >
        <Text style={styles.simulateIcon}>🥔</Text>
        <View style={styles.simulateInfo}>
          <Text style={styles.simulateName}>Crunchy Potato Chips</Text>
          <Text style={styles.simulateDesc}>High sodium and preservatives</Text>
        </View>
        <Text style={styles.arrow}>→</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.simulateCard}
        onPress={() => simulateScan('Spicy Instant Noodles', {
          score: 28,
          healthGrade: 'E',
          color: COLORS.danger,
          ingredients: [
            { name: 'Wheat Flour', safety: 'safe', type: 'base' },
            { name: 'Palm Oil', safety: 'warning', type: 'fat' },
            { name: 'Tartrazine (E102)', safety: 'danger', type: 'artificial color' },
            { name: 'MSG (E621)', safety: 'danger', type: 'flavor enhancer' },
            { name: 'Potassium Carbonate', safety: 'warning', type: 'additive' },
            { name: 'Sodium Triphosphate', safety: 'warning', type: 'stabilizer' }
          ],
          additives: 4,
          notes: 'Highly processed. Contains artificial coloring agents and multiple synthetic additives.'
        })}
        activeOpacity={0.7}
      >
        <Text style={styles.simulateIcon}>🍜</Text>
        <View style={styles.simulateInfo}>
          <Text style={styles.simulateName}>Spicy Instant Noodles</Text>
          <Text style={styles.simulateDesc}>Multiple chemical additives</Text>
        </View>
        <Text style={styles.arrow}>→</Text>
      </TouchableOpacity>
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
  viewfinderContainer: {
    alignItems: 'center',
    marginBottom: SPACING.lg,
  },
  viewfinder: {
    width: '100%',
    height: 180,
    backgroundColor: '#0F172A',
    borderRadius: 20,
    position: 'relative',
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  cornerTopLeft: {
    position: 'absolute',
    top: 20,
    left: 20,
    width: 24,
    height: 24,
    borderTopWidth: 3,
    borderLeftWidth: 3,
    borderColor: COLORS.primary,
  },
  cornerTopRight: {
    position: 'absolute',
    top: 20,
    right: 20,
    width: 24,
    height: 24,
    borderTopWidth: 3,
    borderRightWidth: 3,
    borderColor: COLORS.primary,
  },
  cornerBottomLeft: {
    position: 'absolute',
    bottom: 20,
    left: 20,
    width: 24,
    height: 24,
    borderBottomWidth: 3,
    borderLeftWidth: 3,
    borderColor: COLORS.primary,
  },
  cornerBottomRight: {
    position: 'absolute',
    bottom: 20,
    right: 20,
    width: 24,
    height: 24,
    borderBottomWidth: 3,
    borderRightWidth: 3,
    borderColor: COLORS.primary,
  },
  scanLine: {
    width: '85%',
    height: 2,
    backgroundColor: COLORS.secondary,
    position: 'absolute',
    top: '50%',
    shadowColor: COLORS.secondary,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 6,
    elevation: 3,
  },
  scanText: {
    color: '#64748B',
    fontSize: 11,
    fontWeight: FONTS.bold,
    letterSpacing: 2,
    marginTop: 40,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: FONTS.bold,
    color: COLORS.text,
    marginBottom: SPACING.sm,
  },
  simulateCard: {
    backgroundColor: COLORS.card,
    borderRadius: 16,
    padding: SPACING.md,
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 6,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOWS.subtle,
  },
  simulateIcon: {
    fontSize: 28,
    marginRight: SPACING.md,
  },
  simulateInfo: {
    flex: 1,
  },
  simulateName: {
    fontSize: 15,
    fontWeight: FONTS.bold,
    color: COLORS.text,
    marginBottom: 2,
  },
  simulateDesc: {
    fontSize: 12,
    color: COLORS.textSecondary,
  },
  arrow: {
    fontSize: 18,
    color: COLORS.textSecondary,
    fontWeight: FONTS.bold,
  },
});
