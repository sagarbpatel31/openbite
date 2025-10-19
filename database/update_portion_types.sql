-- Database migration to update portion type constraints
-- Run this in your Supabase SQL editor to fix the portion type mismatch

-- Update the constraint for meal_items table (private meals)
ALTER TABLE public.meal_items
DROP CONSTRAINT IF EXISTS meal_items_portion_type_check;

ALTER TABLE public.meal_items
ADD CONSTRAINT meal_items_portion_type_check
CHECK (portion_type IN ('palm', 'cup', 'fist', 'thumb', 'small', 'large', 'slice', 'scoop'));

-- Update the constraint for meal_item_details_public table (public dataset)
ALTER TABLE public.meal_item_details_public
DROP CONSTRAINT IF EXISTS meal_item_details_public_portion_type_check;

ALTER TABLE public.meal_item_details_public
ADD CONSTRAINT meal_item_details_public_portion_type_check
CHECK (portion_type IN ('palm', 'cup', 'fist', 'thumb', 'small', 'large', 'slice', 'scoop'));

-- Confirm the updates worked
SELECT
    tc.table_name,
    tc.constraint_name,
    cc.check_clause
FROM information_schema.table_constraints tc
JOIN information_schema.check_constraints cc
    ON tc.constraint_name = cc.constraint_name
WHERE tc.table_schema = 'public'
    AND tc.constraint_type = 'CHECK'
    AND tc.constraint_name LIKE '%portion_type%';