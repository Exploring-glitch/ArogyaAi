import React, { useState, useRef, useEffect } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TextInput,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, FONTS, SPACING, SHADOWS } from '../utils/theme';
import { API_BASE_URL } from '../utils/config';

const CUSTOM_CHIPS = [
  { text: 'Make it purely vegetarian 🥦' },
  { text: 'No gluten ingredients 🌾' },
  { text: 'Reduce carbohydrates 🥗' },
  { text: 'Add high-protein snacks 🥜' },
];

const ROTATING_TIPS = [
  "Tip: Hydration is key! Drink at least 8-10 glasses of water daily.",
  "Tip: Liver-friendly diets should completely avoid fried, oily, and heavy processed foods.",
  "Tip: Papayas and bananas are soft, easily digestible, and great for recovery.",
  "Tip: Eat small, frequent meals rather than large, heavy portions to ease digestion.",
  "Tip: Green tea and herbal infusions provide antioxidants that support detoxification."
];

export default function FoodRoutineAgentScreen({ navigation }) {
  const [messages, setMessages] = useState([
    {
      id: 'welcome',
      role: 'assistant',
      text: 'Hello! I am your ArogyaAi Diet Agent. 🤖\n\nPlease select an option below to get started:',
    },
  ]);
  const [inputText, setInputText] = useState('');
  const [loading, setLoading] = useState(false);
  const [currentPlan, setCurrentPlan] = useState(null);
  const [apiKey, setApiKey] = useState('');

  // Fetch the Gemini API Key from the backend (.env) dynamically
  useEffect(() => {
    const fetchApiKey = async () => {
      try {
        const response = await fetch(`${API_BASE_URL}/gemini-key`);
        const data = await response.json();
        if (data.apiKey) {
          const key = data.apiKey.split(' ')[0].trim();
          setApiKey(key);
        }
      } catch (error) {
        console.error('Error fetching Gemini API key from backend:', error.message);
      }
    };
    fetchApiKey();
  }, []);

  // States: 'menu' (showing option buttons), 'input_disease' (asking for disease), 'active_routine' (displaying table + customizations)
  const [appMode, setAppMode] = useState('menu');

  const [activeWeek, setActiveWeek] = useState(1);

  // Dynamically set header button for End Chat
  useEffect(() => {
    if (appMode !== 'menu') {
      navigation.setOptions({
        headerRight: () => (
          <TouchableOpacity style={styles.headerEndChatButton} onPress={handleEndChat} activeOpacity={0.7}>
            <Ionicons name="close-circle" size={14} color={COLORS.danger} />
            <Text style={styles.headerEndChatButtonText}>End Chat</Text>
          </TouchableOpacity>
        ),
      });
    } else {
      navigation.setOptions({
        headerRight: null,
      });
    }
  }, [appMode, navigation]);
  const [activeDay, setActiveDay] = useState('Monday');
  const [tipIndex, setTipIndex] = useState(0);

  const scrollViewRef = useRef();

  // Rotate tips during loading state
  useEffect(() => {
    let interval;
    if (loading) {
      interval = setInterval(() => {
        setTipIndex((prev) => (prev + 1) % ROTATING_TIPS.length);
      }, 3500);
    }
    return () => clearInterval(interval);
  }, [loading]);

  const sendQueryToGemini = async (queryText, isCustomization = false, existingPlan = null) => {
    let activeKey = apiKey;
    if (!activeKey) {
      try {
        const keyRes = await fetch(`${API_BASE_URL}/gemini-key`);
        const keyData = await keyRes.json();
        if (keyData.apiKey) {
          activeKey = keyData.apiKey.split(' ')[0].trim();
          setApiKey(activeKey);
        }
      } catch (e) {
        console.error('API key retrieval failed on send:', e.message);
      }
    }

    if (!activeKey) {
      setMessages((prev) => [
        ...prev,
        {
          id: String(Date.now()),
          role: 'assistant',
          text: '⚠️ Gemini API Key could not be loaded from backend server. Please verify the backend server is running and configured correctly.',
        },
      ]);
      return;
    }

    setLoading(true);
    setTipIndex(0);

    let prompt = '';
    if (isCustomization && existingPlan) {
      prompt = `You are ArogyaAi, a professional dietitian.
Here is the user's current diet routine:
${JSON.stringify(existingPlan, null, 2)}

The user wants to customize this diet routine with the following changes: "${queryText}"

Modify the diet plan based on their request. Return the entire modified diet plan strictly following the JSON schema.`;
    } else {
      prompt = `You are ArogyaAi, a professional medical dietitian.
The user has entered: "${queryText}".

Step 1: Validate if the user input is a valid disease, illness, health condition, medical condition, or healthy lifestyle goal (e.g., jaundice, diabetes, muscle gain, weight loss, high blood pressure, thyroid, ulcer).
If the input is NOT a valid disease, illness, health condition, or health goal (for example: "hello", "thanks", "car", "apple", "random", "test", "nice"), return a JSON object with:
{
  "isDisease": false,
  "errorMessage": "That does not appear to be a disease or medical condition. Please enter a valid disease (e.g., jaundice, diabetes, hypertension) to make your routine."
}

Step 2: If it is a valid disease/condition/goal, return:
{
  "isDisease": true,
  "routineName": "...",
  "notes": "...",
  "weeks": [ ... ]
}`;
    }

    try {
      const geminiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${activeKey}`;
      const response = await fetch(geminiUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          contents: [
            {
              parts: [{ text: prompt }],
            },
          ],
          generationConfig: {
            responseMimeType: 'application/json',
            responseSchema: {
              type: 'OBJECT',
              properties: {
                isDisease: { type: 'BOOLEAN' },
                errorMessage: { type: 'STRING' },
                routineName: { type: 'STRING' },
                notes: { type: 'STRING' },
                weeks: {
                  type: 'ARRAY',
                  items: {
                    type: 'OBJECT',
                    properties: {
                      weekNumber: { type: 'INTEGER' },
                      days: {
                        type: 'ARRAY',
                        items: {
                          type: 'OBJECT',
                          properties: {
                            dayName: { type: 'STRING' },
                            meals: {
                              type: 'OBJECT',
                              properties: {
                                breakfast: { type: 'STRING' },
                                midMorning: { type: 'STRING' },
                                lunch: { type: 'STRING' },
                                afternoon: { type: 'STRING' },
                                dinner: { type: 'STRING' },
                                bedtime: { type: 'STRING' },
                              },
                              required: ['breakfast', 'lunch', 'dinner'],
                            },
                          },
                          required: ['dayName', 'meals'],
                        },
                      },
                    },
                    required: ['weekNumber', 'days'],
                  },
                },
              },
              required: ['isDisease'],
            },
          },
        }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error status ${response.status}`);
      }

      const resData = await response.json();
      const rawText = resData.candidates?.[0]?.content?.parts?.[0]?.text;

      if (!rawText) {
        throw new Error('Received an empty response from the AI.');
      }

      const parsedPlan = JSON.parse(rawText);

      if (!isCustomization && parsedPlan.isDisease === false) {
        // Validation failed: user did not enter a disease
        setMessages((prev) => [
          ...prev,
          {
            id: String(Date.now()),
            role: 'assistant',
            text: parsedPlan.errorMessage || '⚠️ That does not appear to be a disease or health condition. Please enter a valid disease.',
          },
        ]);
      } else {
        // Validation succeeded or it is a customization request
        setCurrentPlan(parsedPlan);
        setAppMode('active_routine');
        setActiveWeek(parsedPlan.weeks?.[0]?.weekNumber || 1);
        setActiveDay(parsedPlan.weeks?.[0]?.days?.[0]?.dayName || 'Monday');

        setMessages((prev) => [
          ...prev,
          {
            id: String(Date.now()),
            role: 'assistant',
            text: `Here is your personalized diet plan: **${parsedPlan.routineName}**.\n\nYou can review it below in the table. Feel free to use the customization bar if you want to make edits!`,
            hasPlan: true,
          },
        ]);
      }
    } catch (err) {
      console.error('[Gemini API Error]', err.message);
      setMessages((prev) => [
        ...prev,
        {
          id: String(Date.now()),
          role: 'assistant',
          text: `⚠️ Sorry, I ran into an error processing your request: ${err.message}. Please try again.`,
        },
      ]);
    } finally {
      setLoading(false);
      setTimeout(() => scrollViewRef.current?.scrollToEnd({ animated: true }), 100);
    }
  };

  const handleSend = () => {
    if (!inputText.trim()) return;
    const query = inputText.trim();
    setInputText('');

    setMessages((prev) => [
      ...prev,
      { id: String(Date.now()), role: 'user', text: query },
    ]);

    setTimeout(() => scrollViewRef.current?.scrollToEnd({ animated: true }), 100);

    if (appMode === 'active_routine' && currentPlan) {
      // Customization request
      sendQueryToGemini(query, true, currentPlan);
    } else {
      // Disease setup request
      sendQueryToGemini(query);
    }
  };

  const handleStartDiseaseRoutine = () => {
    setMessages((prev) => [
      ...prev,
      { id: String(Date.now()), role: 'user', text: 'Enter your disease to make your routine' },
      {
        id: String(Date.now() + 1),
        role: 'assistant',
        text: 'Please type your disease or health condition (e.g. jaundice, diabetes, hypertension) in the input bar below:',
      },
    ]);
    setAppMode('input_disease');
    setTimeout(() => scrollViewRef.current?.scrollToEnd({ animated: true }), 100);
  };

  const handleEndChat = () => {
    setMessages((prev) => [
      ...prev,
      { id: String(Date.now()), role: 'user', text: 'End chat' },
      {
        id: String(Date.now() + 1),
        role: 'assistant',
        text: 'Thank you for connecting! Stay healthy. 🙏\n\nPlease select an option below to get started again:',
      },
    ]);
    setAppMode('menu');
    setCurrentPlan(null);
    setInputText('');
    setTimeout(() => scrollViewRef.current?.scrollToEnd({ animated: true }), 100);
  };

  const handleClearChat = () => {
    setMessages([
      {
        id: 'welcome',
        role: 'assistant',
        text: 'Hello! I am your ArogyaAi Diet Agent. 🤖\n\nPlease select an option below to get started:',
      },
    ]);
    setAppMode('menu');
    setCurrentPlan(null);
    setInputText('');
  };

  const handleChipPress = (chipText) => {
    if (!currentPlan) return;
    setMessages((prev) => [
      ...prev,
      { id: String(Date.now()), role: 'user', text: `Apply customization: ${chipText}` },
    ]);
    setTimeout(() => scrollViewRef.current?.scrollToEnd({ animated: true }), 100);
    sendQueryToGemini(chipText, true, currentPlan);
  };

  const activeWeekData = currentPlan?.weeks?.find((w) => w.weekNumber === activeWeek);
  const activeDayData = activeWeekData?.days?.find((d) => d.dayName === activeDay);

  const daysOfWeek = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'padding'}
        style={styles.keyboardView}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 125 : 80}
      >
        <ScrollView
          ref={scrollViewRef}
          style={styles.chatContainer}
          contentContainerStyle={styles.chatContent}
        >
          {messages.map((msg) => (
            <View
              key={msg.id}
              style={[
                styles.messageRow,
                msg.role === 'user' ? styles.userRow : styles.assistantRow,
              ]}
            >
              {msg.role === 'assistant' && (
                <View style={styles.avatarBox}>
                  <Text style={styles.avatarText}>🤖</Text>
                </View>
              )}
              <View
                style={[
                  styles.messageBubble,
                  msg.role === 'user' ? styles.userBubble : styles.assistantBubble,
                  SHADOWS.subtle,
                ]}
              >
                <Text
                  style={[
                    styles.messageText,
                    msg.role === 'user' ? styles.userText : styles.assistantText,
                  ]}
                >
                  {msg.text}
                </Text>
              </View>
            </View>
          ))}

          {/* Menu Options (displayed when in menu mode) */}
          {appMode === 'menu' && !loading && (
            <View style={styles.menuContainer}>
              <TouchableOpacity
                style={styles.menuButton}
                onPress={handleStartDiseaseRoutine}
                activeOpacity={0.8}
              >
                <Text style={styles.menuButtonEmoji}>🩺</Text>
                <View style={styles.menuButtonTextContainer}>
                  <Text style={styles.menuButtonTitle}>Enter your disease to make your routine</Text>
                  <Text style={styles.menuButtonSubtitle}>Receive a personalized nutrition plan</Text>
                </View>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.menuButton, styles.menuButtonSecondary]}
                onPress={handleEndChat}
                activeOpacity={0.8}
              >
                <Text style={styles.menuButtonEmoji}>❌</Text>
                <View style={styles.menuButtonTextContainer}>
                  <Text style={[styles.menuButtonTitle, { color: COLORS.textSecondary }]}>End Chat</Text>
                  <Text style={styles.menuButtonSubtitle}>Close current session</Text>
                </View>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.menuButton, styles.menuButtonTertiary]}
                onPress={handleClearChat}
                activeOpacity={0.8}
              >
                <Text style={styles.menuButtonEmoji}>🗑️</Text>
                <View style={styles.menuButtonTextContainer}>
                  <Text style={[styles.menuButtonTitle, { color: COLORS.textSecondary }]}>Clear Chat History</Text>
                  <Text style={styles.menuButtonSubtitle}>Reset whole message board</Text>
                </View>
              </TouchableOpacity>
            </View>
          )}

          {/* Tabular Diet Planner View */}
          {currentPlan && appMode === 'active_routine' && (
            <View style={[styles.planCard, SHADOWS.medium]}>
              <View style={styles.planHeader}>
                <Text style={styles.planTitle}>📋 {currentPlan.routineName}</Text>
              </View>

              {/* Doctor / Dietitian Notes */}
              {currentPlan.notes ? (
                <View style={styles.notesBox}>
                  <Ionicons name="information-circle-outline" size={18} color={COLORS.secondary} />
                  <Text style={styles.notesText}>{currentPlan.notes}</Text>
                </View>
              ) : null}

              {/* Week Tab Selectors */}
              {currentPlan.weeks?.length > 1 && (
                <View style={styles.weekTabRow}>
                  {currentPlan.weeks.map((w) => (
                    <TouchableOpacity
                      key={w.weekNumber}
                      style={[
                        styles.weekTabButton,
                        activeWeek === w.weekNumber && styles.weekTabButtonActive,
                      ]}
                      onPress={() => setActiveWeek(w.weekNumber)}
                    >
                      <Text
                        style={[
                          styles.weekTabText,
                          activeWeek === w.weekNumber && styles.weekTabTextActive,
                        ]}
                      >
                        Week {w.weekNumber}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              )}

              {/* Day horizontal scroll chips */}
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                style={styles.dayScroll}
                contentContainerStyle={styles.dayScrollContent}
              >
                {daysOfWeek.map((day) => {
                  const hasData = activeWeekData?.days?.some((d) => d.dayName === day);
                  if (!hasData) return null;

                  return (
                    <TouchableOpacity
                      key={day}
                      style={[
                        styles.dayChip,
                        activeDay === day && styles.dayChipActive,
                      ]}
                      onPress={() => setActiveDay(day)}
                    >
                      <Text
                        style={[
                          styles.dayChipText,
                          activeDay === day && styles.dayChipTextActive,
                        ]}
                      >
                        {day.substring(0, 3)}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>

              {/* Tabular food list */}
              {activeDayData ? (
                <View style={styles.tableContainer}>
                  {/* Table Header */}
                  <View style={styles.tableHeaderRow}>
                    <Text style={[styles.tableCol, styles.tableHeaderLabel, { flex: 2 }]}>Meal Time</Text>
                    <Text style={[styles.tableCol, styles.tableHeaderLabel, { flex: 5 }]}>Food Suggestion</Text>
                  </View>

                  {/* Table Body rows */}
                  {[
                    { key: 'breakfast', label: 'Breakfast 🍳', value: activeDayData.meals.breakfast },
                    { key: 'midMorning', label: 'Mid-Morning 🍊', value: activeDayData.meals.midMorning },
                    { key: 'lunch', label: 'Lunch 🍲', value: activeDayData.meals.lunch },
                    { key: 'afternoon', label: 'Afternoon 🍏', value: activeDayData.meals.afternoon },
                    { key: 'dinner', label: 'Dinner 🥣', value: activeDayData.meals.dinner },
                    { key: 'bedtime', label: 'Bedtime 🍵', value: activeDayData.meals.bedtime },
                  ].map((row, idx) => {
                    if (!row.value) return null;
                    const isEven = idx % 2 === 0;

                    return (
                      <View
                        key={row.key}
                        style={[
                          styles.tableRow,
                          isEven ? styles.tableRowEven : styles.tableRowOdd,
                        ]}
                      >
                        <Text style={[styles.tableCol, styles.mealLabelText, { flex: 2 }]}>
                          {row.label}
                        </Text>
                        <Text style={[styles.tableCol, styles.mealValueText, { flex: 5 }]}>
                          {row.value}
                        </Text>
                      </View>
                    );
                  })}
                </View>
              ) : (
                <Text style={styles.noDataText}>No meals scheduled for this day.</Text>
              )}
            </View>
          )}

          {/* Loading Indicator with helpful tips */}
          {loading && (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color={COLORS.primary} />
              <Text style={styles.loadingText}>Structuring personalized routine...</Text>
              <View style={styles.tipBox}>
                <Text style={styles.tipTitle}>💡 Diet Guide</Text>
                <Text style={styles.tipText}>{ROTATING_TIPS[tipIndex]}</Text>
              </View>
            </View>
          )}
        </ScrollView>

        {/* Customization Quick Chips (only when diet plan is generated and in active mode) */}
        {currentPlan && appMode === 'active_routine' && !loading && (
          <View style={styles.chipsRowContainer}>
            <Text style={styles.chipsTitle}>Quick Tweaks:</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipsScroll}>
              {CUSTOM_CHIPS.map((chip, idx) => (
                <TouchableOpacity
                  key={idx}
                  style={styles.customChip}
                  onPress={() => handleChipPress(chip.text)}
                  activeOpacity={0.7}
                >
                  <Text style={styles.customChipText}>{chip.text}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        )}

        {/* End Chat button has been relocated to the top headerRight */}

        {/* Chat input box - visible only when asking for disease or when routine is active */}
        {appMode !== 'menu' && (
          <View style={[styles.inputContainer, SHADOWS.large]}>
            <TextInput
              style={styles.textInput}
              value={inputText}
              onChangeText={setInputText}
              placeholder={
                appMode === 'active_routine'
                  ? "Request customization (e.g. make it veg)..."
                  : "Enter your disease (e.g. jaundice)..."
              }
              placeholderTextColor={COLORS.textSecondary}
              onSubmitEditing={handleSend}
              editable={!loading}
            />
            <TouchableOpacity
              style={[
                styles.sendButton,
                (!inputText.trim() || loading) && styles.sendButtonDisabled,
              ]}
              onPress={handleSend}
              disabled={!inputText.trim() || loading}
              activeOpacity={0.7}
            >
              <Ionicons name="send" size={18} color={COLORS.white} />
            </TouchableOpacity>
          </View>
        )}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  keyboardView: {
    flex: 1,
  },
  chatContainer: {
    flex: 1,
  },
  chatContent: {
    padding: SPACING.md,
    paddingBottom: SPACING.xl,
  },
  messageRow: {
    flexDirection: 'row',
    marginVertical: SPACING.xs,
    alignItems: 'flex-start',
    maxWidth: '85%',
  },
  userRow: {
    alignSelf: 'flex-end',
  },
  assistantRow: {
    alignSelf: 'flex-start',
  },
  avatarBox: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#ECFDF5',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: SPACING.sm,
  },
  avatarText: {
    fontSize: 16,
  },
  messageBubble: {
    borderRadius: 16,
    paddingVertical: 12,
    paddingHorizontal: 16,
  },
  userBubble: {
    backgroundColor: COLORS.primary,
    borderTopRightRadius: 2,
  },
  assistantBubble: {
    backgroundColor: COLORS.card,
    borderTopLeftRadius: 2,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  messageText: {
    fontSize: 14,
    lineHeight: 20,
  },
  userText: {
    color: COLORS.white,
    fontWeight: FONTS.medium,
  },
  assistantText: {
    color: COLORS.text,
    fontWeight: FONTS.regular,
  },
  menuContainer: {
    marginTop: SPACING.lg,
    paddingHorizontal: SPACING.xs,
  },
  menuButton: {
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
  menuButtonSecondary: {
    borderColor: COLORS.border,
    backgroundColor: '#F8FAFC',
  },
  menuButtonTertiary: {
    borderColor: COLORS.border,
    backgroundColor: '#F1F5F9',
  },
  menuButtonEmoji: {
    fontSize: 26,
    marginRight: SPACING.md,
  },
  menuButtonTextContainer: {
    flex: 1,
  },
  menuButtonTitle: {
    fontSize: 14,
    fontWeight: FONTS.bold,
    color: COLORS.primary,
    marginBottom: 2,
  },
  menuButtonSubtitle: {
    fontSize: 11,
    color: COLORS.textSecondary,
  },
  planCard: {
    backgroundColor: COLORS.card,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: SPACING.md,
    marginTop: SPACING.md,
    marginBottom: SPACING.lg,
  },
  planHeader: {
    marginBottom: SPACING.sm,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    paddingBottom: SPACING.sm,
  },
  planTitle: {
    fontSize: 16,
    fontWeight: FONTS.bold,
    color: COLORS.text,
  },
  notesBox: {
    backgroundColor: '#F0FDFA',
    borderRadius: 10,
    padding: SPACING.sm,
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: SPACING.md,
    borderWidth: 1,
    borderColor: '#CCFBF1',
  },
  notesText: {
    fontSize: 12,
    color: COLORS.textSecondary,
    flex: 1,
    marginLeft: 6,
    lineHeight: 16,
  },
  weekTabRow: {
    flexDirection: 'row',
    marginBottom: SPACING.sm,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  weekTabButton: {
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.md,
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
    marginRight: SPACING.sm,
  },
  weekTabButtonActive: {
    borderBottomColor: COLORS.primary,
  },
  weekTabText: {
    fontSize: 13,
    fontWeight: FONTS.semibold,
    color: COLORS.textSecondary,
  },
  weekTabTextActive: {
    color: COLORS.primary,
    fontWeight: FONTS.bold,
  },
  dayScroll: {
    marginBottom: SPACING.md,
  },
  dayScrollContent: {
    paddingVertical: 2,
  },
  dayChip: {
    paddingVertical: 6,
    paddingHorizontal: 14,
    borderRadius: 20,
    backgroundColor: '#F1F5F9',
    marginRight: 6,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  dayChipActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  dayChipText: {
    fontSize: 12,
    fontWeight: FONTS.semibold,
    color: COLORS.textSecondary,
  },
  dayChipTextActive: {
    color: COLORS.white,
    fontWeight: FONTS.bold,
  },
  tableContainer: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    overflow: 'hidden',
  },
  tableHeaderRow: {
    flexDirection: 'row',
    backgroundColor: '#ECFDF5',
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.xs,
  },
  tableCol: {
    paddingHorizontal: SPACING.sm,
  },
  tableHeaderLabel: {
    fontWeight: FONTS.bold,
    fontSize: 12,
    color: COLORS.primary,
  },
  tableRow: {
    flexDirection: 'row',
    paddingVertical: 10,
    paddingHorizontal: SPACING.xs,
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  tableRowEven: {
    backgroundColor: COLORS.card,
  },
  tableRowOdd: {
    backgroundColor: '#F8FAFC',
  },
  mealLabelText: {
    fontSize: 11,
    fontWeight: FONTS.bold,
    color: COLORS.text,
  },
  mealValueText: {
    fontSize: 12,
    color: COLORS.textSecondary,
    lineHeight: 16,
  },
  noDataText: {
    textAlign: 'center',
    color: COLORS.textSecondary,
    fontSize: 12,
    marginVertical: SPACING.md,
  },
  loadingContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: SPACING.lg,
  },
  loadingText: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: SPACING.sm,
    fontWeight: FONTS.semibold,
  },
  tipBox: {
    backgroundColor: COLORS.card,
    borderRadius: 12,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginTop: SPACING.lg,
    width: '100%',
  },
  tipTitle: {
    fontSize: 12,
    fontWeight: FONTS.bold,
    color: COLORS.primary,
    marginBottom: 4,
  },
  tipText: {
    fontSize: 11,
    color: COLORS.textSecondary,
    lineHeight: 16,
  },
  chipsRowContainer: {
    backgroundColor: COLORS.card,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    paddingTop: 8,
    paddingBottom: 4,
  },
  chipsTitle: {
    fontSize: 11,
    fontWeight: FONTS.bold,
    color: COLORS.textSecondary,
    paddingHorizontal: SPACING.md,
    marginBottom: 4,
  },
  chipsScroll: {
    paddingHorizontal: SPACING.md,
  },
  customChip: {
    backgroundColor: '#F1F5F9',
    borderRadius: 14,
    paddingVertical: 6,
    paddingHorizontal: 12,
    marginRight: 6,
    marginBottom: 4,
  },
  customChipText: {
    fontSize: 11,
    color: COLORS.text,
    fontWeight: FONTS.medium,
  },
  activeChatHeader: {
    backgroundColor: COLORS.card,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    paddingVertical: SPACING.xs,
    alignItems: 'center',
  },
  endChatButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEE2E2',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 14,
  },
  endChatButtonText: {
    fontSize: 11,
    color: COLORS.danger,
    fontWeight: FONTS.bold,
    marginLeft: 4,
  },
  inputContainer: {
    flexDirection: 'row',
    backgroundColor: COLORS.card,
    padding: SPACING.sm,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    alignItems: 'center',
  },
  textInput: {
    flex: 1,
    height: 44,
    backgroundColor: '#F8FAFC',
    borderRadius: 22,
    paddingHorizontal: SPACING.md,
    marginRight: SPACING.sm,
    fontSize: 14,
    color: COLORS.text,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  sendButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  sendButtonDisabled: {
    backgroundColor: '#94A3B8',
  },
  headerEndChatButton: {
    marginRight: 10,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEE2E2',
    paddingVertical: 5,
    paddingHorizontal: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#FCA5A5',
  },
  headerEndChatButtonText: {
    fontSize: 10,
    color: COLORS.danger,
    fontWeight: FONTS.bold,
    marginLeft: 3,
  },
});
