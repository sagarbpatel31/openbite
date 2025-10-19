import { NutritionData, FoodCacheEntry } from '../types';

const USDA_BASE_URL = 'https://api.nal.usda.gov/fdc/v1';

// In-memory cache to reduce API calls
const nutritionCache = new Map<string, NutritionData>();

export async function lookupFood(label: string): Promise<NutritionData | null> {
  try {
    // Check cache first
    const cacheKey = label.toLowerCase().trim();
    if (nutritionCache.has(cacheKey)) {
      console.log(`Cache hit for "${label}"`);
      return nutritionCache.get(cacheKey)!;
    }

    // Try multiple search strategies
    const searchResults = await searchFoodWithFallbacks(label);

    if (!searchResults || searchResults.length === 0) {
      console.log(`No USDA results for "${label}"`);
      return getFallbackNutrition(label);
    }

    // Get the best match
    const bestMatch = findBestMatch(label, searchResults);

    // Get detailed nutrition info
    const nutrition = await getFoodDetails(bestMatch.fdcId);

    if (nutrition) {
      // Cache the result
      nutritionCache.set(cacheKey, nutrition);
      console.log(`USDA lookup successful for "${label}"`);
      return nutrition;
    }

    return getFallbackNutrition(label);

  } catch (error) {
    console.error(`Error looking up food "${label}":`, error);
    return getFallbackNutrition(label);
  }
}

async function searchFoodWithFallbacks(label: string): Promise<any[]> {
  const searches = [
    // Primary search - exact query
    label,
    // Simplified search - remove common words
    simplifyFoodName(label),
    // Generic search - extract main food type
    extractMainFood(label)
  ];

  for (const query of searches) {
    if (!query) continue;

    try {
      const searchUrl = `${USDA_BASE_URL}/foods/search?query=${encodeURIComponent(query)}&dataType=Foundation,SR%20Legacy&pageSize=10&api_key=${process.env.USDA_API_KEY}`;

      const response = await fetch(searchUrl);

      if (!response.ok) {
        if (response.status === 429) {
          // Rate limited, wait and retry once
          await new Promise(resolve => setTimeout(resolve, 1000));
          continue;
        }
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const data: any = await response.json();

      if (data.foods && data.foods.length > 0) {
        console.log(`USDA search found ${data.foods.length} results for "${query}"`);
        return data.foods;
      }
    } catch (error) {
      console.error(`USDA search failed for "${query}":`, error);
      continue;
    }
  }

  return [];
}

function findBestMatch(originalLabel: string, foods: any[]): any {
  // Score foods based on name similarity
  const scoredFoods = foods.map(food => ({
    ...food,
    score: calculateSimilarity(originalLabel.toLowerCase(), food.description.toLowerCase())
  }));

  // Sort by score and prefer Foundation data over SR Legacy
  scoredFoods.sort((a, b) => {
    if (Math.abs(a.score - b.score) < 0.1) {
      // If scores are similar, prefer Foundation data
      if (a.dataType === 'Foundation' && b.dataType !== 'Foundation') return -1;
      if (b.dataType === 'Foundation' && a.dataType !== 'Foundation') return 1;
    }
    return b.score - a.score;
  });

  return scoredFoods[0];
}

function calculateSimilarity(str1: string, str2: string): number {
  // Simple word overlap scoring
  const words1 = str1.split(/\s+/).filter(w => w.length > 2);
  const words2 = str2.split(/\s+/).filter(w => w.length > 2);

  let matches = 0;
  for (const word1 of words1) {
    if (words2.some(word2 => word2.includes(word1) || word1.includes(word2))) {
      matches++;
    }
  }

  return matches / Math.max(words1.length, words2.length);
}

function simplifyFoodName(label: string): string {
  return label
    .toLowerCase()
    .replace(/\b(grilled|baked|fried|steamed|roasted|boiled|raw)\b/g, '')
    .replace(/\b(fresh|frozen|dried|canned)\b/g, '')
    .replace(/\b(organic|free-range|grass-fed)\b/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function extractMainFood(label: string): string {
  const mainFoods = [
    'chicken', 'beef', 'pork', 'fish', 'salmon', 'tuna', 'egg',
    'rice', 'pasta', 'bread', 'potato', 'quinoa',
    'broccoli', 'spinach', 'carrot', 'tomato', 'apple', 'banana',
    'cheese', 'yogurt', 'milk', 'beans', 'nuts'
  ];

  const words = label.toLowerCase().split(/\s+/);
  for (const word of words) {
    const found = mainFoods.find(food => word.includes(food) || food.includes(word));
    if (found) return found;
  }

  return words[0] || label;
}

async function getFoodDetails(fdcId: number): Promise<NutritionData | null> {
  try {
    const detailUrl = `${USDA_BASE_URL}/food/${fdcId}?api_key=${process.env.USDA_API_KEY}`;
    const response = await fetch(detailUrl);

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }

    const data: any = await response.json();

    // Extract key nutrients per 100g
    const nutrients = data.foodNutrients || data.nutrients || [];

    const nutrition: NutritionData = {
      calories: findNutrient(nutrients, ['Energy', 'energy', 'ENERGY']) || 0,
      protein: findNutrient(nutrients, ['Protein', 'protein', 'PROTEIN']) || 0,
      carbs: findNutrient(nutrients, ['Carbohydrate, by difference', 'Total carbohydrate', 'Carbohydrate', 'carbohydrate', 'CARBOHYDRATE', 'TOTAL CARBOHYDRATE']) || 0,
      fat: findNutrient(nutrients, ['Total lipid', 'fat', 'Fat', 'TOTAL LIPID', 'FAT']) || 0,
      fiber: findNutrient(nutrients, ['Fiber', 'dietary fiber', 'FIBER', 'DIETARY FIBER', 'Total dietary fiber']) || 0,
    };

    return nutrition;
  } catch (error) {
    console.error(`Error getting food details for FDC ID ${fdcId}:`, error);
    return null;
  }
}

function getFallbackNutrition(label: string): NutritionData {
  // Provide reasonable estimates based on food type
  const foodType = detectFoodType(label.toLowerCase());

  const fallbacks = {
    protein: { calories: 165, protein: 31, carbs: 0, fat: 3.6, fiber: 0 },
    carb: { calories: 130, protein: 2.7, carbs: 28, fat: 0.3, fiber: 0.4 },
    vegetable: { calories: 25, protein: 2, carbs: 5, fat: 0.2, fiber: 2.5 },
    fruit: { calories: 52, protein: 0.3, carbs: 14, fat: 0.2, fiber: 2.4 },
    fat: { calories: 884, protein: 0, carbs: 0, fat: 100, fiber: 0 },
    dairy: { calories: 42, protein: 3.4, carbs: 5, fat: 1, fiber: 0 },
    dessert: { calories: 321, protein: 5.5, carbs: 25.5, fat: 22.9, fiber: 0.8 }, // Cheesecake values
    mixed: { calories: 150, protein: 8, carbs: 15, fat: 6, fiber: 2 }
  };

  console.log(`Using fallback nutrition for "${label}" (detected as ${foodType})`);
  return fallbacks[foodType];
}

function detectFoodType(label: string): 'protein' | 'carb' | 'vegetable' | 'fruit' | 'fat' | 'dairy' | 'dessert' | 'mixed' {
  const proteinWords = ['chicken', 'beef', 'pork', 'fish', 'salmon', 'tuna', 'egg', 'tofu'];
  const carbWords = ['rice', 'pasta', 'bread', 'potato', 'quinoa', 'oats'];
  const vegetableWords = ['broccoli', 'spinach', 'carrot', 'tomato', 'lettuce', 'pepper'];
  const fruitWords = ['apple', 'banana', 'orange', 'berry', 'grape', 'avocado'];
  const fatWords = ['oil', 'butter', 'nuts', 'seeds'];
  const dairyWords = ['milk', 'cheese', 'yogurt'];
  const dessertWords = ['cake', 'cookie', 'pie', 'ice cream', 'donut', 'brownie', 'cheesecake'];

  if (proteinWords.some(w => label.includes(w))) return 'protein';
  if (carbWords.some(w => label.includes(w))) return 'carb';
  if (vegetableWords.some(w => label.includes(w))) return 'vegetable';
  if (fruitWords.some(w => label.includes(w))) return 'fruit';
  if (fatWords.some(w => label.includes(w))) return 'fat';
  if (dairyWords.some(w => label.includes(w))) return 'dairy';
  if (dessertWords.some(w => label.includes(w))) return 'dessert';

  return 'mixed';
}

function findNutrient(nutrients: any[], names: string[]): number | undefined {
  for (const name of names) {
    const nutrient = nutrients.find(n => {
      const nutrientName = n.nutrient?.name || n.nutrientName || n.name || '';
      return nutrientName.toLowerCase().includes(name.toLowerCase());
    });

    if (nutrient) {
      const value = nutrient.amount || nutrient.value || nutrient.nutrient?.value;
      if (typeof value === 'number' && value >= 0) { // Allow 0 values for legitimate cases
        return value;
      }
    }
  }

  return undefined;
}

// Portion size mappings (in grams)
export const PORTION_SIZES = {
  palm: {
    light: 80,   // e.g., leafy greens
    medium: 120, // e.g., chicken breast
    dense: 150   // e.g., nuts, cheese
  },
  cup: {
    light: 60,   // e.g., berries
    medium: 150, // e.g., rice, pasta
    dense: 200   // e.g., granola
  },
  fist: {
    light: 100,  // e.g., salad
    medium: 150, // e.g., vegetables
    dense: 200   // e.g., potatoes
  },
  thumb: {
    light: 15,   // e.g., oil spray
    medium: 18,  // e.g., peanut butter
    dense: 25    // e.g., nuts
  }
} as const;

export function getPortionGrams(portion: string, densityClass: 'light' | 'medium' | 'dense' = 'medium'): number {
  const portionMap = PORTION_SIZES[portion as keyof typeof PORTION_SIZES];
  if (!portionMap) {
    console.warn(`Unknown portion size: ${portion}`);
    return 100; // Default fallback
  }

  return portionMap[densityClass];
}