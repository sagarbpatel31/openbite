'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Upload, Loader2, ImageIcon } from 'lucide-react';
import { analyze } from '@/lib/api';
import { uploadImage } from '@/lib/supabase';
import { useRouter } from 'next/navigation';

export default function UploadPage() {
  const [isUploading, setIsUploading] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith('image/')) {
      setError('Please select a valid image file');
      return;
    }

    // Validate file size (max 10MB)
    if (file.size > 10 * 1024 * 1024) {
      setError('Image size must be less than 10MB');
      return;
    }

    try {
      setIsUploading(true);
      setError(null);

      // Upload to Supabase Storage
      const imageUrl = await uploadImage(file);

      setIsUploading(false);
      setIsAnalyzing(true);

      // Analyze the image
      const result = await analyze(imageUrl);

      // Navigate to portion selection with results
      const params = new URLSearchParams({
        imageUrl: imageUrl,
        candidates: JSON.stringify(result.candidates)
      });

      router.push(`/portion?${params.toString()}`);

    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to process image');
      setIsUploading(false);
      setIsAnalyzing(false);
    }
  };


  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-2xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold mb-4">Upload Your Meal</h1>
          <p className="text-muted-foreground">
            Upload an image of your food to get detailed nutrition analysis
          </p>
        </div>

        <Card className="card-glass">
          <CardHeader>
            <CardTitle>Upload Your Food Image</CardTitle>
            <CardDescription>
              Upload a photo of your meal to get detailed nutrition analysis
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* File Upload */}
            <div className="relative">
              <input
                type="file"
                accept="image/*"
                onChange={handleFileUpload}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                disabled={isUploading || isAnalyzing}
              />
              <Button
                variant="outline"
                className="h-32 w-full flex-col gap-3 food-card"
                disabled={isUploading || isAnalyzing}
              >
                {isUploading ? (
                  <Loader2 className="h-8 w-8 animate-spin text-primary" />
                ) : (
                  <ImageIcon className="h-8 w-8 text-primary" />
                )}
                <div className="text-center">
                  <div className="font-medium">
                    {isUploading ? 'Uploading...' : 'Upload Food Image'}
                  </div>
                  <div className="text-sm text-muted-foreground mt-1">
                    Click or drag and drop
                  </div>
                </div>
              </Button>
            </div>

            {isAnalyzing && (
              <div className="text-center py-8">
                <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4" />
                <p className="text-lg font-medium">Analyzing your food...</p>
                <p className="text-sm text-muted-foreground">
                  Our AI is identifying the foods in your image
                </p>
              </div>
            )}

            {error && (
              <div className="p-4 bg-destructive/10 border border-destructive/20 rounded-md">
                <p className="text-destructive text-sm">{error}</p>
              </div>
            )}
          </CardContent>
        </Card>

        <div className="mt-8 p-4 bg-muted rounded-lg">
          <h3 className="font-semibold mb-2">Tips for Best Results</h3>
          <ul className="text-sm text-muted-foreground space-y-1">
            <li>• Ensure good lighting and clear view of all foods</li>
            <li>• Try to separate different foods when possible</li>
            <li>• Include any sides, sauces, or beverages</li>
            <li>• Take the photo from above for best recognition</li>
          </ul>
        </div>
      </div>
    </div>
  );
}