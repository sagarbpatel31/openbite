-- Seed data for foods_cache table
-- Common foods with nutrition per 100g and density classifications

INSERT INTO public.foods_cache (label, fdc_id, calories_per_100g, protein_per_100g, carbs_per_100g, fat_per_100g, fiber_per_100g, density_class) VALUES

-- Proteins
('chicken breast', 171477, 165, 31.0, 0, 3.6, 0, 'medium'),
('salmon', 175167, 208, 25.4, 0, 12.4, 0, 'medium'),
('ground beef', 174032, 250, 26.1, 0, 15.0, 0, 'medium'),
('eggs', 748967, 155, 13.0, 1.1, 11.0, 0, 'medium'),
('tofu', 174276, 76, 8.1, 1.9, 4.8, 0.3, 'medium'),
('greek yogurt', 170894, 59, 10.0, 3.6, 0.4, 0, 'medium'),
('tuna', 175149, 109, 25.0, 0, 0.5, 0, 'medium'),

-- Grains & Starches
('white rice', 169756, 130, 2.7, 28.0, 0.3, 0.4, 'medium'),
('brown rice', 169714, 123, 2.6, 23.0, 0.9, 1.8, 'medium'),
('quinoa', 168917, 120, 4.4, 22.0, 1.9, 2.8, 'medium'),
('pasta', 169418, 131, 5.0, 25.0, 1.1, 1.8, 'medium'),
('bread', 174987, 265, 9.0, 49.0, 3.2, 2.7, 'medium'),
('oats', 173904, 389, 16.9, 66.3, 6.9, 10.6, 'light'),
('sweet potato', 168482, 86, 1.6, 20.1, 0.1, 3.0, 'medium'),
('potato', 170093, 77, 2.0, 17.5, 0.1, 2.1, 'medium'),

-- Vegetables
('broccoli', 170379, 34, 2.8, 7.0, 0.4, 2.6, 'light'),
('spinach', 168462, 23, 2.9, 3.6, 0.4, 2.2, 'light'),
('carrots', 170393, 41, 0.9, 9.6, 0.2, 2.8, 'light'),
('bell pepper', 170427, 31, 1.0, 7.3, 0.3, 2.5, 'light'),
('tomato', 167746, 18, 0.9, 3.9, 0.2, 1.2, 'light'),
('cucumber', 168409, 16, 0.7, 4.0, 0.1, 0.5, 'light'),
('lettuce', 169247, 15, 1.4, 2.9, 0.2, 1.3, 'light'),
('onion', 170000, 40, 1.1, 9.3, 0.1, 1.7, 'light'),

-- Fruits
('banana', 173944, 89, 1.1, 22.8, 0.3, 2.6, 'light'),
('apple', 171688, 52, 0.3, 13.8, 0.2, 2.4, 'light'),
('orange', 169097, 47, 0.9, 11.8, 0.1, 2.4, 'light'),
('strawberries', 167762, 32, 0.7, 7.7, 0.3, 2.0, 'light'),
('blueberries', 171711, 57, 0.7, 14.5, 0.3, 2.4, 'light'),
('avocado', 171705, 160, 2.0, 8.5, 14.7, 6.7, 'medium'),

-- Fats & Nuts
('olive oil', 171413, 884, 0, 0, 100.0, 0, 'dense'),
('almonds', 170567, 579, 21.2, 21.6, 49.9, 12.5, 'dense'),
('peanut butter', 172470, 588, 25.1, 19.6, 50.4, 6.0, 'dense'),
('walnuts', 170187, 654, 15.2, 13.7, 65.2, 6.7, 'dense'),
('butter', 173430, 717, 0.9, 0.1, 81.1, 0, 'dense'),

-- Dairy
('milk', 746782, 42, 3.4, 5.0, 1.0, 0, 'medium'),
('cheese', 173420, 113, 25.0, 1.3, 9.0, 0, 'dense'),
('cottage cheese', 172851, 98, 11.1, 3.4, 4.3, 0, 'medium'),

-- Legumes
('black beans', 175030, 132, 8.9, 23.7, 0.5, 8.7, 'medium'),
('chickpeas', 175008, 164, 8.9, 27.4, 2.6, 7.6, 'medium'),
('lentils', 172421, 116, 9.0, 20.1, 0.4, 7.9, 'medium'),

-- Common prepared foods
('pizza', 174987, 266, 11.4, 33.0, 10.4, 2.3, 'medium'),
('burger', 174987, 295, 17.2, 23.0, 15.5, 2.0, 'dense'),
('french fries', 170427, 365, 4.0, 63.0, 17.0, 3.8, 'medium'),
('ice cream', 170851, 207, 3.5, 23.6, 11.0, 0.7, 'medium');

-- Update the count for existing records
UPDATE public.foods_cache SET updated_at = NOW();