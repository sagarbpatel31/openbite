import { Router } from 'express';
import { z } from 'zod';
import { lookupFood, getPortionGrams } from '../services/usda';
import { getFoodFromCache, addFoodToCache } from '../services/supabase';
import { generateTweakText } from '../services/gemini';
import { generatePersonalizedRecommendation } from '../services/gradientAI';
import { NutritionData, SmartTweak } from '../types';

const router = Router();

const portionItemSchema = z.object({
  label: z.string().min(1),
  portion: z.enum(['palm', 'cup', 'fist', 'thumb', 'small', 'large', 'slice', 'scoop']),
  density: z.enum(['light', 'medium', 'dense']),
  grams: z.number().positive()
});

const totalsSchema = z.object({
  items: z.array(portionItemSchema).min(1)
});

router.post('/', async (req, res) => {
  try {
    const { items } = totalsSchema.parse(req.body);

    const breakdown = [];
    let totalCalories = 0;
    let totalProtein = 0;
    let totalCarbs = 0;
    let totalFat = 0;
    let totalFiber = 0;

    // Calculate nutrition for each item
    for (const item of items) {
      let nutrition: NutritionData | null = null;

      // Try to get from cache first
      const cachedFood = await getFoodFromCache(item.label);
      if (cachedFood) {
        const scaleFactor = item.grams / 100;
        nutrition = {
          calories: cachedFood.calories_per_100g * scaleFactor,
          protein: cachedFood.protein_per_100g * scaleFactor,
          carbs: cachedFood.carbs_per_100g * scaleFactor,
          fat: cachedFood.fat_per_100g * scaleFactor,
          fiber: cachedFood.fiber_per_100g ? cachedFood.fiber_per_100g * scaleFactor : undefined
        };
      } else {
        // Lookup from USDA
        const usdaNutrition = await lookupFood(item.label);
        if (usdaNutrition) {
          const scaleFactor = item.grams / 100;
          nutrition = {
            calories: usdaNutrition.calories * scaleFactor,
            protein: usdaNutrition.protein * scaleFactor,
            carbs: usdaNutrition.carbs * scaleFactor,
            fat: usdaNutrition.fat * scaleFactor,
            fiber: usdaNutrition.fiber ? usdaNutrition.fiber * scaleFactor : undefined
          };

          // Cache the result for future use
          await addFoodToCache({
            label: item.label,
            fdc_id: 0, // We don't have FDC ID from our lookup
            calories_per_100g: usdaNutrition.calories,
            protein_per_100g: usdaNutrition.protein,
            carbs_per_100g: usdaNutrition.carbs,
            fat_per_100g: usdaNutrition.fat,
            fiber_per_100g: usdaNutrition.fiber,
            density_class: item.density
          });
        }
      }

      if (!nutrition) {
        // Fallback default values
        nutrition = {
          calories: 50,
          protein: 2,
          carbs: 8,
          fat: 1
        };
      }

      breakdown.push({
        label: item.label,
        grams: item.grams,
        nutrition
      });

      totalCalories += nutrition.calories;
      totalProtein += nutrition.protein;
      totalCarbs += nutrition.carbs;
      totalFat += nutrition.fat;
      if (nutrition.fiber) totalFiber += nutrition.fiber;
    }

    const totals: NutritionData = {
      calories: Math.round(totalCalories),
      protein: Math.round(totalProtein * 10) / 10,
      carbs: Math.round(totalCarbs * 10) / 10,
      fat: Math.round(totalFat * 10) / 10,
      fiber: Math.round(totalFiber * 10) / 10
    };

    // Generate a smart tweak
    const tweak = await generateSmartTweak(items, totals);

    res.json({
      totals,
      breakdown,
      tweak
    });

  } catch (error) {
    console.error('Error calculating totals:', error);

    if (error instanceof z.ZodError) {
      return res.status(400).json({
        error: 'Invalid request data',
        details: error.errors
      });
    }

    res.status(500).json({
      error: 'Failed to calculate nutrition totals'
    });
  }
});

async function generateSmartTweak(items: any[], totals: NutritionData): Promise<SmartTweak> {
  try {
    // Try Gradient AI for personalized recommendation first
    const mealData = {
      foods: items.map(item => ({ name: item.label, grams: item.grams })),
      totals: {
        calories: totals.calories,
        protein: totals.protein,
        carbs: totals.carbs,
        fat: totals.fat,
        fiber: totals.fiber || 0
      }
    };

    const gradientRecommendation = await generatePersonalizedRecommendation(mealData);
    if (gradientRecommendation) {
      return gradientRecommendation;
    }

    // Fallback to rule-based tweaks
    let rawTweak = '';
    let deltas = { calories: 0, protein: 0, carbs: 0, fat: 0 };

    if (totals.calories > 600) {
      // High calorie meal
      const carbyItem = items.find(item =>
        item.label.toLowerCase().includes('rice') ||
        item.label.toLowerCase().includes('pasta') ||
        item.label.toLowerCase().includes('bread')
      );

      if (carbyItem) {
        rawTweak = `Replace half the ${carbyItem.label} with leafy greens`;
        deltas = { calories: -100, protein: 1, carbs: -20, fat: 0 };
      } else {
        rawTweak = 'Add a side of steamed vegetables to increase fiber';
        deltas = { calories: 25, protein: 2, carbs: 5, fat: 0 };
      }
    } else if (totals.protein < 20) {
      // Low protein
      rawTweak = 'Add a palm-sized portion of lean protein';
      deltas = { calories: 120, protein: 25, carbs: 0, fat: 3 };
    } else if (totals.fat > 30) {
      // High fat
      rawTweak = 'Use cooking spray instead of oil to reduce fat';
      deltas = { calories: -80, protein: 0, carbs: 0, fat: -10 };
    } else {
      // Default positive tweak
      rawTweak = 'Great balance! Consider adding some nuts for healthy fats';
      deltas = { calories: 80, protein: 3, carbs: 2, fat: 7 };
    }

    // Use Gemini to make it sound better
    const friendlyText = await generateTweakText(rawTweak);

    return {
      text: friendlyText,
      deltas
    };
  } catch (error) {
    console.error('Error generating tweak:', error);
    return {
      text: 'Looking good! Keep up the balanced eating.',
      deltas: { calories: 0, protein: 0, carbs: 0, fat: 0 }
    };
  }
}

export default router;