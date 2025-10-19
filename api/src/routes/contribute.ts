import { Router } from 'express';
import { z } from 'zod';
import { contributeToPublicDataset } from '../services/supabase';
import { syncContributionToSnowflake } from '../services/snowflake';

const router = Router();

const portionItemSchema = z.object({
  label: z.string().min(1),
  portion: z.enum(['palm', 'cup', 'fist', 'thumb', 'small', 'large', 'slice']),
  density: z.enum(['light', 'medium', 'dense']),
  grams: z.number().positive()
});

const nutritionSchema = z.object({
  calories: z.number(),
  protein: z.number(),
  carbs: z.number(),
  fat: z.number(),
  fiber: z.number().optional()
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