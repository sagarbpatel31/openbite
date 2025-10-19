'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Camera, Upload, Loader2 } from 'lucide-react';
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

  const handleCameraCapture = async () => {
    try {
      setError(null);

      // Check if camera is available
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        setError('Camera not available on this device');
        return;
      }

      // Get camera stream
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' } // Use back camera if available
      });

      // Create video element to capture frame
      const video = document.createElement('video');
      video.srcObject = stream;
      video.play();

      // Wait for video to load
      await new Promise((resolve) => {
        video.onloadedmetadata = resolve;
      });

      // Create canvas to capture frame
      const canvas = document.createElement('canvas');
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;

      const context = canvas.getContext('2d');
      context?.drawImage(video, 0, 0);

      // Stop camera stream
      stream.getTracks().forEach(track => track.stop());

      // Convert to blob
      canvas.toBlob(async (blob) => {
        if (!blob) {
          setError('Failed to capture image');
          return;
        }

        // Create file from blob
        const file = new File([blob], `camera-capture-${Date.now()}.jpg`, {
          type: 'image/jpeg'
        });

        // Process the captured image
        try {
          setIsUploading(true);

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
          setError(err instanceof Error ? err.message : 'Failed to process captured image');
          setIsUploading(false);
          setIsAnalyzing(false);
        }
      }, 'image/jpeg', 0.9);

    } catch (err) {
      if (err instanceof Error && err.name === 'NotAllowedError') {
        setError('Camera permission denied. Please allow camera access and try again.');
      } else {
        setError('Failed to access camera. Please try uploading a file instead.');
      }
    }
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-2xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold mb-4">Upload Your Meal</h1>
          <p className="text-muted-foreground">
            Take a photo or upload an image of your food to get started
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Choose Upload Method</CardTitle>
            <CardDescription>
              Get nutrition analysis by uploading a photo of your meal
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Camera Capture */}
              <Button
                variant="outline"
                className="h-24 flex-col gap-2"
                onClick={handleCameraCapture}
                disabled={isUploading || isAnalyzing}
              >
                <Camera className="h-6 w-6" />
                Take Photo
              </Button>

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
                  className="h-24 w-full flex-col gap-2"
                  disabled={isUploading || isAnalyzing}
                >
                  {isUploading ? (
                    <Loader2 className="h-6 w-6 animate-spin" />
                  ) : (
                    <Upload className="h-6 w-6" />
                  )}
                  {isUploading ? 'Uploading...' : 'Upload Image'}
                </Button>
              </div>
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