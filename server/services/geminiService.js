const { GoogleGenAI } = require('@google/genai');

// Retrieve Gemini API Key securely from environment variables
let apiKey = process.env.GEMINI_API_KEY;

// Clean the key (in case it was copied with a trailing comment or space, e.g. "key API key")
if (apiKey) {
  apiKey = apiKey.split(' ')[0].trim();
}

// Warn if API key is not set, but do not print the key itself!
if (!apiKey || apiKey === 'your_gemini_api_key_here') {
  console.warn('[GEMINI SERVICE] Warning: GEMINI_API_KEY environment variable is not configured or contains placeholder.');
} else {
  console.log('[GEMINI SERVICE] Gemini API Client initialized successfully (API Key detected).');
}

// Initialize the Google Gen AI client
let ai = null;
try {
  if (apiKey && apiKey !== 'your_gemini_api_key_here') {
    ai = new GoogleGenAI({ apiKey });
  }
} catch (error) {
  console.error('[GEMINI SERVICE] Failed to initialize GoogleGenAI client:', error.message);
}

/**
 * Sends a structured generation request to the Gemini API.
 * Handles both test prompts and actual food label image analysis.
 * 
 * @param {Buffer} fileBuffer - File buffer for the uploaded image (optional for test requests)
 * @param {string} mimeType - Image mime type (e.g. image/jpeg)
 * @param {boolean} isTest - If true, executes the test connection prompt
 * @returns {Promise<Object>} The parsed structured JSON response from Gemini
 */
async function analyzeFoodLabel(fileBuffer, mimeType = 'image/jpeg', isTest = false) {
  if (!ai) {
    throw new Error('Gemini API client is not initialized. Please verify your GEMINI_API_KEY in backend/.env.');
  }

  if (isTest) {
    console.log('[GEMINI] Request started');
    const testPrompt = `You are ArogyaAi, an AI food analysis assistant.
Return a JSON object containing:
productName,
message,
status.

Use:
productName = "Test Food Product"
message = "Gemini connection is working."
status = "success"`;

    try {
      const response = await ai.models.generateContent({
        model: 'gemini-3.6-flash',
        contents: testPrompt,
        config: {
          responseMimeType: 'application/json',
        }
      });

      console.log('[GEMINI] Response received');

      if (!response || !response.text) {
        throw new Error('Received empty response from Gemini API.');
      }

      const parsedJson = JSON.parse(response.text);
      console.log('[GEMINI] JSON parsed successfully');
      return parsedJson;

    } catch (apiError) {
      console.error('[GEMINI ERROR] Test request failed:', apiError.message);
      throw apiError;
    }
  }

  // Real food label image analysis
  console.log('[GEMINI] Sending image to Gemini');
  if (!fileBuffer) {
    throw new Error('No image buffer provided for analysis.');
  }

  const prompt = `You are ArogyaAi's food-label extraction system.
Analyze the supplied food product label image.
Extract ONLY information that is visibly present in the image.
Do NOT guess or invent missing nutritional values.
If a value cannot be read or is not present, return null.
Identify the product and extract the nutrition information, ingredients and allergens.
Return structured JSON.

Unit Handling:
- Preserve the nutrition units correctly.
- If the label gives nutrition values per 100g, indicate "per100g" in nutritionBasis.
- If the label gives values per serving, include the servingSize and indicate "perServing" in nutritionBasis.
- All numeric nutrition properties (calories, protein, sugar, etc.) must be numbers or null (do not include unit strings like "g" or "kcal" in the number fields).

Allergens:
- Extract explicitly declared allergens.
- Do not infer allergens merely because an ingredient might contain them. E.g., if there is a warning "CONTAINS: WHEAT, SOY", return ["Wheat", "Soy"].
`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3.6-flash',
      contents: [
        {
          role: 'user',
          parts: [
            { text: prompt },
            {
              inlineData: {
                data: fileBuffer.toString('base64'),
                mimeType: mimeType
              }
            }
          ]
        }
      ],
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: 'OBJECT',
          properties: {
            productName: { type: 'STRING', nullable: true },
            brand: { type: 'STRING', nullable: true },
            servingSize: { type: 'STRING', nullable: true },
            nutritionBasis: { 
              type: 'STRING', 
              enum: ['per100g', 'perServing'], 
              nullable: true 
            },
            nutrition: {
              type: 'OBJECT',
              properties: {
                calories: { type: 'NUMBER', nullable: true },
                protein: { type: 'NUMBER', nullable: true },
                carbohydrates: { type: 'NUMBER', nullable: true },
                sugar: { type: 'NUMBER', nullable: true },
                addedSugar: { type: 'NUMBER', nullable: true },
                fat: { type: 'NUMBER', nullable: true },
                saturatedFat: { type: 'NUMBER', nullable: true },
                transFat: { type: 'NUMBER', nullable: true },
                fibre: { type: 'NUMBER', nullable: true },
                sodium: { type: 'NUMBER', nullable: true },
                salt: { type: 'NUMBER', nullable: true }
              }
            },
            ingredients: { type: 'STRING', nullable: true },
            allergens: {
              type: 'ARRAY',
              items: { type: 'STRING' }
            },
            vegetarian: { type: 'BOOLEAN', nullable: true },
            confidence: { type: 'NUMBER', nullable: true }
          },
          required: [
            "productName", "brand", "servingSize", "nutritionBasis", "nutrition", 
            "ingredients", "allergens", "vegetarian", "confidence"
          ]
        }
      }
    });

    console.log('[GEMINI] Gemini response received');

    if (!response || !response.text) {
      throw new Error('Received empty response from Gemini API during image analysis.');
    }

    const parsedJson = JSON.parse(response.text);
    console.log('[GEMINI] Structured food data parsed successfully');
    return parsedJson;

  } catch (apiError) {
    console.error('[GEMINI ERROR] Image analysis failed:', apiError.message);
    throw apiError;
  }
}

/**
 * Generates 2-3 healthier, real product alternatives available in the market.
 * Uses Gemini to query product alternatives and nutrition details.
 * 
 * @param {string} productName - Name of the scanned product
 * @param {string} category - Category of the product
 * @returns {Promise<Object>} The structured recommendations JSON
 */
async function getAlternativesForProduct(productName, category) {
  if (!ai) {
    throw new Error('Gemini API client is not initialized.');
  }

  console.log(`[GEMINI] Generating alternatives for: ${productName}`);

  const prompt = `You are ArogyaAi's food-label recommendation system.
Analyze the food product: "${productName}" (Category: "${category}").
Identify 2 to 3 real, actual, healthier alternative products that are widely available in the Indian/global market.
For each alternative product, compare it to "${productName}" and explain why it is healthier (e.g. lower sodium, less added sugar, higher fibre, no artificial preservatives).
You MUST provide the name of the alternative, the brand, an estimated health score (0-100), health grade (A, B, C, D), and a specific health-based comparison reason.
Include matching emoji (e.g. 🍅 for ketchup alternatives, 🥤 for cola, 🥥 for coconut water).
Also estimate the nutritional values per 100g (or per serving if appropriate) for each alternative product. Make sure these values are realistic.

Return a structured JSON object containing:
- alternatives: an array of alternative products, each having name, brand, score, grade, price, reason, emoji, and a nutrition object.
Do NOT guess unrealistic nutrition values. Use realistic estimates if you cannot find exact packaging data.
`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3.6-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: 'OBJECT',
          properties: {
            alternatives: {
              type: 'ARRAY',
              items: {
                type: 'OBJECT',
                properties: {
                  name: { type: 'STRING' },
                  brand: { type: 'STRING', nullable: true },
                  score: { type: 'NUMBER' },
                  grade: { type: 'STRING' },
                  price: { type: 'STRING', nullable: true },
                  reason: { type: 'STRING' },
                  emoji: { type: 'STRING' },
                  nutrition: {
                    type: 'OBJECT',
                    properties: {
                      calories: { type: 'STRING' },
                      protein: { type: 'STRING' },
                      carbohydrates: { type: 'STRING' },
                      sugar: { type: 'STRING' },
                      fat: { type: 'STRING' },
                      saturatedFat: { type: 'STRING' },
                      fibre: { type: 'STRING' },
                      sodium: { type: 'STRING' }
                    },
                    required: ["calories", "protein", "carbohydrates", "sugar", "fat", "saturatedFat", "fibre", "sodium"]
                  }
                },
                required: ["name", "score", "grade", "reason", "emoji", "nutrition"]
              }
            }
          },
          required: ["alternatives"]
        }
      }
    });

    console.log('[GEMINI] Recommendations response received');

    if (!response || !response.text) {
      throw new Error('Received empty response from Gemini API.');
    }

    const parsedJson = JSON.parse(response.text);
    return parsedJson;

  } catch (apiError) {
    console.error('[GEMINI ERROR] Recommendation generation failed:', apiError.message);
    throw apiError;
  }
}

module.exports = {
  analyzeFoodLabel,
  getAlternativesForProduct
};
