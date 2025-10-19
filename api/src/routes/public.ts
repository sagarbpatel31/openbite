import { Router } from 'express';
import { getPublicStats } from '../services/supabase';

const router = Router();

router.get('/stats', async (req, res) => {
  try {
    const stats = await getPublicStats();
    res.json(stats);
  } catch (error) {
    console.error('Error fetching public stats:', error);
    res.status(500).json({
      error: 'Failed to fetch public statistics'
    });
  }
});

export default router;