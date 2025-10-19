import { Router } from 'express';
import { z } from 'zod';
import { detectFoods } from '../services/gemini';

const router = Router();

const analyzeSchema = z.object({
  imageUrl: z.string().url('Invalid image URL')
});

router.post('/', async (req, res) => {
  try {
    const { imageUrl } = analyzeSchema.parse(req.body);

    const candidates = await detectFoods(imageUrl);

    res.json({ candidates });
  } catch (error) {
    console.error('Error analyzing image:', error);

    if (error instanceof z.ZodError) {
      return res.status(400).json({
        error: 'Invalid request data',
        details: error.errors
      });
    }

    res.status(500).json({
      error: 'Failed to analyze image'
    });
  }
});

export default router;