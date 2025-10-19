import express from 'express';
import { z } from 'zod';
import { saveUserMeal, getUserMeals, getUserMealById, updateUserMeal, deleteUserMeal, getUserFavoriteFoods, getNutritionTrends } from '../services/userMeals';
import { SaveMealRequest } from '../types';

const router = express.Router();

// Middleware to extract user ID from Auth0 token
const extractUserId = (req: express.Request, res: express.Response, next: express.NextFunction) => {
  // For now, we'll get the user ID from the Authorization header
  // In a real app, you'd validate the JWT token here
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'No valid authorization token provided' });
  }

  // Extract user ID from token (simplified for demo)
  // In production, you'd decode and validate the JWT
  try {
    const token = authHeader.substring(7);
    // For demo purposes, we'll assume the token is the user ID
    // In real implementation, decode JWT and extract sub claim
    req.userId = token;
    next();
  } catch (error) {
    res.status(401).json({ error: 'Invalid token' });
  }
};

// Validation schemas
const SaveMealSchema = z.object({
  items: z.array(z.object({
    label: z.string(),
    portion: z.string(),
    grams: z.number().positive()
  })),
  totals: z.object({
    calories: z.number(),
    protein: z.number(),
    carbs: z.number(),
    fat: z.number(),
    fiber: z.number().optional()
  }),
  meal_date: z.string(),
  meal_type: z.enum(['breakfast', 'lunch', 'dinner', 'snack']),
  notes: z.string().optional(),
  image_url: z.string().optional()
});

const UpdateMealSchema = SaveMealSchema.partial();

// POST /meals - Save a new meal
router.post('/', extractUserId, async (req, res) => {
  try {
    const validatedData = SaveMealSchema.parse(req.body);
    const meal = await saveUserMeal(req.userId!, validatedData as SaveMealRequest);

    res.json({
      success: true,
      meal,
      message: 'Meal saved successfully!'
    });
  } catch (error) {
    console.error('Error saving meal:', error);

    if (error instanceof z.ZodError) {
      return res.status(400).json({
        success: false,
        error: 'Invalid request data',
        details: error.errors
      });
    }

    res.status(500).json({
      success: false,
      error: 'Failed to save meal'
    });
  }
});

// GET /meals - Get user's meal history
router.get('/', extractUserId, async (req, res) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const startDate = req.query.startDate as string;
    const endDate = req.query.endDate as string;

    const history = await getUserMeals(req.userId!, page, limit, startDate, endDate);

    res.json({
      success: true,
      ...history
    });
  } catch (error) {
    console.error('Error fetching meals:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch meals'
    });
  }
});

// GET /meals/favorites - Get user's favorite foods
router.get('/favorites', extractUserId, async (req, res) => {
  try {
    const limit = parseInt(req.query.limit as string) || 20;
    const favorites = await getUserFavoriteFoods(req.userId!, limit);

    res.json({
      success: true,
      favorites
    });
  } catch (error) {
    console.error('Error fetching favorites:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch favorite foods'
    });
  }
});

// GET /meals/trends - Get nutrition trends
router.get('/trends', extractUserId, async (req, res) => {
  try {
    const days = parseInt(req.query.days as string) || 30;
    const trends = await getNutritionTrends(req.userId!, days);

    res.json({
      success: true,
      trends
    });
  } catch (error) {
    console.error('Error fetching trends:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch nutrition trends'
    });
  }
});

// GET /meals/:id - Get specific meal
router.get('/:id', extractUserId, async (req, res) => {
  try {
    const meal = await getUserMealById(req.userId!, req.params.id);

    if (!meal) {
      return res.status(404).json({
        success: false,
        error: 'Meal not found'
      });
    }

    res.json({
      success: true,
      meal
    });
  } catch (error) {
    console.error('Error fetching meal:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch meal'
    });
  }
});

// PUT /meals/:id - Update meal
router.put('/:id', extractUserId, async (req, res) => {
  try {
    const validatedData = UpdateMealSchema.parse(req.body);
    const meal = await updateUserMeal(req.userId!, req.params.id, validatedData);

    res.json({
      success: true,
      meal,
      message: 'Meal updated successfully!'
    });
  } catch (error) {
    console.error('Error updating meal:', error);

    if (error instanceof z.ZodError) {
      return res.status(400).json({
        success: false,
        error: 'Invalid request data',
        details: error.errors
      });
    }

    res.status(500).json({
      success: false,
      error: 'Failed to update meal'
    });
  }
});

// DELETE /meals/:id - Delete meal
router.delete('/:id', extractUserId, async (req, res) => {
  try {
    await deleteUserMeal(req.userId!, req.params.id);

    res.json({
      success: true,
      message: 'Meal deleted successfully!'
    });
  } catch (error) {
    console.error('Error deleting meal:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to delete meal'
    });
  }
});

// Extend Express Request type to include userId
declare global {
  namespace Express {
    interface Request {
      userId?: string;
    }
  }
}

export default router;