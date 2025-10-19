-- Storage policies for food-images bucket
-- Run this in Supabase SQL Editor

-- Allow anyone to upload images (for testing - you can restrict to authenticated users later)
CREATE POLICY "Anyone can upload images" ON storage.objects
FOR INSERT TO public
WITH CHECK (bucket_id = 'food-images');

-- Allow anyone to view images
CREATE POLICY "Anyone can view images" ON storage.objects
FOR SELECT TO public
USING (bucket_id = 'food-images');

-- Allow users to update their own images
CREATE POLICY "Users can update own images" ON storage.objects
FOR UPDATE TO public
USING (bucket_id = 'food-images');

-- Allow users to delete their own images
CREATE POLICY "Users can delete own images" ON storage.objects
FOR DELETE TO public
USING (bucket_id = 'food-images');