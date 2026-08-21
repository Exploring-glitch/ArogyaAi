import { calculateHealthScore } from '../utils/scoringEngine';
import { COLORS } from '../utils/theme';

function cleanIngredientName(name) {
  if (!name) return 'Unknown Ingredient';
  return name.trim().replace(/^[*_]+|[*_]+$/g, '');
}

export function classifyIngredientSafety(name) {
  const lower = name.toLowerCase();
  
  const dangerKeywords = [
    'benzoate', 'msg', 'glutamate', 'tartrazine', 'carrageenan', 
    'yellow 5', 'yellow 6', 'red 40', 'blue 1', 'artificial color',
    'hydrogenated', 'preservative', 'butylated', 'nitrite', 'sulphite'
  ];
  
  const warningKeywords = [
    'sugar', 'syrup', 'fructose', 'dextrose', 'sucrose', 'maltodextrose',
    'oil', 'fat', 'salt', 'sodium chloride', 'butter', 'shortening'
  ];

  if (dangerKeywords.some(keyword => lower.includes(keyword))) {
    return { safety: 'danger', type: 'additives / trans fats' };
  }
  if (warningKeywords.some(keyword => lower.includes(keyword))) {
    return { safety: 'warning', type: 'added sugars / refined fats' };
  }
  return { safety: 'safe', type: 'natural base' };
}

export const openFoodFactsService = {
  /**
   * Fetches real product data from Open Food Facts API by barcode
   * @param {string} barcode 
   * @returns {Promise<Object>} mapped product analysis payload
   */
  fetchProductByBarcode: async (barcode) => {
    try {
      const url = `https://world.openfoodfacts.org/api/v0/product/${barcode}.json`;
      
      console.log(`[OFF] Request started: ${url}`);
      
      const response = await fetch(url, {
        headers: {
          'User-Agent': 'ArogyaAi - Android - Version 1.0.0'
        }
      });
      
      console.log(`[OFF] Response received: ${response.status}`);
      
      if (!response.ok) {
        throw new Error(`API server returned HTTP error status ${response.status}.`);
      }
      
      const data = await response.json();
      
      if (data.status !== 1 || !data.product) {
        throw new Error('Product not found in Open Food Facts database.');
      }
      
      const product = data.product;
      const nutriments = product.nutriments || {};
      
      const caloriesVal = nutriments['energy-kcal_100g'] || (nutriments.energy_100g ? Math.round(nutriments.energy_100g / 4.184) : 0);
      
      const nutrition = {
        calories: caloriesVal ? `${caloriesVal} kcal` : '0 kcal',
        protein: nutriments.proteins_100g !== undefined ? `${nutriments.proteins_100g.toFixed(1)} g` : '0 g',
        carbohydrates: nutriments.carbohydrates_100g !== undefined ? `${nutriments.carbohydrates_100g.toFixed(1)} g` : '0 g',
        sugar: nutriments.sugars_100g !== undefined ? `${nutriments.sugars_100g.toFixed(1)} g` : '0 g',
        fat: nutriments.fat_100g !== undefined ? `${nutriments.fat_100g.toFixed(1)} g` : '0 g',
        saturatedFat: nutriments['saturated-fat_100g'] !== undefined ? `${nutriments['saturated-fat_100g'].toFixed(1)} g` : '0 g',
        fibre: nutriments.fiber_100g !== undefined ? `${nutriments.fiber_100g.toFixed(1)} g` : '0 g',
        sodium: nutriments.sodium_100g !== undefined ? `${Math.round(nutriments.sodium_100g * 1000)} mg` : '0 mg'
      };

      let ingredients = [];
      let additivesCount = 0;
      
      if (product.ingredients_text) {
        const rawIngredients = product.ingredients_text
          .split(',')
          .map(item => cleanIngredientName(item))
          .filter(item => item.length > 0);
        
        ingredients = rawIngredients.map(name => {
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
        ingredients = [{ name: 'No ingredients text found on pack.', safety: 'safe', type: 'base' }];
      }

      let allergens = [];
      if (product.allergens_tags) {
        allergens = product.allergens_tags.map(tag => {
          const name = tag.replace('en:', '').trim();
          return name.charAt(0).toUpperCase() + name.slice(1);
        });
      }

      const scoringResult = calculateHealthScore(nutrition);
      
      const productName = product.product_name || product.product_name_en || product.product_name_fr || 'Unknown Product';
      console.log(`[OFF] Product found: ${productName} (Score: ${scoringResult.score})`);

      return {
        productName,
        scanData: {
          ingredients,
          allergens,
          additives: additivesCount || product.additives_n || 0,
          nutrition,
          category: product.categories_hierarchy?.[0] || 'grain',
          image: product.image_url || product.image_front_url || null,
          brand: product.brands || '',
          ...scoringResult
        }
      };
    } catch (error) {
      console.warn('Open Food Facts lookup failed:', error.message);
      throw error;
    }
  }
};

export default openFoodFactsService;
