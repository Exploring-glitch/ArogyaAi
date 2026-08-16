import { COLORS } from '../utils/theme';

// Mock database representing scan outputs
const MOCK_PRODUCTS = {
  barcode: {
    '8901030922633': {
      productName: 'Premium Almond Crunchy Granola',
      scanData: {
        score: 90,
        healthGrade: 'A',
        color: COLORS.success,
        ingredients: [
          { name: 'Rolled Oats', safety: 'safe', type: 'grain' },
          { name: 'Sliced Almonds', safety: 'safe', type: 'nut' },
          { name: 'Organic Honey', safety: 'safe', type: 'sweetener' },
          { name: 'Pumpkin Seeds', safety: 'safe', type: 'seed' },
          { name: 'Ground Cinnamon', safety: 'safe', type: 'spice' }
        ],
        additives: 0,
        notes: 'Excellent high-fiber granola. Natural sweetening agents only.'
      }
    },
    '8901207034123': {
      productName: 'Salty Cheese Cracker Snaps',
      scanData: {
        score: 52,
        healthGrade: 'C',
        color: COLORS.warning,
        ingredients: [
          { name: 'Wheat Flour', safety: 'safe', type: 'base' },
          { name: 'Palm Oil', safety: 'warning', type: 'fat' },
          { name: 'Salt', safety: 'warning', type: 'sodium' },
          { name: 'Cheddar Cheese Powder', safety: 'safe', type: 'flavor' },
          { name: 'Sodium Bicarbonate', safety: 'safe', type: 'leavening agent' }
        ],
        additives: 1,
        notes: 'Moderate nutritional score. High sodium content. Consume in moderation.'
      }
    },
    '8901452908765': {
      productName: 'Glazed Vanilla Custard Wafers',
      scanData: {
        score: 19,
        healthGrade: 'E',
        color: COLORS.danger,
        ingredients: [
          { name: 'Wheat Flour', safety: 'safe', type: 'base' },
          { name: 'Refined Sugar', safety: 'danger', type: 'sweetener' },
          { name: 'Hydrogenated Vegetable Fat', safety: 'danger', type: 'trans fat' },
          { name: 'Tartrazine (E102)', safety: 'danger', type: 'artificial color' },
          { name: 'Sodium Benzoate (E211)', safety: 'danger', type: 'preservative' },
          { name: 'Artificial Vanilla Flavor', safety: 'warning', type: 'flavoring' }
        ],
        additives: 3,
        notes: 'High concentration of trans fats, refined sugar, and synthetic additives. Avoid frequent intake.'
      }
    }
  },
  label: {
    orange_juice: {
      productName: 'Natural Orange Juice',
      scanData: {
        score: 88,
        healthGrade: 'A',
        color: COLORS.success,
        ingredients: [
          { name: 'Water', safety: 'safe', type: 'base' },
          { name: 'Orange Juice Concentrate', safety: 'safe', type: 'natural' },
          { name: 'Ascorbic Acid (Vitamin C)', safety: 'safe', type: 'vitamin' },
          { name: 'Citric Acid', safety: 'safe', type: 'acidity regulator' },
          { name: 'Natural Orange Flavor', safety: 'safe', type: 'flavor' }
        ],
        additives: 0,
        notes: 'High in Vitamin C. No added sugar or artificial sweeteners.'
      }
    },
    potato_chips: {
      productName: 'Crunchy Potato Chips',
      scanData: {
        score: 42,
        healthGrade: 'D',
        color: COLORS.danger,
        ingredients: [
          { name: 'Potatoes', safety: 'safe', type: 'base' },
          { name: 'Vegetable Oil', safety: 'warning', type: 'fat' },
          { name: 'Monosodium Glutamate (E621)', safety: 'danger', type: 'flavor enhancer' },
          { name: 'Sodium Benzoate (E211)', safety: 'danger', type: 'preservative' },
          { name: 'Salt', safety: 'warning', type: 'sodium' }
        ],
        additives: 2,
        notes: 'High in saturated fats and sodium. Contains flavor enhancers.'
      }
    },
    instant_noodles: {
      productName: 'Spicy Instant Noodles',
      scanData: {
        score: 28,
        healthGrade: 'E',
        color: COLORS.danger,
        ingredients: [
          { name: 'Wheat Flour', safety: 'safe', type: 'base' },
          { name: 'Palm Oil', safety: 'warning', type: 'fat' },
          { name: 'Tartrazine (E102)', safety: 'danger', type: 'artificial color' },
          { name: 'MSG (E621)', safety: 'danger', type: 'flavor enhancer' },
          { name: 'Potassium Carbonate', safety: 'warning', type: 'additive' },
          { name: 'Sodium Triphosphate', safety: 'warning', type: 'stabilizer' }
        ],
        additives: 4,
        notes: 'Highly processed. Contains artificial coloring agents and multiple synthetic additives.'
      }
    }
  }
};

/**
 * Service mock interface to simulate processing food barcodes and label details.
 * Later, this file will contain the actual OCR image capture calls or Barcode scanning events.
 */
export const scannerService = {
  /**
   * Process a barcode scanning input.
   * @param {string} code - Barcode numerical string.
   */
  scanBarcode: (code) => {
    return new Promise((resolve, reject) => {
      // Simulate slight network delay
      setTimeout(() => {
        const product = MOCK_PRODUCTS.barcode[code];
        if (product) {
          resolve(product);
        } else {
          // Default fallback product if scanned code isn't in mock database
          resolve({
            productName: 'Generic Scanned Product',
            scanData: {
              score: 65,
              healthGrade: 'C',
              color: COLORS.warning,
              ingredients: [
                { name: 'Main Ingredient', safety: 'safe', type: 'base' },
                { name: 'Added Sugar', safety: 'warning', type: 'sweetener' },
                { name: 'Generic Flavoring', safety: 'safe', type: 'flavor' }
              ],
              additives: 1,
              notes: 'Barcode parsed. Standard safety report loaded with moderate additive alerts.'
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
        if (product) {
          resolve(product);
        } else {
          resolve(MOCK_PRODUCTS.label.potato_chips); // Fallback
        }
      }, 500);
    });
  }
};
