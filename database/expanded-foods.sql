-- Expanded food database with desserts, snacks, and common foods
-- Run this in Supabase SQL Editor to add more foods

INSERT INTO public.foods_cache (label, fdc_id, calories_per_100g, protein_per_100g, carbs_per_100g, fat_per_100g, fiber_per_100g, density_class) VALUES

-- Desserts & Sweets
('cheesecake', 167514, 321, 5.5, 25.5, 22.9, 0.8, 'dense'),
('chocolate cake', 167516, 371, 4.7, 56.7, 15.7, 2.4, 'dense'),
('apple pie', 167515, 237, 2.4, 34.9, 10.5, 1.6, 'medium'),
('ice cream vanilla', 169094, 207, 3.5, 23.6, 11.0, 0.7, 'medium'),
('chocolate chip cookies', 168157, 488, 5.8, 68.1, 21.6, 2.1, 'dense'),
('brownies', 168158, 466, 6.8, 63.0, 20.8, 3.8, 'dense'),
('donut glazed', 168159, 452, 4.9, 51.3, 25.7, 1.4, 'dense'),
('muffin blueberry', 168160, 377, 6.4, 54.6, 14.5, 1.5, 'medium'),

-- Fast Food
('pizza slice cheese', 168213, 266, 11.4, 33.0, 10.4, 2.3, 'medium'),
('pizza slice pepperoni', 168214, 298, 13.2, 35.6, 13.2, 2.5, 'medium'),
('hamburger', 173896, 254, 12.9, 31.0, 9.5, 2.2, 'dense'),
('cheeseburger', 173897, 285, 15.0, 28.7, 13.8, 2.1, 'dense'),
('hot dog', 173935, 290, 10.4, 2.5, 26.8, 0, 'dense'),
('french fries', 170427, 365, 4.0, 63.0, 17.0, 3.8, 'medium'),
('chicken nuggets', 170428, 296, 15.6, 13.1, 20.4, 0.9, 'dense'),
('taco beef', 168215, 226, 11.6, 18.1, 13.1, 3.2, 'medium'),

-- Sandwiches & Wraps
('turkey sandwich', 168216, 243, 15.5, 28.4, 8.2, 2.8, 'medium'),
('ham sandwich', 168217, 239, 14.8, 27.8, 8.5, 2.7, 'medium'),
('club sandwich', 168218, 246, 20.1, 22.1, 10.8, 2.3, 'medium'),
('chicken wrap', 168219, 241, 14.2, 27.8, 8.4, 2.1, 'medium'),

-- Breakfast Foods
('pancakes', 168220, 227, 6.2, 28.3, 9.7, 1.9, 'medium'),
('waffles', 168221, 291, 7.3, 33.7, 14.7, 1.7, 'medium'),
('french toast', 168222, 222, 8.7, 27.8, 8.5, 1.4, 'medium'),
('bagel plain', 168223, 277, 11.1, 55.1, 1.7, 2.3, 'medium'),
('croissant', 168224, 406, 8.2, 45.8, 21.0, 2.6, 'dense'),
('cereal corn flakes', 168225, 357, 7.5, 84.1, 0.4, 2.7, 'light'),

-- Salads
('caesar salad', 168230, 158, 8.4, 7.2, 12.6, 3.0, 'light'),
('garden salad', 168231, 17, 1.3, 3.6, 0.2, 1.6, 'light'),
('greek salad', 168232, 121, 3.7, 8.2, 9.1, 3.4, 'light'),
('cobb salad', 168233, 235, 16.2, 6.8, 16.8, 3.2, 'medium'),

-- Snacks
('potato chips', 168240, 536, 6.6, 49.7, 34.6, 4.8, 'light'),
('pretzels', 168241, 380, 11.1, 79.2, 2.8, 2.8, 'light'),
('popcorn', 168242, 387, 12.9, 77.8, 4.5, 14.5, 'light'),
('crackers', 168243, 503, 9.0, 61.0, 24.9, 2.1, 'light'),

-- Beverages (per 100ml)
('orange juice', 168250, 45, 0.7, 10.4, 0.2, 0.2, 'medium'),
('apple juice', 168251, 46, 0.1, 11.3, 0.1, 0.2, 'medium'),
('soda cola', 168252, 37, 0, 9.3, 0, 0, 'medium'),
('coffee black', 168253, 1, 0.1, 0, 0, 0, 'medium'),

-- Asian Foods
('fried rice', 168260, 163, 4.3, 20.0, 6.9, 0.6, 'medium'),
('lo mein', 168261, 157, 5.0, 23.0, 5.1, 1.8, 'medium'),
('sushi roll', 168262, 143, 6.1, 20.4, 3.8, 0.3, 'medium'),
('pad thai', 168263, 153, 5.7, 19.9, 5.8, 1.6, 'medium'),

-- Mexican Foods
('burrito', 168270, 206, 8.9, 25.1, 8.1, 3.2, 'medium'),
('quesadilla', 168271, 234, 10.6, 22.8, 12.1, 1.8, 'medium'),
('nachos', 168272, 346, 9.3, 36.0, 19.0, 3.1, 'medium'),

-- Italian Foods
('spaghetti bolognese', 168280, 151, 6.1, 19.0, 6.2, 1.8, 'medium'),
('lasagna', 168281, 135, 8.1, 11.1, 7.7, 1.4, 'medium'),
('garlic bread', 168282, 350, 9.2, 43.7, 15.8, 2.4, 'medium')

ON CONFLICT (label) DO UPDATE SET
  calories_per_100g = EXCLUDED.calories_per_100g,
  protein_per_100g = EXCLUDED.protein_per_100g,
  carbs_per_100g = EXCLUDED.carbs_per_100g,
  fat_per_100g = EXCLUDED.fat_per_100g,
  fiber_per_100g = EXCLUDED.fiber_per_100g,
  density_class = EXCLUDED.density_class,
  updated_at = NOW();