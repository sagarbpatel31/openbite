import { Router } from 'express';
import { z } from 'zod';
import { gradientAIService } from '../services/gradientAI';

const router = Router();

const userProfileSchema = z.object({
  age: z.number().optional(),
  weight: z.number().optional(),
  height: z.number().optional(),
  activityLevel: z.string().optional(),
  goal: z.string().optional(),
  recentMeals: z.array(z.object({
    calories: z.number(),
    protein: z.number(),
    carbs: z.number(),
    fat: z.number(),
    foods: z.array(z.string())
  }))
});

const mealPlanSchema = z.object({
  targetCalories: z.number().min(800).max(4000),
  proteinRatio: z.number().min(0.1).max(0.4),
  carbRatio: z.number().min(0.2).max(0.6),
  fatRatio: z.number().min(0.15).max(0.4),
  restrictions: z.array(z.string()).optional(),
  preferences: z.array(z.string()).optional()
});

const trendsSchema = z.object({
  mealHistory: z.array(z.object({
    date: z.string(),
    calories: z.number(),
    protein: z.number(),
    carbs: z.number(),
    fat: z.number(),
    fiber: z.number().optional()
  })).min(1)
});

// Get personalized nutrition recommendations
router.post('/recommendations', async (req, res) => {
  try {
    const userData = userProfileSchema.parse(req.body);

    // For now, return a simple message since the full service isn't implemented
    const recommendations = "Personalized recommendations based on DigitalOcean Gradient AI will be available soon!";

    res.json({
      success: true,
      recommendations
    });
  } catch (error) {
    console.error('Error generating recommendations:', error);

    if (error instanceof z.ZodError) {
      return res.status(400).json({
        success: false,
        error: 'Invalid request data',
        details: error.errors
      });
    }

    res.status(500).json({
      success: false,
      error: 'Failed to generate recommendations'
    });
  }
});

// Generate meal plan
router.post('/meal-plan', async (req, res) => {
  try {
    const requirements = mealPlanSchema.parse(req.body);

    const mealPlan = await gradientAIService.generateMealPlan(requirements);

    res.json({
      success: true,
      mealPlan
    });
  } catch (error) {
    console.error('Error generating meal plan:', error);

    if (error instanceof z.ZodError) {
      return res.status(400).json({
        success: false,
        error: 'Invalid request data',
        details: error.errors
      });
    }

    res.status(500).json({
      success: false,
      error: 'Failed to generate meal plan'
    });
  }
});

// Analyze nutrition trends
router.post('/trends', async (req, res) => {
  try {
    const { mealHistory } = trendsSchema.parse(req.body);

    // For now, return a simple analysis since the full service isn't implemented
    const analysis = {
      insights: ["Trend analysis with DigitalOcean Gradient AI coming soon"],
      recommendations: ["Continue tracking meals for better insights"],
      trends: { calories: 'stable', protein: 'stable', balance: 'stable' }
    };

    res.json({
      success: true,
      analysis
    });
  } catch (error) {
    console.error('Error analyzing trends:', error);

    if (error instanceof z.ZodError) {
      return res.status(400).json({
        success: false,
        error: 'Invalid request data',
        details: error.errors
      });
    }

    res.status(500).json({
      success: false,
      error: 'Failed to analyze trends'
    });
  }
});

// Get AI-powered quick insights
router.post('/quick-insights', async (req, res) => {
  try {
    const { calories, protein, carbs, fat, foods } = req.body;

    // Simple validation
    if (!calories || !protein || !carbs || !fat || !foods) {
      return res.status(400).json({
        success: false,
        error: 'Missing required fields: calories, protein, carbs, fat, foods'
      });
    }

    // Generate quick insights for a single meal
    const userData = {
      recentMeals: [{
        calories,
        protein,
        carbs,
        fat,
        foods: Array.isArray(foods) ? foods : [foods]
      }]
    };

    // For now, return a simple insight since the full service isn't implemented
    const insights = "Quick nutrition insights powered by DigitalOcean Gradient AI coming soon!";

    res.json({
      success: true,
      insights
    });
  } catch (error) {
    console.error('Error generating quick insights:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to generate insights'
    });
  }
});

export default router;