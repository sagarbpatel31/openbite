-- OpenBite Database Schema
-- Run this in your Supabase SQL editor

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Users table (extends Supabase auth.users)
CREATE TABLE public.users (
  id UUID REFERENCES auth.users(id) PRIMARY KEY,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  email TEXT,
  age INTEGER,
  sex TEXT CHECK (sex IN ('male', 'female', 'other')),
  height_cm INTEGER,
  weight_kg DECIMAL(5,2),
  activity_level TEXT CHECK (activity_level IN ('sedentary', 'lightly_active', 'moderately_active', 'very_active', 'extra_active')),
  goal TEXT CHECK (goal IN ('lose_weight', 'maintain_weight', 'gain_weight', 'build_muscle'))
);

-- Foods cache for quick nutrition lookups
CREATE TABLE public.foods_cache (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  label TEXT UNIQUE NOT NULL,
  fdc_id INTEGER,
  calories_per_100g DECIMAL(8,2) NOT NULL,
  protein_per_100g DECIMAL(8,2) NOT NULL,
  carbs_per_100g DECIMAL(8,2) NOT NULL,
  fat_per_100g DECIMAL(8,2) NOT NULL,
  fiber_per_100g DECIMAL(8,2),
  density_class TEXT CHECK (density_class IN ('light', 'medium', 'dense')) DEFAULT 'medium'
);

-- Private meals (user-specific, not shared)
CREATE TABLE public.meals (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  user_id UUID REFERENCES public.users(id) ON DELETE CASCADE,
  photo_url TEXT,
  total_calories DECIMAL(8,2),
  total_protein DECIMAL(8,2),
  total_carbs DECIMAL(8,2),
  total_fat DECIMAL(8,2),
  total_fiber DECIMAL(8,2),
  item_count INTEGER DEFAULT 0
);

-- Private meal items (user-specific, not shared)
CREATE TABLE public.meal_items (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  meal_id UUID REFERENCES public.meals(id) ON DELETE CASCADE,
  food_label TEXT NOT NULL,
  portion_type TEXT CHECK (portion_type IN ('palm', 'cup', 'fist', 'thumb')) NOT NULL,
  grams DECIMAL(8,2) NOT NULL,
  calories DECIMAL(8,2),
  protein DECIMAL(8,2),
  carbs DECIMAL(8,2),
  fat DECIMAL(8,2),
  fiber DECIMAL(8,2)
);

-- Public dataset (anonymized meal data for community)
CREATE TABLE public.meal_items_public (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  timestamp TIMESTAMP WITH TIME ZONE NOT NULL, -- User-provided meal time
  total_calories DECIMAL(8,2),
  total_protein DECIMAL(8,2),
  total_carbs DECIMAL(8,2),
  total_fat DECIMAL(8,2),
  total_fiber DECIMAL(8,2),
  item_count INTEGER DEFAULT 0
);

-- Public meal item details (anonymized individual food items)
CREATE TABLE public.meal_item_details_public (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  meal_id UUID REFERENCES public.meal_items_public(id) ON DELETE CASCADE,
  food_label TEXT NOT NULL,
  portion_type TEXT CHECK (portion_type IN ('palm', 'cup', 'fist', 'thumb')) NOT NULL,
  grams DECIMAL(8,2) NOT NULL
);

-- Row Level Security (RLS) Policies

-- Enable RLS on all tables
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.meals ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.meal_items ENABLE ROW LEVEL SECURITY;

-- Users can only see/edit their own data
CREATE POLICY "Users can view own profile" ON public.users
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update own profile" ON public.users
  FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Users can insert own profile" ON public.users
  FOR INSERT WITH CHECK (auth.uid() = id);

-- Meals policies
CREATE POLICY "Users can view own meals" ON public.meals
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own meals" ON public.meals
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own meals" ON public.meals
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own meals" ON public.meals
  FOR DELETE USING (auth.uid() = user_id);

-- Meal items policies
CREATE POLICY "Users can view own meal items" ON public.meal_items
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.meals
      WHERE meals.id = meal_items.meal_id
      AND meals.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can insert own meal items" ON public.meal_items
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.meals
      WHERE meals.id = meal_items.meal_id
      AND meals.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can update own meal items" ON public.meal_items
  FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM public.meals
      WHERE meals.id = meal_items.meal_id
      AND meals.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can delete own meal items" ON public.meal_items
  FOR DELETE USING (
    EXISTS (
      SELECT 1 FROM public.meals
      WHERE meals.id = meal_items.meal_id
      AND meals.user_id = auth.uid()
    )
  );

-- Public tables are readable by everyone
CREATE POLICY "Anyone can read foods cache" ON public.foods_cache
  FOR SELECT TO authenticated, anon USING (true);

CREATE POLICY "Anyone can read public meals" ON public.meal_items_public
  FOR SELECT TO authenticated, anon USING (true);

CREATE POLICY "Anyone can read public meal details" ON public.meal_item_details_public
  FOR SELECT TO authenticated, anon USING (true);

-- Only service role can insert into foods cache and public tables
CREATE POLICY "Service can insert foods cache" ON public.foods_cache
  FOR INSERT TO service_role WITH CHECK (true);

CREATE POLICY "Service can update foods cache" ON public.foods_cache
  FOR UPDATE TO service_role USING (true);

CREATE POLICY "Service can insert public meals" ON public.meal_items_public
  FOR INSERT TO service_role WITH CHECK (true);

CREATE POLICY "Service can insert public meal details" ON public.meal_item_details_public
  FOR INSERT TO service_role WITH CHECK (true);

-- Indexes for performance
CREATE INDEX idx_foods_cache_label ON public.foods_cache USING gin(to_tsvector('english', label));
CREATE INDEX idx_meals_user_id ON public.meals(user_id);
CREATE INDEX idx_meals_created_at ON public.meals(created_at);
CREATE INDEX idx_meal_items_meal_id ON public.meal_items(meal_id);
CREATE INDEX idx_public_meals_created_at ON public.meal_items_public(created_at);
CREATE INDEX idx_public_meal_details_meal_id ON public.meal_item_details_public(meal_id);
CREATE INDEX idx_public_meal_details_food_label ON public.meal_item_details_public(food_label);

-- Triggers to update timestamps
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_users_updated_at
  BEFORE UPDATE ON public.users
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_foods_cache_updated_at
  BEFORE UPDATE ON public.foods_cache
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();