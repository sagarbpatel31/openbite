import { getSupabaseClient } from './supabase';
import { UserMeal, UserMealItem, UserFavoriteFood, SaveMealRequest, UserHistoryResponse, NutritionTrends, PortionItem, NutritionData } from '../types';

export async function saveUserMeal(userId: string, mealData: SaveMealRequest): Promise<UserMeal> {
  const supabase = getSupabaseClient();

  // Create the meal record
  const mealRecord = {
    user_id: userId,
    meal_date: mealData.meal_date,
    meal_type: mealData.meal_type,
    total_calories: mealData.totals.calories,
    total_protein: mealData.totals.protein,
    total_carbs: mealData.totals.carbs,
    total_fat: mealData.totals.fat,
    total_fiber: mealData.totals.fiber,
    notes: mealData.notes,
    image_url: mealData.image_url
  };

  const { data: meal, error: mealError } = await supabase
    .from('user_meals')
    .insert(mealRecord)
    .select()
    .single();

  if (mealError) {
    throw new Error(`Failed to save meal: ${mealError.message}`);
  }

  // Create meal item records
  const itemRecords = mealData.items.map(item => ({
    meal_id: meal.id,
    food_label: item.label,
    portion_type: item.portion,
    portion_amount: 1, // Default to 1 for now
    grams: item.grams,
    // Calculate individual nutrition values based on proportions
    calories: (item.grams / mealData.items.reduce((sum, i) => sum + i.grams, 0)) * mealData.totals.calories,
    protein: (item.grams / mealData.items.reduce((sum, i) => sum + i.grams, 0)) * mealData.totals.protein,
    carbs: (item.grams / mealData.items.reduce((sum, i) => sum + i.grams, 0)) * mealData.totals.carbs,
    fat: (item.grams / mealData.items.reduce((sum, i) => sum + i.grams, 0)) * mealData.totals.fat,
    fiber: mealData.totals.fiber ? (item.grams / mealData.items.reduce((sum, i) => sum + i.grams, 0)) * mealData.totals.fiber : null
  }));

  const { data: items, error: itemsError } = await supabase
    .from('user_meal_items')
    .insert(itemRecords)
    .select();

  if (itemsError) {
    // Try to clean up the meal record if items failed
    await supabase.from('user_meals').delete().eq('id', meal.id);
    throw new Error(`Failed to save meal items: ${itemsError.message}`);
  }

  // Update favorite foods usage
  await updateFavoriteFoods(userId, mealData.items);

  return {
    ...meal,
    items: items as UserMealItem[]
  };
}

export async function getUserMeals(
  userId: string,
  page: number = 1,
  limit: number = 10,
  startDate?: string,
  endDate?: string
): Promise<UserHistoryResponse> {
  const supabase = getSupabaseClient();
  const offset = (page - 1) * limit;

  let query = supabase
    .from('user_meals')
    .select(`
      *,
      user_meal_items (*)
    `)
    .eq('user_id', userId)
    .order('meal_date', { ascending: false })
    .order('created_at', { ascending: false });

  if (startDate) {
    query = query.gte('meal_date', startDate);
  }
  if (endDate) {
    query = query.lte('meal_date', endDate);
  }

  // Get total count for pagination
  const { count } = await supabase
    .from('user_meals')
    .select('*', { count: 'exact', head: true })
    .eq('user_id', userId);

  // Get paginated meals
  const { data: meals, error } = await query
    .range(offset, offset + limit - 1);

  if (error) {
    throw new Error(`Failed to fetch user meals: ${error.message}`);
  }

  const totalPages = Math.ceil((count || 0) / limit);

  return {
    meals: meals as UserMeal[],
    totalPages,
    currentPage: page
  };
}

export async function getUserMealById(userId: string, mealId: string): Promise<UserMeal | null> {
  const supabase = getSupabaseClient();

  const { data: meal, error } = await supabase
    .from('user_meals')
    .select(`
      *,
      user_meal_items (*)
    `)
    .eq('id', mealId)
    .eq('user_id', userId)
    .single();

  if (error) {
    if (error.code === 'PGRST116') {
      return null; // No meal found
    }
    throw new Error(`Failed to fetch meal: ${error.message}`);
  }

  return meal as UserMeal;
}

export async function updateUserMeal(userId: string, mealId: string, updates: Partial<SaveMealRequest>): Promise<UserMeal> {
  const supabase = getSupabaseClient();

  // Update meal record
  const mealUpdates: any = {};
  if (updates.meal_date) mealUpdates.meal_date = updates.meal_date;
  if (updates.meal_type) mealUpdates.meal_type = updates.meal_type;
  if (updates.notes !== undefined) mealUpdates.notes = updates.notes;
  if (updates.image_url !== undefined) mealUpdates.image_url = updates.image_url;

  if (updates.totals) {
    mealUpdates.total_calories = updates.totals.calories;
    mealUpdates.total_protein = updates.totals.protein;
    mealUpdates.total_carbs = updates.totals.carbs;
    mealUpdates.total_fat = updates.totals.fat;
    mealUpdates.total_fiber = updates.totals.fiber;
  }

  const { data: meal, error: mealError } = await supabase
    .from('user_meals')
    .update(mealUpdates)
    .eq('id', mealId)
    .eq('user_id', userId)
    .select()
    .single();

  if (mealError) {
    throw new Error(`Failed to update meal: ${mealError.message}`);
  }

  // If items are being updated, replace them
  if (updates.items) {
    // Delete existing items
    await supabase
      .from('user_meal_items')
      .delete()
      .eq('meal_id', mealId);

    // Insert new items
    const itemRecords = updates.items.map(item => ({
      meal_id: mealId,
      food_label: item.label,
      portion_type: item.portion,
      portion_amount: 1,
      grams: item.grams,
      calories: updates.totals ? (item.grams / updates.items!.reduce((sum, i) => sum + i.grams, 0)) * updates.totals.calories : null,
      protein: updates.totals ? (item.grams / updates.items!.reduce((sum, i) => sum + i.grams, 0)) * updates.totals.protein : null,
      carbs: updates.totals ? (item.grams / updates.items!.reduce((sum, i) => sum + i.grams, 0)) * updates.totals.carbs : null,
      fat: updates.totals ? (item.grams / updates.items!.reduce((sum, i) => sum + i.grams, 0)) * updates.totals.fat : null,
      fiber: updates.totals?.fiber ? (item.grams / updates.items!.reduce((sum, i) => sum + i.grams, 0)) * updates.totals.fiber : null
    }));

    const { data: items, error: itemsError } = await supabase
      .from('user_meal_items')
      .insert(itemRecords)
      .select();

    if (itemsError) {
      throw new Error(`Failed to update meal items: ${itemsError.message}`);
    }

    return {
      ...meal,
      items: items as UserMealItem[]
    };
  }

  // Fetch existing items if not updating them
  const { data: items } = await supabase
    .from('user_meal_items')
    .select('*')
    .eq('meal_id', mealId);

  return {
    ...meal,
    items: items as UserMealItem[]
  };
}

export async function deleteUserMeal(userId: string, mealId: string): Promise<void> {
  const supabase = getSupabaseClient();

  const { error } = await supabase
    .from('user_meals')
    .delete()
    .eq('id', mealId)
    .eq('user_id', userId);

  if (error) {
    throw new Error(`Failed to delete meal: ${error.message}`);
  }
}

export async function getUserFavoriteFoods(userId: string, limit: number = 20): Promise<UserFavoriteFood[]> {
  const supabase = getSupabaseClient();

  const { data: favorites, error } = await supabase
    .from('user_favorite_foods')
    .select('*')
    .eq('user_id', userId)
    .order('times_used', { ascending: false })
    .order('last_used', { ascending: false })
    .limit(limit);

  if (error) {
    throw new Error(`Failed to fetch favorite foods: ${error.message}`);
  }

  return favorites as UserFavoriteFood[];
}

export async function getNutritionTrends(userId: string, days: number = 30): Promise<NutritionTrends> {
  const supabase = getSupabaseClient();
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - days);

  // Get daily nutrition data
  const { data: dailyData, error: dailyError } = await supabase
    .from('user_meals')
    .select('meal_date, total_calories, total_protein, total_carbs, total_fat, total_fiber')
    .eq('user_id', userId)
    .gte('meal_date', startDate.toISOString().split('T')[0])
    .order('meal_date');

  if (dailyError) {
    throw new Error(`Failed to fetch nutrition trends: ${dailyError.message}`);
  }

  // Aggregate daily totals
  const dailyTotals = new Map<string, NutritionData & { count: number }>();

  (dailyData || []).forEach(meal => {
    const date = meal.meal_date;
    const existing = dailyTotals.get(date) || { calories: 0, protein: 0, carbs: 0, fat: 0, fiber: 0, count: 0 };

    dailyTotals.set(date, {
      calories: existing.calories + (meal.total_calories || 0),
      protein: existing.protein + (meal.total_protein || 0),
      carbs: existing.carbs + (meal.total_carbs || 0),
      fat: existing.fat + (meal.total_fat || 0),
      fiber: existing.fiber + (meal.total_fiber || 0),
      count: existing.count + 1
    });
  });

  const daily = Array.from(dailyTotals.entries()).map(([date, totals]) => ({
    date,
    calories: totals.calories,
    protein: totals.protein,
    carbs: totals.carbs,
    fat: totals.fat,
    fiber: totals.fiber
  }));

  // Calculate weekly averages
  const weekly: any[] = [];
  const weeklyMap = new Map<string, { totals: NutritionData, days: number }>();

  daily.forEach(day => {
    const date = new Date(day.date);
    const weekStart = new Date(date.getFullYear(), date.getMonth(), date.getDate() - date.getDay());
    const weekKey = weekStart.toISOString().split('T')[0];

    const existing = weeklyMap.get(weekKey) || {
      totals: { calories: 0, protein: 0, carbs: 0, fat: 0, fiber: 0 },
      days: 0
    };

    weeklyMap.set(weekKey, {
      totals: {
        calories: existing.totals.calories + day.calories,
        protein: existing.totals.protein + day.protein,
        carbs: existing.totals.carbs + day.carbs,
        fat: existing.totals.fat + day.fat,
        fiber: existing.totals.fiber + day.fiber
      },
      days: existing.days + 1
    });
  });

  Array.from(weeklyMap.entries()).forEach(([weekStart, data]) => {
    weekly.push({
      week_start: weekStart,
      avg_calories: data.totals.calories / data.days,
      avg_protein: data.totals.protein / data.days,
      avg_carbs: data.totals.carbs / data.days,
      avg_fat: data.totals.fat / data.days,
      avg_fiber: data.totals.fiber / data.days
    });
  });

  return { daily, weekly };
}

async function updateFavoriteFoods(userId: string, items: PortionItem[]): Promise<void> {
  const supabase = getSupabaseClient();

  for (const item of items) {
    const { error } = await supabase
      .from('user_favorite_foods')
      .upsert({
        user_id: userId,
        food_label: item.label,
        default_portion_type: item.portion,
        default_portion_amount: 1,
        times_used: 1,
        last_used: new Date().toISOString()
      }, {
        onConflict: 'user_id,food_label',
        ignoreDuplicates: false
      });

    // If upsert failed, try updating the existing record
    if (error) {
      await supabase
        .from('user_favorite_foods')
        .update({
          times_used: supabase.raw('times_used + 1'),
          last_used: new Date().toISOString(),
          default_portion_type: item.portion
        })
        .eq('user_id', userId)
        .eq('food_label', item.label);
    }
  }
}