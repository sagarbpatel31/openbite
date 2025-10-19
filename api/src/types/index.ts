export interface FoodCandidate {
  label: string;
  confidence: number;
}

export interface PortionItem {
  label: string;
  portion: string; // 'palm', 'cup', 'fist', 'thumb'
  grams: number;
}

export interface NutritionData {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  fiber?: number;
}

export interface SmartTweak {
  text: string;
  deltas: {
    calories: number;
    protein: number;
    carbs: number;
    fat: number;
  };
}

export interface AnalyzeRequest {
  imageUrl: string;
}

export interface TotalsRequest {
  items: PortionItem[];
}

export interface ContributeRequest {
  items: PortionItem[];
  totals: NutritionData;
  timestamp: string;
}

export interface USDAFood {
  fdcId: number;
  description: string;
  nutrients: Array<{
    nutrientId: number;
    nutrientName: string;
    value: number;
    unitName: string;
  }>;
}

export interface FoodCacheEntry {
  label: string;
  fdc_id: number;
  calories_per_100g: number;
  protein_per_100g: number;
  carbs_per_100g: number;
  fat_per_100g: number;
  fiber_per_100g?: number;
  density_class: 'light' | 'medium' | 'dense';
}

export interface UserMeal {
  id: string;
  user_id: string;
  created_at: string;
  meal_date: string;
  meal_type: 'breakfast' | 'lunch' | 'dinner' | 'snack';
  total_calories?: number;
  total_protein?: number;
  total_carbs?: number;
  total_fat?: number;
  total_fiber?: number;
  notes?: string;
  image_url?: string;
  items?: UserMealItem[];
}

export interface UserMealItem {
  id: string;
  meal_id: string;
  food_label: string;
  portion_type: string;
  portion_amount: number;
  grams: number;
  calories?: number;
  protein?: number;
  carbs?: number;
  fat?: number;
  fiber?: number;
  created_at: string;
}

export interface UserFavoriteFood {
  id: string;
  user_id: string;
  food_label: string;
  default_portion_type: string;
  default_portion_amount: number;
  times_used: number;
  last_used: string;
  created_at: string;
}

export interface SaveMealRequest {
  items: PortionItem[];
  totals: NutritionData;
  meal_date: string;
  meal_type: 'breakfast' | 'lunch' | 'dinner' | 'snack';
  notes?: string;
  image_url?: string;
}

export interface UserHistoryResponse {
  meals: UserMeal[];
  totalPages: number;
  currentPage: number;
}

export interface NutritionTrends {
  daily: Array<{
    date: string;
    calories: number;
    protein: number;
    carbs: number;
    fat: number;
    fiber: number;
  }>;
  weekly: Array<{
    week_start: string;
    avg_calories: number;
    avg_protein: number;
    avg_carbs: number;
    avg_fat: number;
    avg_fiber: number;
  }>;
}