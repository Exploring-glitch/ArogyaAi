// Service for fetching illness diet guidance using DeepSeek via OpenRouter.
// Integrates a robust fallback mock system for off-line testing.

const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY;

// Predefined fallback dataset to guarantee responsiveness without API keys
const ILLNESS_FALLBACK_DATA = {
  "What do I eat during fever?": {
    symptoms: "Fever is characterized by an elevated body temperature, which often leads to dehydration, sweating, fatigue, and a reduced appetite. Your body's metabolism is increased as it fights off pathogens, necessitating high-quality, easy-to-digest nourishment to support recovery.\n\n🏥 IMPORTANT RECOMMENDATION: Please consult a qualified doctor immediately if your fever exceeds 103°F (39.4°C), lasts longer than 3 days, or is accompanied by difficulty breathing, severe headache, or skin rash.",
    safeUnsafeTable: "| Safe to Eat | Unsafe to Eat |\n|---|---|\n| Clear warm vegetable broths | Deep-fried snacks (Potato chips, Samosas) |\n| Warm rice khichdi or soft porridge | Spicy curries and oily foods |\n| Fresh coconut water (electrolytes) | Caffeinated sodas and sugary energy drinks |\n| Steamed carrots & boiled veggies | Full-fat milk, cream, and heavy cheeses |\n| Herbal tea with raw honey | Ultra-processed pastries and sweets |"
  },
  "What do I eat if I am feeling nauseous?": {
    symptoms: "Nausea is a feeling of unease and stomach discomfort that often precedes vomiting. It can lead to a lack of appetite, dry mouth, and lightheadedness. Keeping meals bland, dry, and small is vital to settle your stomach without triggering a gag reflex.\n\n🏥 IMPORTANT RECOMMENDATION: Please consult a qualified doctor if nausea persists for more than 24-48 hours, prevents you from keeping liquids down, is accompanied by a severe headache, or if you vomit blood.",
    safeUnsafeTable: "| Safe to Eat | Unsafe to Eat |\n|---|---|\n| Dry plain crackers or dry toast | Greasy french fries and onion rings |\n| Boiled plain white rice | High-fat cheese, butter, and heavy creams |\n| Warm ginger tea or ginger chews | Strongly spiced snacks and chili chips |\n| Applesauce or raw bananas | Carbonated sugary soft drinks |\n| Cold water (sipped very slowly) | Strong-smelling hot cooked foods |"
  },
  "What should I consume for a stomach ache / indigestion?": {
    symptoms: "Stomach ache and indigestion (dyspepsia) usually present as bloating, flatulence, acidity, nausea, or a burning sensation in the upper abdomen. Eating light, non-acidic, and easily fermentable foods helps ease the digestive workload.\n\n🏥 IMPORTANT RECOMMENDATION: Please seek professional medical care if the pain is severe, sudden, radiates to your back or shoulder, or if you experience difficulty swallowing, bloody/black stools, or unexplained weight loss.",
    safeUnsafeTable: "| Safe to Eat | Unsafe to Eat |\n|---|---|\n| Plain oatmeal cooked in water | Spicy potato mixtures and pickles |\n| Stewed apples (easy to digest pectin) | Milk chocolate and high-fat candies |\n| Peppermint or chamomile tea | Fizzy carbonated beverages |\n| Steamed white rice with a pinch of salt | Heavily glazed donuts and pastries |\n| Fresh buttermilk (Chaas) with cumin | Citric fruit juices (Orange, Lemon) |"
  },
  "What is safe to eat if I have a sore throat and cough?": {
    symptoms: "A sore throat is characterized by pain, scratchiness, or irritation in the throat that worsens when swallowing, often accompanied by a dry or wet cough. Warm, soothing, soft-textured foods are easiest to swallow and help coat the lining of the throat.\n\n🏥 IMPORTANT RECOMMENDATION: Consult a physician if your sore throat lasts longer than a week, is accompanied by difficulty breathing, difficulty opening your mouth, joint pain, or an earache.",
    safeUnsafeTable: "| Safe to Eat | Unsafe to Eat |\n|---|---|\n| Warm vegetable soup with turmeric | Spicy fried chicken and crispy snacks |\n| Warm honey and ginger water | Dry toasted crackers or crunchy chips |\n| Mashed potatoes or soft sweet potato | Highly acidic sour citrus fruits (Lime) |\n| Warm oatmeal or cream of wheat | Sugary ice cream (can increase phlegm mucus) |\n| Soft scrambled eggs | Very cold carbonated sodas |"
  },
  "What food helps when experiencing mild dehydration or weakness?": {
    symptoms: "Mild dehydration and weakness manifest as dry mouth, fatigue, dizziness, muscle cramps, and dark-colored urine. Replenishing fluids and essential electrolytes (such as sodium and potassium) is the immediate priority to restore energy levels.\n\n🏥 IMPORTANT RECOMMENDATION: Seek immediate emergency medical attention if you experience extreme lethargy, confusion, rapid heart rate, low blood pressure, or an inability to urinate for over 8 hours.",
    safeUnsafeTable: "| Safe to Eat | Unsafe to Eat |\n|---|---|\n| Oral Rehydration Salts (ORS) solution | Salty packaged potato chips (dehydrating) |\n| Natural fresh coconut water | Alcoholic beverages |\n| High-water content fruits (Watermelon) | Strong espresso and black coffee |\n| Bananas (restores potassium) | Sugary energy drinks and sweet sodas |\n| Warm clear broths and soups | Highly processed dried meats |"
  },
  "What should I eat if I have high acidity or heartburn?": {
    symptoms: "High acidity and heartburn (acid reflux) are characterized by a burning sensation in the chest or throat, bloating, and a sour taste in the mouth. Non-acidic, high-fiber, and alkaline foods help neutralize stomach acid and prevent reflux.\n\n🏥 IMPORTANT RECOMMENDATION: Consult a doctor if heartburn occurs more than twice a week, is severe, or is accompanied by difficulty swallowing, chronic cough, or persistent hoarseness.",
    safeUnsafeTable: "| Safe to Eat | Unsafe to Eat |\n|---|---|\n| Cold skimmed milk or almond milk | Spicy masala chips and chili snacks |\n| Warm plain oatmeal | Milk chocolate and peppermint candies |\n| Bananas and sweet melons | Raw tomatoes, citrus juices, and vinegar |\n| Fennel seeds (Saunf) chewed after meals | Highly carbonated colas and soda water |\n| Fresh cucumbers (high water, alkaline) | Deep-fried samosas and pakoras |"
  },
  "What are safe food options during a mild cold and congestion?": {
    symptoms: "A mild cold and nasal congestion lead to a stuffed or runny nose, sneezing, mild headache, and throat tickles. Warm fluids and foods rich in vitamins and antioxidants help liquefy mucus, clear sinus airways, and support immunity.\n\n🏥 IMPORTANT RECOMMENDATION: Visit a doctor if symptoms worsen, last more than 10-14 days, or are accompanied by a high fever, severe sinus pain, or wheezing.",
    safeUnsafeTable: "| Safe to Eat | Unsafe to Eat |\n|---|---|\n| Hot vegetable soup with garlic & ginger | Cold sodas and carbonated beverages |\n| Warm water with lemon and honey | Frozen desserts and ice creams |\n| Garlic & pepper spiced clear broth | Heavy greasy fried snacks |\n| Steamed mixed vegetables | Sugary cakes and chocolate pastries |\n| Warm herbal teas (Tulsi, Ginger) | Salty processed corn chips |"
  },
  "What do I eat if I am experiencing a mild headache/migraine?": {
    symptoms: "Mild headaches and migraines cause throbbing pain, sensitivity to light/sound, and fatigue. Dehydration is a common trigger. Consuming magnesium-rich foods and staying hydrated while avoiding trigger substances (like tyramine or artificial preservatives) is key.\n\n🏥 IMPORTANT RECOMMENDATION: Consult a doctor immediately if you experience a sudden, severe headache ('thunderclap'), or if it is accompanied by fever, stiff neck, confusion, double vision, or numbness.",
    safeUnsafeTable: "| Safe to Eat | Unsafe to Eat |\n|---|---|\n| Bananas (magnesium & hydration) | Aged cheeses and processed spreads |\n| Leafy green vegetable soup | Processed cured meats (containing nitrates) |\n| Raw unsalted almonds | Diet sodas containing aspartame |\n| Warm chamomile or decaf tea | MSG-heavy instant noodles & chips |\n| Plenty of filtered water | Dark chocolate and caffeinated drinks |"
  }
};

/**
 * Gets illness diet guidance by calling DeepSeek via OpenRouter.
 * Automatically falls back to high-quality mock data if API key is missing or query fails.
 * 
 * @param {string} query - The selected illness query
 * @returns {Promise<Object>} Object containing symptoms and safeUnsafeTable
 */
/**
 * Dynamically combines fallback descriptions and tables for combined symptom queries.
 */
function getCombinedMockResponse(query) {
  // Check exact match first
  if (ILLNESS_FALLBACK_DATA[query]) {
    return ILLNESS_FALLBACK_DATA[query];
  }

  const queryLower = query.toLowerCase();
  const matchedKeys = [];

  const keywordMap = [
    { key: "What do I eat during fever?", words: ["fever", "temperature"] },
    { key: "What do I eat if I am feeling nauseous?", words: ["nausea", "nauseous", "vomit"] },
    { key: "What should I consume for a stomach ache / indigestion?", words: ["stomach", "indigestion", "ache"] },
    { key: "What is safe to eat if I have a sore throat and cough?", words: ["throat", "cough"] },
    { key: "What food helps when experiencing mild dehydration or weakness?", words: ["dehydration", "weakness", "dehydrated"] },
    { key: "What should I eat if I have high acidity or heartburn?", words: ["acidity", "heartburn", "acid"] },
    { key: "What are safe food options during a mild cold and congestion?", words: ["cold", "congestion"] },
    { key: "What do I eat if I am experiencing a mild headache/migraine?", words: ["headache", "migraine"] }
  ];

  for (const mapping of keywordMap) {
    const hasWord = mapping.words.some(word => queryLower.includes(word));
    if (hasWord) {
      matchedKeys.push(mapping.key);
    }
  }

  if (matchedKeys.length === 0) {
    return {
      symptoms: "Empathetic guidance for your condition. Please focus on consuming bland, cooked, and sterile foods while keeping yourself well-hydrated.\n\n🏥 IMPORTANT RECOMMENDATION: Please visit a qualified healthcare professional or doctor for a physical diagnosis of your health symptoms.",
      safeUnsafeTable: "| Safe to Eat | Unsafe to Eat |\n|---|---|\n| Plain boiled rice | Deep fried foods |\n| Warm water & broths | Highly spiced foods |"
    };
  }

  // Combine symptoms details
  const mergedSymptoms = matchedKeys
    .map(key => {
      const data = ILLNESS_FALLBACK_DATA[key];
      const title = key
        .replace("What do I eat during ", "")
        .replace("What do I eat if I am feeling ", "")
        .replace("What should I consume for a ", "")
        .replace("What is safe to eat if I have a ", "")
        .replace("What food helps when experiencing ", "")
        .replace("What should I eat if I have ", "")
        .replace("What are safe food options during a ", "")
        .replace("What do I eat if I am experiencing a ", "")
        .replace("?", "");
      const capitalizedTitle = title.charAt(0).toUpperCase() + title.slice(1);
      return `### Guidance for ${capitalizedTitle}:\n${data.symptoms}`;
    })
    .join("\n\n---\n\n");

  // Merge table rows
  let safeFoods = new Set();
  let unsafeFoods = new Set();

  for (const key of matchedKeys) {
    const table = ILLNESS_FALLBACK_DATA[key].safeUnsafeTable;
    const lines = table.split("\n");
    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed.startsWith("|") || trimmed.includes("---") || trimmed.includes("-|-")) continue;
      const cells = trimmed.split("|").map(c => c.trim()).filter((_, idx, arr) => idx > 0 && idx < arr.length - 1);
      if (cells.length >= 2) {
        if (cells[0].toLowerCase().includes("safe") || cells[0].toLowerCase().includes("unsafe")) continue;
        if (cells[0]) safeFoods.add(cells[0]);
        if (cells[1]) unsafeFoods.add(cells[1]);
      }
    }
  }

  const safeArray = Array.from(safeFoods);
  const unsafeArray = Array.from(unsafeFoods);
  const maxLength = Math.max(safeArray.length, unsafeArray.length);

  let mergedTable = "| Safe to Eat | Unsafe to Eat |\n|---|---|\n";
  for (let i = 0; i < maxLength; i++) {
    const safe = safeArray[i] || "";
    const unsafe = unsafeArray[i] || "";
    mergedTable += `| ${safe} | ${unsafe} |\n`;
  }

  return {
    symptoms: mergedSymptoms,
    safeUnsafeTable: mergedTable.trim()
  };
}

/**
 * Gets illness diet guidance by calling DeepSeek via OpenRouter.
 * Automatically falls back to high-quality mock data if API key is missing or query fails.
 * 
 * @param {string} query - The selected illness query
 * @returns {Promise<Object>} Object containing symptoms and safeUnsafeTable
 */
async function getIllnessGuidance(query) {
  const getMockResponse = () => {
    return getCombinedMockResponse(query);
  };

  // If no API key is set, log a warning and return mock data immediately
  if (!OPENROUTER_API_KEY || OPENROUTER_API_KEY === 'your_openrouter_api_key_here') {
    console.warn('[ILLNESS SERVICE] No OpenRouter API key detected. Using local fallback dataset.');
    return getMockResponse();
  }

  console.log(`[ILLNESS SERVICE] Fetching DeepSeek guidance for: "${query}"`);

  const systemPrompt = `You are a helpful, professional clinical health assistant for ArogyaAi.
When a user selects an illness-related query, structure your response to help them carefully:

1. Provide a clear, empathetic explanation of the symptoms associated with the condition.
2. Explicitly and clearly recommend that the user physically visit a qualified doctor.
3. Provide a markdown table using '|' and '-' with columns for "Safe to Eat" and "Unsafe to Eat" packaged foods that are commonly available.

Format your output STRICTLY as a JSON object with this exact schema (no extra text outside the JSON):
{
  "symptoms": "A clear description of the symptoms and the mandatory recommendation to visit a doctor...",
  "safeUnsafeTable": "| Safe to Eat | Unsafe to Eat |\\n|---|---|\\n| Item 1 | Item 2 |\\n| Item 3 | Item 4 |"
}`;

  try {
    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${OPENROUTER_API_KEY}`,
        "Content-Type": "application/json",
        "HTTP-Referer": "https://arogyaai.app",
        "X-Title": "ArogyaAi",
      },
      body: JSON.stringify({
        model: "deepseek/deepseek-chat",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: query },
        ],
        response_format: { type: "json_object" },
        temperature: 0.3,
      }),
    });

    const result = await response.json();

    if (!response.ok || !result.choices?.[0]?.message?.content) {
      throw new Error(result.error?.message || "Failed to retrieve guidance from OpenRouter");
    }

    const contentText = result.choices[0].message.content.trim();
    const parsed = JSON.parse(contentText);

    if (!parsed.symptoms || !parsed.safeUnsafeTable) {
      throw new Error("AI response did not match the required schema keys");
    }

    return parsed;

  } catch (error) {
    console.warn(`[ILLNESS SERVICE WARNING] OpenRouter request failed, falling back to local dataset:`, error.message);
    return getMockResponse();
  }
}

module.exports = {
  getIllnessGuidance,
  PREDEFINED_QUERIES: Object.keys(ILLNESS_FALLBACK_DATA)
};
