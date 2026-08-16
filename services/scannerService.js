import { COLORS } from '../utils/theme';
import { calculateHealthScore } from '../utils/scoringEngine';

// Common Maggi Rich Tomato Ketchup EAN dataset
const MAGGI_KETCHUP_MOCK = {
  productName: 'Maggi Rich Tomato Ketchup',
  scanData: {
    ingredients: [
      { name: 'Water', safety: 'safe', type: 'base' },
      { name: 'Tomato Paste (28.1%)', safety: 'safe', type: 'vegetable extract' },
      { name: 'Refined Sugar', safety: 'danger', type: 'sweetener' },
      { name: 'Iodised Salt', safety: 'warning', type: 'sodium' },
      { name: 'Glacial Acetic Acid (E260)', safety: 'safe', type: 'acidity regulator' },
      { name: 'Thickeners (E1422, E415)', safety: 'warning', type: 'stabilizers' },
      { name: 'Preservative (E211)', safety: 'danger', type: 'chemical preservative' },
      { name: 'Onion & Garlic Powder', safety: 'safe', type: 'natural seasoning' }
    ],
    allergens: [],
    additives: 2,
    nutrition: {
      calories: '120 kcal',
      protein: '0.8 g',
      carbohydrates: '29.2 g',
      sugar: '28.5 g',
      fat: '0 g',
      saturatedFat: '0 g',
      fibre: '0 g',
      sodium: '950 mg'
    }
  }
};

// Mock database representing scan outputs with raw nutrition facts
const MOCK_PRODUCTS = {
  barcode: {
    '8901030922633': {
      productName: 'Premium Almond Crunchy Granola',
      scanData: {
        ingredients: [
          { name: 'Rolled Oats', safety: 'safe', type: 'grain' },
          { name: 'Sliced Almonds', safety: 'safe', type: 'nut' },
          { name: 'Organic Honey', safety: 'safe', type: 'sweetener' },
          { name: 'Pumpkin Seeds', safety: 'safe', type: 'seed' },
          { name: 'Ground Cinnamon', safety: 'safe', type: 'spice' }
        ],
        allergens: ['Nuts', 'Gluten'],
        additives: 0,
        nutrition: {
          calories: '380 kcal',
          protein: '10.5 g',
          carbohydrates: '58 g',
          sugar: '4.2 g',
          fat: '12 g',
          saturatedFat: '1.1 g',
          fibre: '8.5 g',
          sodium: '20 mg'
        }
      }
    },
    '8901207034123': {
      productName: 'Salty Cheese Cracker Snaps',
      scanData: {
        ingredients: [
          { name: 'Wheat Flour', safety: 'safe', type: 'base' },
          { name: 'Palm Oil', safety: 'warning', type: 'fat' },
          { name: 'Salt', safety: 'warning', type: 'sodium' },
          { name: 'Cheddar Cheese Powder', safety: 'safe', type: 'flavor' },
          { name: 'Sodium Bicarbonate', safety: 'safe', type: 'leavening agent' }
        ],
        allergens: ['Gluten', 'Milk'],
        additives: 1,
        nutrition: {
          calories: '460 kcal',
          protein: '7.0 g',
          carbohydrates: '62 g',
          sugar: '6.5 g',
          fat: '18 g',
          saturatedFat: '5.5 g',
          fibre: '2.1 g',
          sodium: '840 mg'
        }
      }
    },
    '8901452908765': {
      productName: 'Glazed Vanilla Custard Wafers',
      scanData: {
        ingredients: [
          { name: 'Wheat Flour', safety: 'safe', type: 'base' },
          { name: 'Refined Sugar', safety: 'danger', type: 'sweetener' },
          { name: 'Hydrogenated Vegetable Fat', safety: 'danger', type: 'trans fat' },
          { name: 'Tartrazine (E102)', safety: 'danger', type: 'artificial color' },
          { name: 'Sodium Benzoate (E211)', safety: 'danger', type: 'preservative' },
          { name: 'Artificial Vanilla Flavor', safety: 'warning', type: 'flavoring' }
        ],
        allergens: ['Gluten', 'Soy'],
        additives: 3,
        nutrition: {
          calories: '520 kcal',
          protein: '4.5 g',
          carbohydrates: '68 g',
          sugar: '34.0 g',
          fat: '24 g',
          saturatedFat: '12.0 g',
          fibre: '0.8 g',
          sodium: '320 mg'
        }
      }
    },
    '7622300744611': {
      productName: 'Classic Oreo Cream Biscuits',
      scanData: {
        ingredients: [
          { name: 'Wheat Flour', safety: 'safe', type: 'base' },
          { name: 'Sugar', safety: 'danger', type: 'sweetener' },
          { name: 'Palm Oil', safety: 'warning', type: 'fat' },
          { name: 'Cocoa Powder', safety: 'safe', type: 'flavor' },
          { name: 'High Fructose Corn Syrup', safety: 'danger', type: 'sweetener' },
          { name: 'Soy Lecithin (E322)', safety: 'safe', type: 'emulsifier' }
        ],
        allergens: ['Gluten', 'Soy'],
        additives: 1,
        nutrition: {
          calories: '480 kcal',
          protein: '4.8 g',
          carbohydrates: '72 g',
          sugar: '38.0 g',
          fat: '20 g',
          saturatedFat: '9.8 g',
          fibre: '1.2 g',
          sodium: '520 mg'
        }
      }
    },
    '8901058002317': {
      productName: 'Maggi Masala Instant Noodles',
      scanData: {
        ingredients: [
          { name: 'Wheat Flour', safety: 'safe', type: 'base' },
          { name: 'Palm Oil', safety: 'warning', type: 'fat' },
          { name: 'Iodised Salt', safety: 'warning', type: 'sodium' },
          { name: 'Spices Mix (Turmeric, Coriander, Cumin)', safety: 'safe', type: 'spice' },
          { name: 'Monosodium Glutamate (E621)', safety: 'danger', type: 'flavor enhancer' },
          { name: 'Potassium Carbonate', safety: 'warning', type: 'acidity regulator' }
        ],
        allergens: ['Gluten'],
        additives: 2,
        nutrition: {
          calories: '427 kcal',
          protein: '8.0 g',
          carbohydrates: '62.5 g',
          sugar: '1.2 g',
          fat: '15.7 g',
          saturatedFat: '6.8 g',
          fibre: '2.0 g',
          sodium: '1160 mg'
        }
      }
    },
    // Maggi Tomato Ketchup packaging size mappings
    '8901058001198': MAGGI_KETCHUP_MOCK, // 485g
    '8901058014044': MAGGI_KETCHUP_MOCK, // 960g
    '8901058001204': MAGGI_KETCHUP_MOCK, // 190g
    '8901058016222': MAGGI_KETCHUP_MOCK  // 75g
  },
  label: {
    orange_juice: {
      productName: 'Natural Orange Juice',
      scanData: {
        ingredients: [
          { name: 'Water', safety: 'safe', type: 'base' },
          { name: 'Orange Juice Concentrate', safety: 'safe', type: 'natural' },
          { name: 'Ascorbic Acid (Vitamin C)', safety: 'safe', type: 'vitamin' },
          { name: 'Citric Acid', safety: 'safe', type: 'acidity regulator' },
          { name: 'Natural Orange Flavor', safety: 'safe', type: 'flavor' }
        ],
        allergens: [],
        additives: 0,
        nutrition: {
          calories: '45 kcal',
          protein: '0.7 g',
          carbohydrates: '10.4 g',
          sugar: '8.4 g',
          fat: '0.2 g',
          saturatedFat: '0 g',
          fibre: '0.2 g',
          sodium: '2 mg'
        }
      }
    },
    potato_chips: {
      productName: 'Crunchy Potato Chips',
      scanData: {
        ingredients: [
          { name: 'Potatoes', safety: 'safe', type: 'base' },
          { name: 'Vegetable Oil', safety: 'warning', type: 'fat' },
          { name: 'Monosodium Glutamate (E621)', safety: 'danger', type: 'flavor enhancer' },
          { name: 'Sodium Benzoate (E211)', safety: 'danger', type: 'preservative' },
          { name: 'Salt', safety: 'warning', type: 'sodium' }
        ],
        allergens: [],
        additives: 2,
        nutrition: {
          calories: '536 kcal',
          protein: '7 g',
          carbohydrates: '53 g',
          sugar: '1.2 g',
          fat: '35 g',
          saturatedFat: '11 g',
          fibre: '4.8 g',
          sodium: '520 mg'
        }
      }
    },
    instant_noodles: {
      productName: 'Spicy Instant Noodles',
      scanData: {
        ingredients: [
          { name: 'Wheat Flour', safety: 'safe', type: 'base' },
          { name: 'Palm Oil', safety: 'warning', type: 'fat' },
          { name: 'Tartrazine (E102)', safety: 'danger', type: 'artificial color' },
          { name: 'MSG (E621)', safety: 'danger', type: 'flavor enhancer' },
          { name: 'Potassium Carbonate', safety: 'warning', type: 'additive' },
          { name: 'Sodium Triphosphate', safety: 'warning', type: 'stabilizer' }
        ],
        allergens: ['Gluten'],
        additives: 4,
        nutrition: {
          calories: '420 kcal',
          protein: '8.5 g',
          carbohydrates: '59 g',
          sugar: '3.5 g',
          fat: '16 g',
          saturatedFat: '8 g',
          fibre: '1.2 g',
          sodium: '1160 mg'
        }
      }
    }
  }
};

/**
 * Service mock interface to simulate processing food barcodes and label details.
 */
export const scannerService = {
  /**
   * Process a barcode scanning input.
   * @param {string} code - Barcode numerical string.
   */
  scanBarcode: (code) => {
    return new Promise((resolve) => {
      setTimeout(() => {
        const product = MOCK_PRODUCTS.barcode[code];
        if (product) {
          const scoringResult = calculateHealthScore(product.scanData.nutrition);
          resolve({
            productName: product.productName,
            scanData: {
              ...product.scanData,
              ...scoringResult
            }
          });
        } else {
          // Default fallback product with score calculations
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
            productName: 'Generic Scanned Product',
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
        }
      }, 500);
    });
  },

  /**
   * Process a food ingredient label text/OCR input.
   * @param {string} labelKey - Key representing the product label scanned.
   */
  scanLabel: (labelKey) => {
    return new Promise((resolve) => {
      setTimeout(() => {
        const product = MOCK_PRODUCTS.label[labelKey];
        const activeProduct = product || MOCK_PRODUCTS.label.potato_chips;
        const scoringResult = calculateHealthScore(activeProduct.scanData.nutrition);
        resolve({
          productName: activeProduct.productName,
          scanData: {
            ...activeProduct.scanData,
            ...scoringResult
          }
        });
      }, 500);
    });
  }
};
export default scannerService;
