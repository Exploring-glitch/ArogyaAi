import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import FeatureCard from '../components/FeatureCard';

export default function HomeScreen({ navigation }) {
  const handleFeaturePress = (featureName, description) => {
    navigation.navigate('Details', { featureName, description });
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.welcomeSection}>
        <Text style={styles.tagline}>Smart Food Intelligence</Text>
        <Text style={styles.title}>Eat Healthy, Live Better</Text>
        <Text style={styles.subtitle}>
          Scan and analyze food products in real-time to make informed dietary choices.
        </Text>
      </View>

      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Prototypes & Features</Text>
      </View>

      <FeatureCard
        title="Scan Ingredients (OCR)"
        description="Verify chemical additives, preservatives, and allergens from ingredient labels."
        icon="📸"
        onPress={() => handleFeaturePress('Scan Ingredients (OCR)', 'Verify chemical additives, preservatives, and allergens from ingredient labels.')}
      />

      <FeatureCard
        title="Nutrition Score Calculator"
        description="Get an instant health rating based on food composition and profile."
        icon="📊"
        onPress={() => handleFeaturePress('Nutrition Score Calculator', 'Get an instant health rating based on food composition and profile.')}
      />

      <FeatureCard
        title="Barcode Scanner"
        description="Quickly look up products to view their clean food rating."
        icon="🔍"
        onPress={() => handleFeaturePress('Barcode Scanner', 'Quickly look up products to view their clean food rating.')}
      />
      
      <View style={styles.footer}>
        <Text style={styles.footerText}>Smart India Hackathon 2026 Prototype</Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  content: {
    padding: 20,
    paddingBottom: 40,
  },
  welcomeSection: {
    backgroundColor: '#1E293B',
    borderRadius: 24,
    padding: 24,
    marginBottom: 24,
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.1,
    shadowRadius: 15,
    elevation: 5,
  },
  tagline: {
    color: '#10B981',
    fontWeight: '700',
    fontSize: 12,
    textTransform: 'uppercase',
    letterSpacing: 1.5,
    marginBottom: 8,
  },
  title: {
    color: '#FFFFFF',
    fontWeight: '800',
    fontSize: 24,
    marginBottom: 10,
  },
  subtitle: {
    color: '#94A3B8',
    fontSize: 14,
    lineHeight: 20,
  },
  sectionHeader: {
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#0F172A',
  },
  footer: {
    marginTop: 32,
    alignItems: 'center',
  },
  footerText: {
    color: '#94A3B8',
    fontSize: 12,
    fontWeight: '500',
  },
});
