-- Personal Food History Database Schema
-- This extends the existing public dataset with user-specific meal tracking

-- User meals table - stores individual meal records for logged-in users
CREATE TABLE user_meals (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id text NOT NULL, -- Auth0 user ID
  created_at timestamp with time zone DEFAULT now(),
  meal_date date NOT NULL, -- Date of the meal (separate from created_at for editing past meals)
  meal_type text CHECK (meal_type IN ('breakfast', 'lunch', 'dinner', 'snack')) DEFAULT 'snack',
  total_calories numeric(8,2),
  total_protein numeric(8,2),
  total_carbs numeric(8,2),
  total_fat numeric(8,2),
  total_fiber numeric(8,2),
  notes text, -- Optional user notes about the meal
  image_url text -- Optional reference to uploaded image
);

-- User meal items table - stores individual food items within each meal
CREATE TABLE user_meal_items (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  meal_id uuid REFERENCES user_meals(id) ON DELETE CASCADE,
  food_label text NOT NULL,
  portion_type text NOT NULL CHECK (portion_type IN (
    'cup', 'tablespoon', 'teaspoon', 'ounce', 'pound', 'gram',
    'small', 'medium', 'large', 'piece', 'serving'
  )),
  portion_amount numeric(8,2) DEFAULT 1, -- Number of portions (e.g., 2 cups, 0.5 tablespoon)
  grams numeric(8,2) NOT NULL,
  calories numeric(8,2),
  protein numeric(8,2),
  carbs numeric(8,2),
  fat numeric(8,2),
  fiber numeric(8,2),
  created_at timestamp with time zone DEFAULT now()
);

-- User favorite foods table - foods the user frequently tracks
CREATE TABLE user_favorite_foods (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id text NOT NULL,
  food_label text NOT NULL,
  default_portion_type text NOT NULL,
  default_portion_amount numeric(8,2) DEFAULT 1,
  times_used integer DEFAULT 1,
  last_used timestamp with time zone DEFAULT now(),
  created_at timestamp with time zone DEFAULT now(),
  UNIQUE(user_id, food_label)
);

-- Indexes for performance
CREATE INDEX idx_user_meals_user_id ON user_meals(user_id);
CREATE INDEX idx_user_meals_date ON user_meals(meal_date);
CREATE INDEX idx_user_meals_user_date ON user_meals(user_id, meal_date);
CREATE INDEX idx_user_meal_items_meal_id ON user_meal_items(meal_id);
CREATE INDEX idx_user_favorite_foods_user_id ON user_favorite_foods(user_id);
CREATE INDEX idx_user_favorite_foods_last_used ON user_favorite_foods(user_id, last_used DESC);

-- Row Level Security policies
ALTER TABLE user_meals ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_meal_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_favorite_foods ENABLE ROW LEVEL SECURITY;

-- Users can only access their own data
CREATE POLICY "Users can view own meals" ON user_meals
  FOR SELECT USING (auth.uid()::text = user_id);

CREATE POLICY "Users can insert own meals" ON user_meals
  FOR INSERT WITH CHECK (auth.uid()::text = user_id);

CREATE POLICY "Users can update own meals" ON user_meals
  FOR UPDATE USING (auth.uid()::text = user_id);

CREATE POLICY "Users can delete own meals" ON user_meals
  FOR DELETE USING (auth.uid()::text = user_id);

-- Meal items inherit permissions from parent meal
CREATE POLICY "Users can view own meal items" ON user_meal_items
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM user_meals
      WHERE user_meals.id = user_meal_items.meal_id
      AND user_meals.user_id = auth.uid()::text
    )
  );

CREATE POLICY "Users can insert meal items for own meals" ON user_meal_items
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM user_meals
      WHERE user_meals.id = user_meal_items.meal_id
      AND user_meals.user_id = auth.uid()::text
    )
  );

CREATE POLICY "Users can update own meal items" ON user_meal_items
  FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM user_meals
      WHERE user_meals.id = user_meal_items.meal_id
      AND user_meals.user_id = auth.uid()::text
    )
  );

CREATE POLICY "Users can delete own meal items" ON user_meal_items
  FOR DELETE USING (
    EXISTS (
      SELECT 1 FROM user_meals
      WHERE user_meals.id = user_meal_items.meal_id
      AND user_meals.user_id = auth.uid()::text
    )
  );

-- Favorite foods policies
CREATE POLICY "Users can view own favorites" ON user_favorite_foods
  FOR SELECT USING (auth.uid()::text = user_id);

CREATE POLICY "Users can insert own favorites" ON user_favorite_foods
  FOR INSERT WITH CHECK (auth.uid()::text = user_id);

CREATE POLICY "Users can update own favorites" ON user_favorite_foods
  FOR UPDATE USING (auth.uid()::text = user_id);

CREATE POLICY "Users can delete own favorites" ON user_favorite_foods
  FOR DELETE USING (auth.uid()::text = user_id);