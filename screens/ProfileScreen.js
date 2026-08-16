import React, { useState } from 'react';
import { StyleSheet, Text, View, ScrollView, Switch } from 'react-native';
import { COLORS, FONTS, SPACING, SHADOWS } from '../utils/theme';

export default function ProfileScreen() {
  const [preferences, setPreferences] = useState({
    vegan: false,
    diabetic: true,
    lowSodium: true,
    glutenFree: false,
    lactoseFree: false,
  });

  const togglePreference = (key) => {
    setPreferences((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* User Info Header */}
      <View style={styles.profileHeader}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>AS</Text>
        </View>
        <Text style={styles.profileName}>Aarav Sharma</Text>
        <Text style={styles.profileMeta}>Dietary Profile: Active</Text>
      </View>

      {/* Preferences Section */}
      <Text style={styles.sectionTitle}>Dietary Preferences & Alerts</Text>
      <Text style={styles.sectionDesc}>Select options below. ArogyaAi will flag matching ingredients during scans.</Text>

      <View style={styles.preferenceCard}>
        {/* Row 1 */}
        <View style={styles.prefRow}>
          <View style={styles.prefInfo}>
            <Text style={styles.prefTitle}>🌱 Vegan Mode</Text>
            <Text style={styles.prefSubtitle}>Flag non-plant based ingredients</Text>
          </View>
          <Switch
            value={preferences.vegan}
            onValueChange={() => togglePreference('vegan')}
            trackColor={{ false: '#CBD5E1', true: '#A7F3D0' }}
            thumbColor={preferences.vegan ? COLORS.primary : '#F1F5F9'}
          />
        </View>

        {/* Row 2 */}
        <View style={styles.prefRow}>
          <View style={styles.prefInfo}>
            <Text style={styles.prefTitle}>🍬 Sugar / Diabetic Friendly</Text>
            <Text style={styles.prefSubtitle}>Warn on high Glycemic index or added sugar</Text>
          </View>
          <Switch
            value={preferences.diabetic}
            onValueChange={() => togglePreference('diabetic')}
            trackColor={{ false: '#CBD5E1', true: '#A7F3D0' }}
            thumbColor={preferences.diabetic ? COLORS.primary : '#F1F5F9'}
          />
        </View>

        {/* Row 3 */}
        <View style={styles.prefRow}>
          <View style={styles.prefInfo}>
            <Text style={styles.prefTitle}>🧂 Low Sodium Watch</Text>
            <Text style={styles.prefSubtitle}>Flag items exceeding high salt limits</Text>
          </View>
          <Switch
            value={preferences.lowSodium}
            onValueChange={() => togglePreference('lowSodium')}
            trackColor={{ false: '#CBD5E1', true: '#A7F3D0' }}
            thumbColor={preferences.lowSodium ? COLORS.primary : '#F1F5F9'}
          />
        </View>

        {/* Row 4 */}
        <View style={styles.prefRow}>
          <View style={styles.prefInfo}>
            <Text style={styles.prefTitle}>🌾 Gluten-Free Alert</Text>
            <Text style={styles.prefSubtitle}>Flag wheat, barley, or rye derivatives</Text>
          </View>
          <Switch
            value={preferences.glutenFree}
            onValueChange={() => togglePreference('glutenFree')}
            trackColor={{ false: '#CBD5E1', true: '#A7F3D0' }}
            thumbColor={preferences.glutenFree ? COLORS.primary : '#F1F5F9'}
          />
        </View>
      </View>
      
      <View style={styles.settingsFooter}>
        <Text style={styles.footerText}>ArogyaAi Food Database v1.0.2</Text>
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
  profileHeader: {
    backgroundColor: COLORS.card,
    borderRadius: 20,
    padding: SPACING.lg,
    alignItems: 'center',
    marginBottom: SPACING.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOWS.subtle,
  },
  avatar: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: '#ECFDF5',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: SPACING.sm,
    borderWidth: 2,
    borderColor: COLORS.primary,
  },
  avatarText: {
    fontSize: 24,
    fontWeight: FONTS.bold,
    color: COLORS.primary,
  },
  profileName: {
    fontSize: 18,
    fontWeight: FONTS.bold,
    color: COLORS.text,
    marginBottom: 2,
  },
  profileMeta: {
    fontSize: 12,
    color: COLORS.textSecondary,
    fontWeight: FONTS.medium,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: FONTS.bold,
    color: COLORS.text,
    marginBottom: 4,
  },
  sectionDesc: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginBottom: SPACING.md,
    lineHeight: 16,
  },
  preferenceCard: {
    backgroundColor: COLORS.card,
    borderRadius: 20,
    paddingHorizontal: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOWS.subtle,
  },
  prefRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  prefInfo: {
    flex: 1,
    paddingRight: SPACING.sm,
  },
  prefTitle: {
    fontSize: 14,
    fontWeight: FONTS.bold,
    color: COLORS.text,
    marginBottom: 2,
  },
  prefSubtitle: {
    fontSize: 12,
    color: COLORS.textSecondary,
  },
  settingsFooter: {
    marginTop: SPACING.xl,
    alignItems: 'center',
  },
  footerText: {
    fontSize: 11,
    color: COLORS.textSecondary,
    fontWeight: FONTS.medium,
  },
});
