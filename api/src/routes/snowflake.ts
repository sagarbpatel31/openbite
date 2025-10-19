import { Router } from 'express';
import { snowflakeService } from '../services/snowflake';

const router = Router();

// Admin endpoint to sync data to Snowflake
router.post('/sync', async (req, res) => {
  try {
    const result = await snowflakeService.syncPublicMeals();
    res.json({
      success: true,
      message: `Synced ${result.synced} meals to Snowflake`,
      details: result
    });
  } catch (error) {
    console.error('Error syncing to Snowflake:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to sync data to Snowflake'
    });
  }
});

// Get advanced analytics from Snowflake
router.get('/insights', async (req, res) => {
  try {
    const insights = await snowflakeService.getInsights();
    res.json({
      success: true,
      data: insights
    });
  } catch (error) {
    console.error('Error getting Snowflake insights:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to get insights from Snowflake'
    });
  }
});

// Health check for Snowflake connection
router.get('/health', async (req, res) => {
  try {
    await snowflakeService.connect();
    await snowflakeService.disconnect();
    res.json({
      success: true,
      message: 'Snowflake connection healthy'
    });
  } catch (error) {
    console.error('Snowflake health check failed:', error);
    res.status(500).json({
      success: false,
      error: 'Snowflake connection failed'
    });
  }
});

export default router;