import { createClient } from '@supabase/supabase-js';
import { FoodCacheEntry, PortionItem, NutritionData } from '../types';

// Create Supabase client with runtime configuration
export function getSupabaseClient() {
  const supabaseUrl = process.env.SUPABASE_URL || 'https://placeholder.supabase.co';
  const supabaseKey = process.env.SUPABASE_SERVICE_KEY || 'placeholder-key';
  return createClient(supabaseUrl, supabaseKey);
}

// Check if Supabase is properly configured (function to evaluate at runtime)
function isSupabaseConfigured(): boolean {
  return !!(process.env.SUPABASE_URL &&
    process.env.SUPABASE_SERVICE_KEY &&
    process.env.SUPABASE_URL !== 'https://placeholder.supabase.co' &&
    process.env.SUPABASE_SERVICE_KEY !== 'placeholder-key');
}

export async function getFoodFromCache(label: string): Promise<FoodCacheEntry | null> {
  if (!isSupabaseConfigured()) {
    console.log('Supabase not configured, skipping cache lookup');
    return null;
  }

  try {
    const { data, error } = await getSupabaseClient()
      .from('foods_cache')
      .select('*')
      .ilike('label', `%${label}%`)
      .limit(1)
      .single();

    if (error) {
      console.log(`No cached food found for "${label}"`);
      return null;
    }

    return data;
  } catch (error) {
    console.error('Error fetching from foods cache:', error);
    return null;
  }
}

export async function addFoodToCache(food: FoodCacheEntry): Promise<void> {
  if (!isSupabaseConfigured()) {
    console.log('Supabase not configured, skipping cache storage');
    return;
  }

  try {
    const { error } = await getSupabaseClient()
      .from('foods_cache')
      .upsert(food, { onConflict: 'label' });

    if (error) {
      console.error('Error adding food to cache:', error);
    }
  } catch (error) {
    console.error('Error adding food to cache:', error);
  }
}

export async function contributeToPublicDataset(
  items: PortionItem[],
  totals: NutritionData,
  timestamp: string
): Promise<boolean> {
  if (!isSupabaseConfigured()) {
    console.log('Supabase not configured, skipping dataset contribution');
    return false;
  }

  try {
    const mealData = {
      timestamp,
      total_calories: totals.calories,
      total_protein: totals.protein,
      total_carbs: totals.carbs,
      total_fat: totals.fat,
      total_fiber: totals.fiber,
      item_count: items.length
    };

    // Insert meal record
    const { data: meal, error: mealError } = await getSupabaseClient()
      .from('meal_items_public')
      .insert(mealData)
      .select('id')
      .single();

    if (mealError) {
      console.error('Error inserting meal:', mealError);
      return false;
    }

    // Insert individual items
    const itemsData = items.map(item => ({
      meal_id: meal.id,
      food_label: item.label,
      portion_type: item.portion,
      grams: item.grams
    }));

    const { error: itemsError } = await getSupabaseClient()
      .from('meal_item_details_public')
      .insert(itemsData);

    if (itemsError) {
      console.error('Error inserting meal items:', itemsError);
      return false;
    }

    return true;
  } catch (error) {
    console.error('Error contributing to public dataset:', error);
    return false;
  }
}

export async function getPublicStats() {
  if (!isSupabaseConfigured()) {
    console.log('Supabase not configured, returning mock stats');
    return {
      totalItems: 0,
      uniqueFoodCount: 0,
      topLabels: [],
      calorieDistribution: []
    };
  }

  try {
    // Get total meals count
    const { count: totalItems } = await getSupabaseClient()
      .from('meal_items_public')
      .select('*', { count: 'exact', head: true });

    // Get all food labels to count unique foods and top labels
    const { data: allLabels } = await getSupabaseClient()
      .from('meal_item_details_public')
      .select('food_label');

    // Count food labels and get unique count
    const labelCounts = allLabels?.reduce((acc, item) => {
      acc[item.food_label] = (acc[item.food_label] || 0) + 1;
      return acc;
    }, {} as Record<string, number>) || {};

    const uniqueFoodCount = Object.keys(labelCounts).length;

    const topLabelsList = Object.entries(labelCounts)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 15)
      .map(([label, count]) => ({
        label: label.charAt(0).toUpperCase() + label.slice(1).toLowerCase(),
        count
      }));

    // Get calorie distribution with better labels
    const { data: calorieData } = await getSupabaseClient()
      .from('meal_items_public')
      .select('total_calories')
      .not('total_calories', 'is', null);

    const calorieRanges = [
      { range: '200-400 cal', min: 200, max: 400 },
      { range: '400-600 cal', min: 400, max: 600 },
      { range: '600+ cal', min: 600, max: Infinity }
    ];

    const calorieDistribution = calorieRanges.map(range => ({
      range: range.range,
      count: calorieData?.filter(item =>
        item.total_calories >= range.min &&
        (range.max === Infinity ? true : item.total_calories < range.max)
      ).length || 0
    }));

    return {
      totalItems: totalItems || 0,
      uniqueFoodCount,
      topLabels: topLabelsList,
      calorieDistribution
    };
  } catch (error) {
    console.error('Error fetching public stats:', error);
    return {
      totalItems: 0,
      uniqueFoodCount: 0,
      topLabels: [],
      calorieDistribution: []
    };
  }
}