import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  Dimensions,
  TextInput,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, FONTS, SPACING, SHADOWS } from '../utils/theme';
import { API_BASE_URL } from '../utils/config';

const PREDEFINED_ILLNESSES = [
  { id: '1', query: "What do I eat during fever?", label: "Fever / Temperature", emoji: "🤒", color: "#FEE2E2", iconColor: "#EF4444" },
  { id: '2', query: "What do I eat if I am feeling nauseous?", label: "Nausea / Vomiting", emoji: "🤢", color: "#ECFDF5", iconColor: "#10B981" },
  { id: '3', query: "What should I consume for a stomach ache / indigestion?", label: "Stomach Ache", emoji: "🤕", color: "#FFFBEB", iconColor: "#F59E0B" },
  { id: '4', query: "What is safe to eat if I have a sore throat and cough?", label: "Sore Throat & Cough", emoji: "😷", color: "#EFF6FF", iconColor: "#3B82F6" },
  { id: '5', query: "What food helps when experiencing mild dehydration or weakness?", label: "Weakness / Dehydration", emoji: "⚡", color: "#F5F3FF", iconColor: "#8B5CF6" },
  { id: '6', query: "What should I eat if I have high acidity or heartburn?", label: "Acidity / Heartburn", emoji: "🔥", color: "#FFF7ED", iconColor: "#F97316" },
  { id: '7', query: "What are safe food options during a mild cold and congestion?", label: "Cold & Congestion", emoji: "🤧", color: "#F0FDFA", iconColor: "#14B8A6" },
  { id: '8', query: "What do I eat if I am experiencing a mild headache/migraine?", label: "Headache / Migraine", emoji: "💆", color: "#FDF2F8", iconColor: "#EC4899" },
];

export default function IllnessGuidanceScreen() {
  const [selectedIllnesses, setSelectedIllnesses] = useState([]);
  const [customSymptoms, setCustomSymptoms] = useState([]);
  const [customInput, setCustomInput] = useState('');
  const [guidance, setGuidance] = useState(null);
  const [loading, setLoading] = useState(false);

  // Toggle selection of predefined symptom
  const handleToggleSymptom = (item) => {
    if (selectedIllnesses.some((i) => i.id === item.id)) {
      setSelectedIllnesses(selectedIllnesses.filter((i) => i.id !== item.id));
    } else {
      setSelectedIllnesses([...selectedIllnesses, item]);
    }
  };

  // Add custom symptom tag
  const handleAddCustomSymptom = () => {
    const trimmed = customInput.trim();
    if (!trimmed) return;
    
    if (customSymptoms.some((s) => s.toLowerCase() === trimmed.toLowerCase())) {
      Alert.alert("Already Added", "This symptom is already in your list.");
      return;
    }
    
    setCustomSymptoms([...customSymptoms, trimmed]);
    setCustomInput('');
  };

  // Remove custom symptom tag
  const handleRemoveCustomSymptom = (tag) => {
    setCustomSymptoms(customSymptoms.filter((s) => s !== tag));
  };

  // Clear all active selection state
  const handleClearSelections = () => {
    setSelectedIllnesses([]);
    setCustomSymptoms([]);
    setCustomInput('');
    setGuidance(null);
  };

  const handleGetGuidance = async () => {
    const totalSelected = selectedIllnesses.length + customSymptoms.length;
    if (totalSelected === 0) {
      Alert.alert("Symptom Required", "Please select at least one symptom or enter a custom one.");
      return;
    }

    // Build query: if it is exactly one predefined query and no custom ones, send exact query to hit specific mock directly
    let query = '';
    if (selectedIllnesses.length === 1 && customSymptoms.length === 0) {
      query = selectedIllnesses[0].query;
    } else {
      const activeLabels = [
        ...selectedIllnesses.map((i) => i.label),
        ...customSymptoms,
      ];
      query = `What should I eat when experiencing: ${activeLabels.join(', ')}?`;
    }

    setLoading(true);
    setGuidance(null);

    try {
      const response = await fetch(`${API_BASE_URL}/illness-guidance`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ query }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || 'Failed to retrieve combined guidance');
      }

      setGuidance(data);
    } catch (err) {
      console.error('[ILLNESS ADVISOR ERROR]', err);
      Alert.alert(
        "Network Error",
        "Could not load diet guidance. Please check if your backend server is running and try again."
      );
    } finally {
      setLoading(false);
    }
  };

  // Helper function to parse markdown table from deepseek format
  const parseTableData = (markdown) => {
    if (!markdown) return [];
    const lines = markdown.split('\n');
    const parsedRows = [];

    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed.startsWith('|')) continue;
      // Skip markdown divider row |---|---|
      if (trimmed.includes('---') || trimmed.includes('-|-')) continue;

      const cells = trimmed
        .split('|')
        .map((cell) => cell.trim())
        .filter((_, idx, arr) => idx > 0 && idx < arr.length - 1);

      if (cells.length >= 2) {
        const isHeader = cells[0].toLowerCase().includes('safe') && cells[1].toLowerCase().includes('unsafe');
        if (isHeader) continue;
        parsedRows.push({
          safe: cells[0],
          unsafe: cells[1],
        });
      }
    }
    return parsedRows;
  };

  const tableRows = guidance ? parseTableData(guidance.safeUnsafeTable) : [];

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* Introduction */}
      <View style={styles.introBox}>
        <Text style={styles.introTitle}>🤒 Illness Diet Advisor</Text>
        <Text style={styles.introSubtitle}>
          Select **multiple symptoms** or add your own custom ones. Tap "Get Guidance" to receive custom advice and lists of safe vs. unsafe packaged foods.
        </Text>
      </View>

      {/* Grid Menu of Predefined Queries (Multiple Selection) */}
      <Text style={styles.sectionLabel}>Select Symptoms:</Text>
      <View style={styles.gridContainer}>
        {PREDEFINED_ILLNESSES.map((item) => {
          const isSelected = selectedIllnesses.some((i) => i.id === item.id);
          return (
            <TouchableOpacity
              key={item.id}
              style={[
                styles.gridCard,
                { backgroundColor: COLORS.card },
                isSelected && { borderColor: COLORS.primary, borderWidth: 2, backgroundColor: '#F0FDF4' },
              ]}
              onPress={() => handleToggleSymptom(item)}
              activeOpacity={0.7}
            >
              <View style={[styles.emojiBg, { backgroundColor: item.color }]}>
                <Text style={styles.cardEmoji}>{item.emoji}</Text>
              </View>
              <Text style={styles.cardLabel} numberOfLines={2}>
                {item.label}
              </Text>
              {isSelected && (
                <View style={styles.badgeCheck}>
                  <Ionicons name="checkmark-circle" size={16} color={COLORS.primary} />
                </View>
              )}
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Others / Custom Symptoms Section */}
      <View style={styles.customSection}>
        <Text style={styles.sectionLabel}>Others / Custom Symptoms:</Text>
        <View style={styles.inputContainer}>
          <TextInput
            style={styles.textInput}
            placeholder="Type other symptoms (e.g., body ache, dizziness)"
            value={customInput}
            onChangeText={setCustomInput}
            placeholderTextColor={COLORS.textSecondary}
          />
          <TouchableOpacity style={styles.addButton} onPress={handleAddCustomSymptom} activeOpacity={0.8}>
            <Ionicons name="add" size={24} color={COLORS.white} />
          </TouchableOpacity>
        </View>

        {/* Display custom symptom tags */}
        {customSymptoms.length > 0 && (
          <View style={styles.tagsContainer}>
            {customSymptoms.map((tag, idx) => (
              <View key={idx} style={styles.tagBadge}>
                <Text style={styles.tagText}>{tag}</Text>
                <TouchableOpacity onPress={() => handleRemoveCustomSymptom(tag)}>
                  <Ionicons name="close-circle" size={16} color={COLORS.primary} style={styles.tagCloseIcon} />
                </TouchableOpacity>
              </View>
            ))}
          </View>
        )}
      </View>

      {/* Action Buttons */}
      <View style={styles.actionsBox}>
        <TouchableOpacity style={styles.submitButton} onPress={handleGetGuidance} activeOpacity={0.8}>
          <Text style={styles.submitButtonText}>Get Advisor Guidance</Text>
        </TouchableOpacity>

        {(selectedIllnesses.length > 0 || customSymptoms.length > 0) && (
          <TouchableOpacity style={styles.clearAllButton} onPress={handleClearSelections} activeOpacity={0.8}>
            <Text style={styles.clearAllButtonText}>Reset All Selections</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Loader */}
      {loading && (
        <View style={styles.loaderContainer}>
          <ActivityIndicator size="large" color={COLORS.primary} />
          <Text style={styles.loaderText}>Consulting Clinical Diet Advisor...</Text>
        </View>
      )}

      {/* Results Display */}
      {guidance && !loading && (
        <View style={styles.resultBox}>
          {/* Headline info */}
          <View style={styles.resultHeader}>
            <Text style={styles.resultTitle}>
              🥗 Dynamic Guidance Results
            </Text>
          </View>

          {/* Symptoms and Doctor Recommendation Warning Card */}
          <View style={styles.warningCard}>
            <View style={styles.warningHeader}>
              <Ionicons name="medical" size={20} color={COLORS.danger} />
              <Text style={styles.warningTitle}>CLINICAL GUIDANCE & WARNING</Text>
            </View>
            <Text style={styles.warningText}>{guidance.symptoms}</Text>
          </View>

          {/* Safe vs Unsafe Native Table */}
          <Text style={styles.tableTitle}>🥦 Comparative Food Guide</Text>
          <View style={styles.tableContainer}>
            {/* Table Header */}
            <View style={styles.tableHeaderRow}>
              <View style={[styles.tableHeaderCell, styles.safeHeaderCell]}>
                <Text style={styles.tableHeaderCellText}>✅ Safe to Eat</Text>
              </View>
              <View style={[styles.tableHeaderCell, styles.unsafeHeaderCell]}>
                <Text style={styles.tableHeaderCellText}>❌ Avoid / Unsafe</Text>
              </View>
            </View>

            {/* Table Rows */}
            {tableRows.map((row, index) => (
              <View
                key={index}
                style={[
                  styles.tableRow,
                  index % 2 === 1 && { backgroundColor: '#F8FAFC' },
                ]}
              >
                <View style={styles.tableCell}>
                  <Text style={styles.safeCellText}>{row.safe}</Text>
                </View>
                <View style={styles.tableCellDivider} />
                <View style={styles.tableCell}>
                  <Text style={styles.unsafeCellText}>{row.unsafe}</Text>
                </View>
              </View>
            ))}
          </View>
        </View>
      )}
    </ScrollView>
  );
}

const screenWidth = Dimensions.get('window').width;
const cardWidth = (screenWidth - SPACING.md * 2 - SPACING.sm) / 2;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  content: {
    padding: SPACING.md,
    paddingBottom: SPACING.xl,
  },
  introBox: {
    backgroundColor: COLORS.card,
    borderRadius: 20,
    padding: SPACING.md,
    marginBottom: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOWS.subtle,
  },
  introTitle: {
    fontSize: 18,
    fontWeight: FONTS.bold,
    color: COLORS.text,
    marginBottom: SPACING.xs,
  },
  introSubtitle: {
    fontSize: 13,
    color: COLORS.textSecondary,
    lineHeight: 18,
  },
  sectionLabel: {
    fontSize: 14,
    fontWeight: FONTS.bold,
    color: COLORS.text,
    marginBottom: SPACING.sm,
    marginTop: SPACING.xs,
  },
  gridContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: SPACING.sm,
  },
  gridCard: {
    width: cardWidth,
    height: 100,
    borderRadius: 16,
    padding: SPACING.sm,
    marginBottom: SPACING.sm,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
    position: 'relative',
    ...SHADOWS.subtle,
  },
  badgeCheck: {
    position: 'absolute',
    top: 8,
    right: 8,
  },
  emojiBg: {
    width: 40,
    height: 40,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 6,
  },
  cardEmoji: {
    fontSize: 20,
  },
  cardLabel: {
    fontSize: 12,
    fontWeight: FONTS.semibold,
    color: COLORS.text,
    textAlign: 'center',
    paddingHorizontal: 4,
  },
  customSection: {
    marginBottom: SPACING.md,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  textInput: {
    flex: 1,
    height: 48,
    backgroundColor: COLORS.card,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 16,
    fontSize: 13,
    color: COLORS.text,
    ...SHADOWS.subtle,
  },
  addButton: {
    width: 48,
    height: 48,
    backgroundColor: COLORS.primary,
    borderRadius: 12,
    marginLeft: SPACING.sm,
    justifyContent: 'center',
    alignItems: 'center',
    ...SHADOWS.subtle,
  },
  tagsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: SPACING.xs,
  },
  tagBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E8F5E9',
    borderColor: '#C8E6C9',
    borderWidth: 1,
    borderRadius: 20,
    paddingVertical: 6,
    paddingHorizontal: 12,
    marginRight: 6,
    marginBottom: 6,
  },
  tagText: {
    fontSize: 12,
    fontWeight: FONTS.semibold,
    color: COLORS.primary,
  },
  tagCloseIcon: {
    marginLeft: 6,
  },
  actionsBox: {
    marginVertical: SPACING.md,
  },
  submitButton: {
    backgroundColor: COLORS.primary,
    borderRadius: 14,
    height: 52,
    justifyContent: 'center',
    alignItems: 'center',
    ...SHADOWS.medium,
  },
  submitButtonText: {
    fontSize: 15,
    fontWeight: FONTS.bold,
    color: COLORS.white,
  },
  clearAllButton: {
    alignItems: 'center',
    paddingVertical: SPACING.sm,
    marginTop: 8,
  },
  clearAllButtonText: {
    fontSize: 12,
    color: COLORS.textSecondary,
    fontWeight: FONTS.bold,
  },
  loaderContainer: {
    marginVertical: SPACING.xl,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loaderText: {
    marginTop: SPACING.sm,
    fontSize: 14,
    color: COLORS.textSecondary,
    fontWeight: FONTS.medium,
  },
  resultBox: {
    backgroundColor: COLORS.card,
    borderRadius: 20,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginTop: SPACING.md,
    ...SHADOWS.medium,
  },
  resultHeader: {
    marginBottom: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    paddingBottom: SPACING.sm,
  },
  resultTitle: {
    fontSize: 15,
    fontWeight: FONTS.bold,
    color: COLORS.primary,
  },
  warningCard: {
    backgroundColor: '#FEF2F2',
    borderLeftWidth: 4,
    borderLeftColor: COLORS.danger,
    borderRadius: 12,
    padding: SPACING.md,
    marginBottom: SPACING.lg,
  },
  warningHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.xs,
  },
  warningTitle: {
    fontSize: 11,
    fontWeight: FONTS.bold,
    color: COLORS.danger,
    marginLeft: 6,
    letterSpacing: 0.5,
  },
  warningText: {
    fontSize: 13,
    color: '#7F1D1D',
    lineHeight: 19,
    fontWeight: FONTS.medium,
  },
  tableTitle: {
    fontSize: 14,
    fontWeight: FONTS.bold,
    color: COLORS.text,
    marginBottom: SPACING.sm,
  },
  tableContainer: {
    borderRadius: 16,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: SPACING.md,
  },
  tableHeaderRow: {
    flexDirection: 'row',
  },
  tableHeaderCell: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  safeHeaderCell: {
    backgroundColor: '#ECFDF5',
  },
  unsafeHeaderCell: {
    backgroundColor: '#FEF2F2',
  },
  tableHeaderCellText: {
    fontSize: 13,
    fontWeight: FONTS.bold,
    color: COLORS.text,
  },
  tableRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    backgroundColor: COLORS.white,
  },
  tableCellDivider: {
    width: 1,
    height: '100%',
    backgroundColor: COLORS.border,
  },
  tableCell: {
    flex: 1,
    padding: 12,
  },
  safeCellText: {
    fontSize: 12,
    color: '#065F46',
    fontWeight: FONTS.medium,
    lineHeight: 16,
  },
  unsafeCellText: {
    fontSize: 12,
    color: '#991B1B',
    fontWeight: FONTS.medium,
    lineHeight: 16,
  },
});
