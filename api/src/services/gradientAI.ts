// DigitalOcean Gradient AI - Unified AI Cloud Platform
// Provides GPU infrastructure, serverless inference, and 1-Click Models
import axios from 'axios';
import { SmartTweak } from '../types';

class DigitalOceanGradientAIService {
  private baseUrl = 'https://api.digitalocean.com/v2/apps'; // DigitalOcean API
  private gradientApiUrl = 'https://gradient.run/api'; // Gradient AI endpoint
  private accessToken = process.env.GRADIENT_ACCESS_TOKEN;
  private workspaceId = process.env.GRADIENT_WORKSPACE_ID;
  private doToken = process.env.DO_ACCESS_TOKEN; // DigitalOcean token

  async generatePersonalizedRecommendation(mealData: {
    foods: Array<{ name: string; grams: number }>;
    totals: {
      calories: number;
      protein: number;
      carbs: number;
      fat: number;
      fiber: number;
    };
  }): Promise<SmartTweak | null> {
    if (!this.accessToken || !this.workspaceId) {
      console.log('DigitalOcean Gradient AI not configured, using fallback recommendations');
      return this.getFallbackRecommendation(mealData);
    }

    try {
      // Use DigitalOcean Gradient AI for personalized nutrition recommendations
      const response = await this.callGradientModel(mealData);

      if (response) {
        return response;
      }

      // Fallback to rule-based recommendations
      return this.getFallbackRecommendation(mealData);
    } catch (error) {
      console.error('Error with DigitalOcean Gradient AI:', error);
      return this.getFallbackRecommendation(mealData);
    }
  }

  private async callGradientModel(mealData: any): Promise<SmartTweak | null> {
    try {
      // Example call to DigitalOcean Gradient AI
      // This would use their 1-Click Models or custom model deployment
      const prompt = this.buildNutritionPrompt(mealData);

      const headers = {
        'Authorization': `Bearer ${this.accessToken}`,
        'Content-Type': 'application/json'
      };

      // This is a placeholder for the actual DigitalOcean Gradient AI API call
      // In production, you'd use their specific endpoint for model inference
      console.log('🌊 Would call DigitalOcean Gradient AI with:', { prompt, workspaceId: this.workspaceId });

      // For now, return null to use fallback
      return null;
    } catch (error) {
      console.error('DigitalOcean Gradient AI API call failed:', error);
      return null;
    }
  }

  private buildNutritionPrompt(mealData: any): string {
    const { foods, totals } = mealData;

    return `
Analyze this meal and provide a personalized nutrition recommendation:

Foods consumed:
${foods.map((food: any) => `- ${food.name}: ${food.grams}g`).join('\n')}

Nutrition totals:
- Calories: ${totals.calories}
- Protein: ${totals.protein}g
- Carbs: ${totals.carbs}g
- Fat: ${totals.fat}g
- Fiber: ${totals.fiber}g

Please provide:
1. A friendly, encouraging recommendation
2. Specific nutritional adjustments with calorie/macro deltas

Format as JSON: {"text": "recommendation", "deltas": {"calories": 0, "protein": 0, "carbs": 0, "fat": 0}}
`;
  }

  private getFallbackRecommendation(mealData: {
    foods: Array<{ name: string; grams: number }>;
    totals: {
      calories: number;
      protein: number;
      carbs: number;
      fat: number;
      fiber: number;
    };
  }): SmartTweak {
    const { foods, totals } = mealData;

    // Get the food names to understand context
    const foodNames = foods.map(f => f.name.toLowerCase()).join(' ');

    // Context-aware recommendations based on actual foods consumed

    // Desserts and sweet treats
    if (this.isDessert(foodNames)) {
      return {
        text: '🍰 Enjoying a sweet treat! Consider balancing with fiber-rich fruits like berries or a handful of nuts for sustained energy.',
        deltas: { calories: 60, protein: 3, carbs: 8, fat: 2 }
      };
    }

    // High-calorie desserts (ice cream, cake, etc.)
    if (this.isHighCalorieDessert(foodNames)) {
      return {
        text: '🌟 Indulging today! Balance this treat by adding some fresh fruit or having a lighter, protein-rich meal later.',
        deltas: { calories: 40, protein: 5, carbs: 6, fat: 1 }
      };
    }

    // Breakfast foods
    if (this.isBreakfastFood(foodNames)) {
      return {
        text: '🌅 Great breakfast choice! Consider adding some berries or a glass of orange juice for extra vitamins.',
        deltas: { calories: 60, protein: 1, carbs: 15, fat: 0 }
      };
    }

    // Fried or processed foods
    if (this.isProcessedFood(foodNames)) {
      return {
        text: '🥬 Balance this meal with some leafy greens or colorful vegetables to boost your micronutrient intake!',
        deltas: { calories: 25, protein: 2, carbs: 5, fat: 0 }
      };
    }

    // Low protein meals
    if (totals.protein < 15) {
      return {
        text: '💪 Consider adding some protein like Greek yogurt, eggs, or lean meat to help you feel more satisfied.',
        deltas: { calories: 100, protein: 20, carbs: 2, fat: 2 }
      };
    }

    // Low fiber meals
    if (totals.fiber < 5) {
      return {
        text: '🌾 Boost your fiber intake for better digestion! Add some berries, beans, or whole grains to your next meal.',
        deltas: { calories: 50, protein: 2, carbs: 12, fat: 0 }
      };
    }

    // High calorie meals
    if (totals.calories > 800) {
      return {
        text: '🥗 This is a hearty meal! Consider adding more vegetables to increase nutrients while managing calories.',
        deltas: { calories: -50, protein: 2, carbs: -10, fat: 0 }
      };
    }

    // Default balanced suggestion
    return {
      text: '✨ Nice balanced meal! You could enhance it with a small portion of nuts for healthy fats and extra nutrition.',
      deltas: { calories: 80, protein: 3, carbs: 2, fat: 7 }
    };
  }

  private isDessert(foodNames: string): boolean {
    const dessertKeywords = ['ice cream', 'cake', 'cookie', 'brownie', 'donut', 'pastry', 'muffin', 'pie', 'cheesecake', 'chocolate', 'candy', 'sweet'];
    return dessertKeywords.some(keyword => foodNames.includes(keyword));
  }

  private isHighCalorieDessert(foodNames: string): boolean {
    const highCalDesserts = ['ice cream', 'cheesecake', 'chocolate cake', 'brownie', 'donut', 'croissant'];
    return highCalDesserts.some(keyword => foodNames.includes(keyword));
  }

  private isBreakfastFood(foodNames: string): boolean {
    const breakfastKeywords = ['toast', 'pancake', 'waffle', 'cereal', 'oatmeal', 'bagel', 'breakfast', 'french toast'];
    return breakfastKeywords.some(keyword => foodNames.includes(keyword));
  }

  private isProcessedFood(foodNames: string): boolean {
    const processedKeywords = ['pizza', 'burger', 'fries', 'chips', 'hot dog', 'sandwich', 'fried', 'taco'];
    return processedKeywords.some(keyword => foodNames.includes(keyword));
  }

  async generateMealPlan(requirements: {
    targetCalories: number;
    proteinRatio: number;
    carbRatio: number;
    fatRatio: number;
    restrictions?: string[];
    preferences?: string[];
  }): Promise<{
    breakfast: string;
    lunch: string;
    dinner: string;
    snacks: string[];
  }> {
    // Simple meal plan generation
    const calories = requirements.targetCalories;

    return {
      breakfast: `Oatmeal with berries and nuts (~${Math.round(calories * 0.25)} calories)`,
      lunch: `Grilled chicken salad with mixed vegetables (~${Math.round(calories * 0.35)} calories)`,
      dinner: `Baked salmon with quinoa and roasted vegetables (~${Math.round(calories * 0.3)} calories)`,
      snacks: [
        `Greek yogurt with fruit (~${Math.round(calories * 0.05)} calories)`,
        `Handful of mixed nuts (~${Math.round(calories * 0.05)} calories)`
      ]
    };
  }
}

export const gradientAIService = new DigitalOceanGradientAIService();

// Export the function that the routes expect
export async function generatePersonalizedRecommendation(mealData: {
  foods: Array<{ name: string; grams: number }>;
  totals: {
    calories: number;
    protein: number;
    carbs: number;
    fat: number;
    fiber: number;
  };
}): Promise<SmartTweak | null> {
  return gradientAIService.generatePersonalizedRecommendation(mealData);
}