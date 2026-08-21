import { COLORS } from '../utils/theme';
import { calculateHealthScore } from '../utils/scoringEngine';
import { Platform } from 'react-native';
import { API_BASE_URL } from '../utils/config';
import { classifyIngredientSafety } from './openFoodFactsService';

// Cleaned mock data. We only keep a generic fallback scanner response.
export const scannerService = {
  /**
   * Process a barcode scanning input with generic fallback if Open Food Facts API is offline.
   * @param {string} code - Barcode numerical string.
   */
  scanBarcode: (code) => {
    return new Promise((resolve) => {
      setTimeout(() => {
        const fallbackNutrition = {
          calories: '280 kcal',
          protein: '5.2 g',
          carbohydrates: '42 g',
          sugar: '14.5 g',
          fat: '8.0 g',
          saturatedFat: '3.2 g',
          fibre: '2.5 g',
          sodium: '320 mg'
        };
        const scoringResult = calculateHealthScore(fallbackNutrition);
        resolve({
          productName: `Generic Product (${code})`,
          scanData: {
            ingredients: [
              { name: 'Main Ingredient', safety: 'safe', type: 'base' },
              { name: 'Added Sugar', safety: 'warning', type: 'sweetener' },
              { name: 'Generic Flavoring', safety: 'safe', type: 'flavor' }
            ],
            allergens: [],
            additives: 1,
            nutrition: fallbackNutrition,
            ...scoringResult
          }
        });
      }, 500);
    });
  },

  /**
   * Process a simulated label text scan.
   */
  scanLabel: (labelKey) => {
    return new Promise((resolve) => {
      setTimeout(() => {
        const fallbackNutrition = {
          calories: '150 kcal',
          protein: '2.0 g',
          carbohydrates: '22 g',
          sugar: '10.5 g',
          fat: '4.5 g',
          saturatedFat: '1.2 g',
          fibre: '1.5 g',
          sodium: '120 mg'
        };
        const scoringResult = calculateHealthScore(fallbackNutrition);
        resolve({
          productName: 'Simulated Scanned Label',
          scanData: {
            ingredients: [
              { name: 'Main Base', safety: 'safe', type: 'base' },
              { name: 'Preservative', safety: 'danger', type: 'additive' }
            ],
            allergens: [],
            additives: 1,
            nutrition: fallbackNutrition,
            ...scoringResult
          }
        });
      }, 500);
    });
  },

  /**
   * Process a real food label image by uploading it to the Node/Express Gemini backend.
   * @param {string} imageUri - Local URI of the selected image file.
   */
  scanLabelImage: async (imageUri) => {
    const formData = new FormData();
    const filename = imageUri.split('/').pop();
    const match = /\.(\w+)$/.exec(filename);
    const type = match ? `image/${match[1]}` : 'image';

    formData.append('image', {
      uri: imageUri,
      name: filename || 'label.jpg',
      type: type || 'image/jpeg'
    });

    console.log(`[scannerService] POST request to: ${API_BASE_URL}/analyze-food-label`);

    const response = await fetch(`${API_BASE_URL}/analyze-food-label`, {
      method: 'POST',
      body: formData,
      headers: {
        'Accept': 'application/json',
        'Content-Type': 'multipart/form-data',
      },
    });

    if (!response.ok) {
      const errResponse = await response.json().catch(() => ({}));
      throw new Error(errResponse.message || `Server returned HTTP error status ${response.status}`);
    }

    const geminiData = await response.json();
    console.log('[scannerService] Structured food details received from Gemini backend');

    // 1. Resolve product name with fallback
    const productName = geminiData.productName || 'Scanned Food Label';

    // 2. Format nutrition values into strings with units (required by the scoring engine)
    const nutrition = {
      calories: geminiData.nutrition?.calories !== null && geminiData.nutrition?.calories !== undefined
        ? `${geminiData.nutrition.calories} kcal` : '0 kcal',
      protein: geminiData.nutrition?.protein !== null && geminiData.nutrition?.protein !== undefined
        ? `${geminiData.nutrition.protein} g` : '0 g',
      carbohydrates: geminiData.nutrition?.carbohydrates !== null && geminiData.nutrition?.carbohydrates !== undefined
        ? `${geminiData.nutrition.carbohydrates} g` : '0 g',
      sugar: geminiData.nutrition?.sugar !== null && geminiData.nutrition?.sugar !== undefined
        ? `${geminiData.nutrition.sugar} g` : '0 g',
      fat: geminiData.nutrition?.fat !== null && geminiData.nutrition?.fat !== undefined
        ? `${geminiData.nutrition.fat} g` : '0 g',
      saturatedFat: geminiData.nutrition?.saturatedFat !== null && geminiData.nutrition?.saturatedFat !== undefined
        ? `${geminiData.nutrition.saturatedFat} g` : '0 g',
      fibre: geminiData.nutrition?.fibre !== null && geminiData.nutrition?.fibre !== undefined
        ? `${geminiData.nutrition.fibre} g` : '0 g',
      sodium: geminiData.nutrition?.sodium !== null && geminiData.nutrition?.sodium !== undefined
        ? (geminiData.nutrition.sodium < 5 ? `${geminiData.nutrition.sodium} g` : `${geminiData.nutrition.sodium} mg`)
        : '0 mg'
    };

    // 3. Clean and classify ingredients using existing rule parser
    let ingredients = [];
    let additivesCount = 0;

    if (geminiData.ingredients) {
      const rawList = geminiData.ingredients
        .split(',')
        .map(item => item.trim())
        .filter(item => item.length > 0);

      ingredients = rawList.map(name => {
        const classification = classifyIngredientSafety(name);
        if (classification.safety === 'danger') {
          additivesCount++;
        }
        return {
          name,
          safety: classification.safety,
          type: classification.type
        };
      });
    } else {
      ingredients = [{ name: 'No ingredients text found on label.', safety: 'safe', type: 'base' }];
    }

    // 4. Map allergens (and convert them to Title Case for UI warning list)
    const allergens = Array.isArray(geminiData.allergens)
      ? geminiData.allergens.map(item => {
          const str = item.trim().toLowerCase();
          return str.charAt(0).toUpperCase() + str.slice(1);
        })
      : [];

    // 5. Run the existing scoring engine dynamically!
    const scoringResult = calculateHealthScore(nutrition);

    return {
      productName,
      scanData: {
        ingredients,
        allergens,
        additives: additivesCount,
        nutrition,
        category: geminiData.category || (productName.toLowerCase().includes('juice') ? 'beverage' : 'grain'),
        brand: geminiData.brand || '',
        ...scoringResult
      }
    };
  }
};
export default scannerService;
