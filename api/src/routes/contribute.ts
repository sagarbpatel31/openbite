import { Router } from 'express';
import { z } from 'zod';
import { contributeToPublicDataset } from '../services/supabase';
import { syncContributionToSnowflake } from '../services/snowflake';

const router = Router();

const portionItemSchema = z.object({
  label: z.string().min(1).max(200),
  portion: z.enum(['palm', 'cup', 'fist', 'thumb', 'small', 'large', 'slice', 'scoop']),
  density: z.enum(['light', 'medium', 'dense']),
  grams: z.number().positive().max(10000)
});

const nutritionSchema = z.object({
  calories: z.number().min(0).max(10000),
  protein: z.number().min(0).max(1000),
  carbs: z.number().min(0).max(1000),
  fat: z.number().min(0).max(1000),
  fiber: z.number().min(0).max(500).optional()
});

const contributeSchema = z.object({
  items: z.array(portionItemSchema).min(1),
  totals: nutritionSchema,
  timestamp: z.string().datetime()
});

router.post('/', async (req, res) => {
  try {
    const { items, totals, timestamp } = contributeSchema.parse(req.body);

    // Save to Supabase public dataset
    const success = await contributeToPublicDataset(items, totals, timestamp);

    if (success) {
      // Also sync to Snowflake for analytics (async, don't wait)
      syncContributionToSnowflake(items, totals, timestamp).catch((err: Error) => {
        console.error('Failed to sync contribution to Snowflake:', err);
        // Don't fail the request if Snowflake sync fails
      });

      res.json({
        success: true,
        message: 'Thank you for contributing to the open dataset!',
        stats: {
          itemsContributed: items.length,
          totalCalories: totals.calories
        }
      });
    } else {
      res.status(500).json({
        success: false,
        error: 'Failed to save contribution'
      });
    }

  } catch (error) {
    console.error('Error handling contribution:', error);

    if (error instanceof z.ZodError) {
      return res.status(400).json({
        success: false,
        error: 'Invalid request data',
        details: error.errors
      });
    }

    res.status(500).json({
      success: false,
      error: 'Failed to process contribution'
    });
  }
});

export default router;