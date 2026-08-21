import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import CustomButton from '../components/CustomButton';

export default function DetailsScreen({ route, navigation }) {
  const { featureName, description } = route.params || {
    featureName: 'Details Screen',
    description: 'Feature overview details.',
  };

  return (
    <View style={styles.container}>
      <View style={styles.card}>
        <View style={styles.badge}>
          <Text style={styles.badgeText}>Ready for Implementation</Text>
        </View>
        <Text style={styles.title}>{featureName}</Text>
        <Text style={styles.description}>{description}</Text>
        
        <View style={styles.statusBox}>
          <Text style={styles.statusTitle}>🔍 Setup Progress:</Text>
          <Text style={styles.statusItem}>✓ React Navigation Connected</Text>
          <Text style={styles.statusItem}>✓ Navigation Stack Ready</Text>
          <Text style={styles.statusItem}>⏳ Core Service Integration Pending</Text>
        </View>
      </View>

      <View style={styles.buttonContainer}>
        <CustomButton
          title="Return to Dashboard"
          onPress={() => navigation.goBack()}
          variant="primary"
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
    padding: 20,
    justifyContent: 'space-between',
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 24,
    marginTop: 10,
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 12,
    elevation: 3,
    borderWidth: 1,
    borderColor: '#F1F5F9',
  },
  badge: {
    alignSelf: 'flex-start',
    backgroundColor: '#ECFDF5',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 99,
    marginBottom: 16,
  },
  badgeText: {
    color: '#059669',
    fontSize: 12,
    fontWeight: '700',
  },
  title: {
    fontSize: 22,
    fontWeight: '800',
    color: '#0F172A',
    marginBottom: 12,
  },
  description: {
    fontSize: 14,
    color: '#64748B',
    lineHeight: 22,
    marginBottom: 24,
  },
  statusBox: {
    backgroundColor: '#F8FAFC',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  statusTitle: {
    fontWeight: '700',
    color: '#334155',
    marginBottom: 10,
    fontSize: 14,
  },
  statusItem: {
    fontSize: 13,
    color: '#475569',
    marginVertical: 4,
  },
  buttonContainer: {
    marginBottom: 20,
  },
});
