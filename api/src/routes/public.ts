import { Router } from 'express';
import { getPublicStats, getSupabaseClient } from '../services/supabase';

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

// Get all meals with details for browsing
router.get('/meals', async (req, res) => {
  try {
    const { data: meals, error } = await getSupabaseClient()
      .from('meal_items_public')
      .select(`
        id,
        created_at,
        total_calories,
        total_protein,
        total_carbs,
        total_fat,
        total_fiber,
        item_count,
        meal_item_details_public(
          food_label,
          portion_type,
          grams
        )
      `)
      .order('created_at', { ascending: false })
      .limit(50);

    if (error) {
      throw error;
    }

    res.json(meals || []);
  } catch (error) {
    console.error('Error fetching public meals:', error);
    res.status(500).json({
      error: 'Failed to fetch public meals'
    });
  }
});

// Get specific meal details
router.get('/meals/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const { data: meal, error } = await getSupabaseClient()
      .from('meal_items_public')
      .select(`
        id,
        created_at,
        total_calories,
        total_protein,
        total_carbs,
        total_fat,
        total_fiber,
        item_count,
        meal_item_details_public(
          food_label,
          portion_type,
          grams
        )
      `)
      .eq('id', id)
      .single();

    if (error) {
      throw error;
    }

    res.json(meal);
  } catch (error) {
    console.error('Error fetching meal details:', error);
    res.status(500).json({
      error: 'Failed to fetch meal details'
    });
  }
});

// Admin endpoint to clear test data
router.delete('/admin/clear-test-data', async (req, res) => {
  try {
    const adminKey = req.headers['x-admin-key'];
    if (adminKey !== 'openbite-admin-2025') {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    // Delete test items first (due to foreign key constraints)
    const { error: itemsError } = await getSupabaseClient()
      .from('meal_item_details_public')
      .delete()
      .ilike('food_label', '%test%');

    if (itemsError) {
      console.error('Error deleting test items:', itemsError);
    }

    // Delete test meals
    const { error: mealsError } = await getSupabaseClient()
      .from('meal_items_public')
      .delete()
      .lt('total_calories', 50); // Remove very low calorie test entries

    if (mealsError) {
      console.error('Error deleting test meals:', mealsError);
    }

    res.json({
      success: true,
      message: 'Test data cleared successfully'
    });
  } catch (error) {
    console.error('Error clearing test data:', error);
    res.status(500).json({
      error: 'Failed to clear test data'
    });
  }
});

// Admin endpoint to delete specific meal
router.delete('/admin/meals/:id', async (req, res) => {
  try {
    const adminKey = req.headers['x-admin-key'];
    if (adminKey !== 'openbite-admin-2025') {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const { id } = req.params;

    // Delete meal items first (due to foreign key constraints)
    const { error: itemsError } = await getSupabaseClient()
      .from('meal_item_details_public')
      .delete()
      .eq('meal_id', id);

    if (itemsError) {
      console.error('Error deleting meal items:', itemsError);
      return res.status(500).json({ error: 'Failed to delete meal items' });
    }

    // Delete the meal
    const { error: mealError } = await getSupabaseClient()
      .from('meal_items_public')
      .delete()
      .eq('id', id);

    if (mealError) {
      console.error('Error deleting meal:', mealError);
      return res.status(500).json({ error: 'Failed to delete meal' });
    }

    res.json({
      success: true,
      message: 'Meal deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting meal:', error);
    res.status(500).json({
      error: 'Failed to delete meal'
    });
  }
});

// Admin endpoint to clear all data
router.delete('/admin/clear-all-data', async (req, res) => {
  try {
    const adminKey = req.headers['x-admin-key'];
    if (adminKey !== 'openbite-admin-2025') {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    // Delete all meal items first (due to foreign key constraints)
    const { error: itemsError } = await getSupabaseClient()
      .from('meal_item_details_public')
      .delete()
      .neq('id', '00000000-0000-0000-0000-000000000000'); // Delete all

    if (itemsError) {
      console.error('Error deleting all meal items:', itemsError);
    }

    // Delete all meals
    const { error: mealsError } = await getSupabaseClient()
      .from('meal_items_public')
      .delete()
      .neq('id', '00000000-0000-0000-0000-000000000000'); // Delete all

    if (mealsError) {
      console.error('Error deleting all meals:', mealsError);
    }

    res.json({
      success: true,
      message: 'All data cleared successfully'
    });
  } catch (error) {
    console.error('Error clearing all data:', error);
    res.status(500).json({
      error: 'Failed to clear all data'
    });
  }
});

// Admin endpoint to clear cache data from USDA lookup table
router.delete('/admin/clear-cache', async (req, res) => {
  try {
    const adminKey = req.headers['x-admin-key'];
    if (adminKey !== 'openbite-admin-2025') {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    // Clear the food cache table
    const { error: cacheError } = await getSupabaseClient()
      .from('food_cache')
      .delete()
      .neq('id', '00000000-0000-0000-0000-000000000000'); // Delete all

    if (cacheError) {
      console.error('Error clearing cache:', cacheError);
      return res.status(500).json({ error: 'Failed to clear cache' });
    }

    res.json({
      success: true,
      message: 'Cache cleared successfully'
    });
  } catch (error) {
    console.error('Error clearing cache:', error);
    res.status(500).json({
      error: 'Failed to clear cache'
    });
  }
});

export default router;