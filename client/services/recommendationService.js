import { COLORS } from '../utils/theme';
import { API_BASE_URL } from '../utils/config';

const MOCK_ALTERNATIVES = {
  beverage: [
    {
      id: 'alt1',
      name: 'Organic Coconut Water',
      score: 95,
      grade: 'A',
      color: COLORS.success,
      price: '₹60',
      protein: '0.5 g',
      sugar: '3.2 g',
      reason: 'Lower sugar',
      emoji: '🥥',
      nutrition: {
        calories: '19 kcal',
        protein: '0.5 g',
        carbohydrates: '4.8 g',
        sugar: '3.2 g',
        fat: '0.1 g',
        saturatedFat: '0 g',
        fibre: '0.5 g',
        sodium: '15 mg'
      }
    },
    {
      id: 'alt2',
      name: 'Unsweetened Kokum Fizz',
      score: 86,
      grade: 'A',
      color: COLORS.success,
      price: '₹45',
      protein: '0.2 g',
      sugar: '1.5 g',
      reason: 'Better value',
      emoji: '🥤',
      nutrition: {
        calories: '12 kcal',
        protein: '0.2 g',
        carbohydrates: '3.0 g',
        sugar: '1.5 g',
        fat: '0 g',
        saturatedFat: '0 g',
        fibre: '0.2 g',
        sodium: '5 mg'
      }
    },
    {
      id: 'alt3',
      name: 'Fresh Lime Mint Infusion',
      score: 90,
      grade: 'A',
      color: COLORS.success,
      price: '₹35',
      protein: '0.4 g',
      sugar: '0.8 g',
      reason: 'Lower calories',
      emoji: '🍋',
      nutrition: {
        calories: '8 kcal',
        protein: '0.4 g',
        carbohydrates: '2.0 g',
        sugar: '0.8 g',
        fat: '0 g',
        saturatedFat: '0 g',
        fibre: '0.1 g',
        sodium: '2 mg'
      }
    }
  ],
  snack: [
    {
      id: 'alt4',
      name: 'Roasted Herb Makhana',
      score: 88,
      grade: 'A',
      color: COLORS.success,
      price: '₹80',
      protein: '9.2 g',
      sugar: '0.5 g',
      reason: 'Higher protein',
      emoji: '🍿',
      nutrition: {
        calories: '350 kcal',
        protein: '9.2 g',
        carbohydrates: '68 g',
        sugar: '0.5 g',
        fat: '5.2 g',
        saturatedFat: '1.0 g',
        fibre: '7.6 g',
        sodium: '120 mg'
      }
    },
    {
      id: 'alt5',
      name: 'Baked Sweet Potato Crisps',
      score: 72,
      grade: 'B',
      color: COLORS.success,
      price: '₹65',
      protein: '2.5 g',
      sugar: '4.8 g',
      reason: 'Lower sodium',
      emoji: '🍠',
      nutrition: {
        calories: '140 kcal',
        protein: '2.5 g',
        carbohydrates: '22 g',
        sugar: '4.8 g',
        fat: '3.0 g',
        saturatedFat: '0.4 g',
        fibre: '3.2 g',
        sodium: '80 mg'
      }
    },
    {
      id: 'alt6',
      name: 'Vacuum-Fried Beetroot Chips',
      score: 78,
      grade: 'B',
      color: COLORS.success,
      price: '₹75',
      protein: '3.0 g',
      sugar: '5.2 g',
      reason: 'More fibre',
      emoji: '🥔',
      nutrition: {
        calories: '160 kcal',
        protein: '3.0 g',
        carbohydrates: '26 g',
        sugar: '5.2 g',
        fat: '4.0 g',
        saturatedFat: '0.5 g',
        fibre: '4.8 g',
        sodium: '90 mg'
      }
    }
  ],
  grain: [
    {
      id: 'alt7',
      name: 'Millet Oats Muesli',
      score: 94,
      grade: 'A',
      color: COLORS.success,
      price: '₹140',
      protein: '11.5 g',
      sugar: '3.8 g',
      reason: 'More fibre',
      emoji: '🌾',
      nutrition: {
        calories: '360 kcal',
        protein: '11.5 g',
        carbohydrates: '60 g',
        sugar: '3.8 g',
        fat: '6.2 g',
        saturatedFat: '0.8 g',
        fibre: '10.5 g',
        sodium: '15 mg'
      }
    },
    {
      id: 'alt8',
      name: 'Quinoa Seed Flakes',
      score: 92,
      grade: 'A',
      color: COLORS.success,
      price: '₹160',
      protein: '13.0 g',
      sugar: '2.5 g',
      reason: 'Higher protein',
      emoji: '🥣',
      nutrition: {
        calories: '370 kcal',
        protein: '13.0 g',
        carbohydrates: '64 g',
        sugar: '2.5 g',
        fat: '6.5 g',
        saturatedFat: '0.9 g',
        fibre: '8.2 g',
        sodium: '10 mg'
      }
    },
    {
      id: 'alt9',
      name: 'Air-Dried Wheat Noodles',
      score: 76,
      grade: 'B',
      color: COLORS.success,
      price: '₹60',
      protein: '9.5 g',
      sugar: '1.2 g',
      reason: 'Lower sodium',
      emoji: '🍜',
      nutrition: {
        calories: '320 kcal',
        protein: '9.5 g',
        carbohydrates: '65 g',
        sugar: '1.2 g',
        fat: '1.5 g',
        saturatedFat: '0.3 g',
        fibre: '3.5 g',
        sodium: '80 mg'
      }
    }
  ]
};

export const recommendationService = {
  /**
   * Fetch 3 healthy alternatives based on category of the current product.
   * @param {string} category - beverage, snack, grain
   */
  getAlternatives: (category) => {
    const key = (category || 'grain').toLowerCase();
    if (key.includes('beverage') || key.includes('juice') || key.includes('soda') || key.includes('liquid')) {
      return MOCK_ALTERNATIVES.beverage;
    }
    if (key.includes('snack') || key.includes('chips') || key.includes('cracker') || key.includes('wafer')) {
      return MOCK_ALTERNATIVES.snack;
    }
    return MOCK_ALTERNATIVES.grain; // Default to grain/noodles/muesli
  },

  /**
   * Fetch real-time healthy alternatives from backend API
   */
  getAlternativesAsync: async (productName, category) => {
    try {
      console.log(`[recommendationService] Fetching real-time alternatives for: ${productName}`);
      const response = await fetch(`${API_BASE_URL}/recommendations`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ productName, category })
      });
      if (!response.ok) {
        throw new Error(`Server returned HTTP status ${response.status}`);
      }
      const data = await response.json();
      if (data && Array.isArray(data.alternatives)) {
        return data.alternatives;
      }
      return recommendationService.getAlternatives(category);
    } catch (err) {
      console.warn('[recommendationService] Failed to load dynamic alternatives, using fallback:', err.message);
      return recommendationService.getAlternatives(category);
    }
  }
};

export default recommendationService;
