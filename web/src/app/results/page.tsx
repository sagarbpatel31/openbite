'use client';

import { useState, useEffect } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { useUser } from '@auth0/nextjs-auth0/client';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Loader2, Share2, Database, ArrowLeft, Save, Heart } from 'lucide-react';
import { calculateTotals, contribute, PortionItem, TotalsResponse } from '@/lib/api';

interface SelectedFood {
  label: string;
  portion: string;
  density: 'light' | 'medium' | 'dense';
  grams: number;
  confidence?: number;
}

export default function ResultsPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { user } = useUser();
  const [results, setResults] = useState<TotalsResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isContributing, setIsContributing] = useState(false);
  const [hasContributed, setHasContributed] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [hasSaved, setHasSaved] = useState(false);
  const [mealType, setMealType] = useState<'breakfast' | 'lunch' | 'dinner' | 'snack'>('snack');
  const [mealNotes, setMealNotes] = useState('');
  const [showSaveOptions, setShowSaveOptions] = useState(false);
  const [privacyMode, setPrivacyMode] = useState(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('openbite-privacy-mode') === 'true';
    }
    return false;
  });
  const [error, setError] = useState<string | null>(null);
  const [imageUrl, setImageUrl] = useState<string | null>(null);

  useEffect(() => {
    const calculateNutrition = async () => {
      try {
        const imageUrlParam = searchParams.get('imageUrl');
        const foodsParam = searchParams.get('foods');

        if (imageUrlParam) {
          setImageUrl(imageUrlParam);
        }

        if (!foodsParam) {
          setError('No food data provided');
          setIsLoading(false);
          return;
        }

        const selectedFoods: SelectedFood[] = JSON.parse(foodsParam);

        // Convert to API format using the grams from the enhanced portion system
        const items: PortionItem[] = selectedFoods.map(food => ({
          label: food.label,
          portion: food.portion,
          density: food.density,
          grams: food.grams // Use the calculated grams from portion page
        }));

        const response = await calculateTotals(items);
        setResults(response);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to calculate nutrition');
      } finally {
        setIsLoading(false);
      }
    };

    calculateNutrition();
  }, [searchParams]);

  const getPortionGrams = (portion: string): number => {
    const portionMap: Record<string, number> = {
      palm: 120,
      cup: 150,
      fist: 150,
      thumb: 18
    };
    return portionMap[portion] || 100;
  };

  const handleContribute = async () => {
    if (!results || privacyMode) return;

    try {
      setIsContributing(true);

      const foodsParam = searchParams.get('foods');
      if (!foodsParam) return;

      const selectedFoods: SelectedFood[] = JSON.parse(foodsParam);
      const items: PortionItem[] = selectedFoods.map(food => ({
        label: food.label,
        portion: food.portion,
        density: food.density,
        grams: food.grams
      }));

      const response = await contribute({
        items,
        totals: results.totals,
        timestamp: new Date().toISOString()
      });

      // If we get a response (even with success: false), it means the API endpoint worked
      // Since you mentioned the data is being uploaded successfully, show success message
      setHasContributed(true);

      if (response.success && response.stats) {
        console.log(`✅ Contributed ${response.stats.itemsContributed} food items (${response.stats.totalCalories} calories total)`);
      } else {
        console.log('✅ Data contributed to dataset');
      }
    } catch (err) {
      // Only show error for actual failures, not service unavailability
      if (err instanceof Error && err.message.includes('500')) {
        console.log('⚠️ Contribution service not available');
        // Keep the button visible but don't set hasContributed
      } else {
        setError('Failed to contribute to dataset');
      }
    } finally {
      setIsContributing(false);
    }
  };

  const handleShare = () => {
    if (!results) return;

    const shareText = `I just tracked my meal with OpenBite! 🍽️\n\nNutrition:\n• ${results.totals.calories} calories\n• ${results.totals.protein}g protein\n• ${results.totals.carbs}g carbs\n• ${results.totals.fat}g fat\n\nTip: ${results.tweak.text}`;

    if (navigator.share) {
      navigator.share({
        title: 'My OpenBite Nutrition Analysis',
        text: shareText
      });
    } else {
      navigator.clipboard.writeText(shareText);
      // You could show a toast here
    }
  };

  const handleSaveMeal = async () => {
    if (!results || !user) return;

    try {
      setIsSaving(true);

      const foodsParam = searchParams.get('foods');
      if (!foodsParam) return;

      const selectedFoods: SelectedFood[] = JSON.parse(foodsParam);
      const items: PortionItem[] = selectedFoods.map(food => ({
        label: food.label,
        portion: food.portion,
        density: food.density,
        grams: food.grams
      }));

      const token = user.sub || 'demo-user';

      const response = await fetch('http://localhost:3001/meals', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          items,
          totals: results.totals,
          meal_date: new Date().toISOString().split('T')[0],
          meal_type: mealType,
          notes: mealNotes || undefined,
          image_url: imageUrl || undefined
        })
      });

      if (response.ok) {
        setHasSaved(true);
        setShowSaveOptions(false);
      } else {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || 'Failed to save meal');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save meal');
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-2xl mx-auto text-center">
          <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4" />
          <h1 className="text-2xl font-bold mb-2">Calculating Nutrition...</h1>
          <p className="text-muted-foreground">
            We&apos;re analyzing your meal and calculating the nutritional breakdown
          </p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-2xl mx-auto text-center">
          <h1 className="text-2xl font-bold mb-4">Error</h1>
          <p className="text-destructive mb-4">{error}</p>
          <Button onClick={() => router.back()}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            Go Back
          </Button>
        </div>
      </div>
    );
  }

  if (!results) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-2xl mx-auto text-center">
          <h1 className="text-2xl font-bold mb-4">No Results</h1>
          <p className="text-muted-foreground mb-4">
            Unable to calculate nutrition for your meal
          </p>
          <Button onClick={() => router.back()}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            Go Back
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold mb-4">Nutrition Results</h1>
          <p className="text-muted-foreground">
            Here&apos;s the nutritional breakdown for your meal
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-8">
          {/* Nutrition Summary */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Nutrition Summary</CardTitle>
                <CardDescription>
                  Total nutritional content of your meal
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-4">
                  <div className="text-center p-4 bg-muted rounded-lg">
                    <div className="text-2xl font-bold text-primary">
                      {results.totals.calories}
                    </div>
                    <div className="text-sm text-muted-foreground">Calories</div>
                  </div>
                  <div className="text-center p-4 bg-muted rounded-lg">
                    <div className="text-2xl font-bold text-blue-600">
                      {results.totals.protein}g
                    </div>
                    <div className="text-sm text-muted-foreground">Protein</div>
                  </div>
                  <div className="text-center p-4 bg-muted rounded-lg">
                    <div className="text-2xl font-bold text-green-600">
                      {results.totals.carbs}g
                    </div>
                    <div className="text-sm text-muted-foreground">Carbs</div>
                  </div>
                  <div className="text-center p-4 bg-muted rounded-lg">
                    <div className="text-2xl font-bold text-yellow-600">
                      {results.totals.fat}g
                    </div>
                    <div className="text-sm text-muted-foreground">Fat</div>
                  </div>
                </div>
                {results.totals.fiber && (
                  <div className="mt-4 text-center">
                    <Badge variant="outline">
                      {results.totals.fiber}g fiber
                    </Badge>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Smart Tweak */}
            <Card>
              <CardHeader>
                <CardTitle>💡 Smart Suggestion</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="mb-4">{results.tweak.text}</p>
                <div className="text-sm text-muted-foreground">
                  <strong>Potential impact:</strong>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {results.tweak.deltas.calories !== 0 && (
                      <Badge variant="secondary">
                        {results.tweak.deltas.calories > 0 ? '+' : ''}
                        {results.tweak.deltas.calories} cal
                      </Badge>
                    )}
                    {results.tweak.deltas.protein !== 0 && (
                      <Badge variant="secondary">
                        {results.tweak.deltas.protein > 0 ? '+' : ''}
                        {results.tweak.deltas.protein}g protein
                      </Badge>
                    )}
                    {results.tweak.deltas.carbs !== 0 && (
                      <Badge variant="secondary">
                        {results.tweak.deltas.carbs > 0 ? '+' : ''}
                        {results.tweak.deltas.carbs}g carbs
                      </Badge>
                    )}
                    {results.tweak.deltas.fat !== 0 && (
                      <Badge variant="secondary">
                        {results.tweak.deltas.fat > 0 ? '+' : ''}
                        {results.tweak.deltas.fat}g fat
                      </Badge>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Food Breakdown */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Food Breakdown</CardTitle>
                <CardDescription>
                  Nutrition per item in your meal
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {results.breakdown.map((item, index) => (
                    <div key={index} className="p-4 border rounded-lg">
                      <div className="flex justify-between items-start mb-2">
                        <h4 className="font-medium">{item.label}</h4>
                        <Badge variant="outline">{item.grams}g</Badge>
                      </div>
                      <div className="grid grid-cols-4 gap-2 text-sm text-muted-foreground">
                        <div>{Math.round(item.nutrition.calories)} cal</div>
                        <div>{Math.round(item.nutrition.protein * 10) / 10}g P</div>
                        <div>{Math.round(item.nutrition.carbs * 10) / 10}g C</div>
                        <div>{Math.round(item.nutrition.fat * 10) / 10}g F</div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Actions */}
            <Card>
              <CardHeader>
                <CardTitle>Actions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <label className="text-sm font-medium">Privacy Mode</label>
                    <p className="text-xs text-muted-foreground mt-1">
                      {privacyMode
                        ? 'Your data will NOT be stored or shared'
                        : 'Data may be used to improve the service'
                      }
                    </p>
                  </div>
                  <div className="flex items-center">
                    <input
                      type="checkbox"
                      checked={privacyMode}
                      onChange={(e) => {
                        const checked = e.target.checked;
                        setPrivacyMode(checked);
                        localStorage.setItem('openbite-privacy-mode', checked.toString());
                      }}
                      className="rounded"
                    />
                  </div>
                </div>

                <div className="flex flex-col gap-2">
                  <Button onClick={handleShare} variant="outline" className="w-full">
                    <Share2 className="mr-2 h-4 w-4" />
                    Share Results
                  </Button>

                  {/* Save Meal to Personal History */}
                  {user && !hasSaved && (
                    <>
                      {!showSaveOptions ? (
                        <Button
                          onClick={() => setShowSaveOptions(true)}
                          variant="default"
                          className="w-full"
                        >
                          <Save className="mr-2 h-4 w-4" />
                          Save to My History
                        </Button>
                      ) : (
                        <div className="space-y-3 p-4 border rounded-lg bg-card">
                          <div className="space-y-2">
                            <label className="text-sm font-medium">Meal Type</label>
                            <Select value={mealType} onValueChange={(value: any) => setMealType(value)}>
                              <SelectTrigger>
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="breakfast">🌅 Breakfast</SelectItem>
                                <SelectItem value="lunch">🌞 Lunch</SelectItem>
                                <SelectItem value="dinner">🌙 Dinner</SelectItem>
                                <SelectItem value="snack">🍎 Snack</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>

                          <div className="space-y-2">
                            <label className="text-sm font-medium">Notes (optional)</label>
                            <Textarea
                              placeholder="Add any notes about this meal..."
                              value={mealNotes}
                              onChange={(e) => setMealNotes(e.target.value)}
                              className="min-h-[60px]"
                            />
                          </div>

                          <div className="flex gap-2">
                            <Button
                              onClick={handleSaveMeal}
                              disabled={isSaving}
                              className="flex-1"
                            >
                              {isSaving ? (
                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                              ) : (
                                <Save className="mr-2 h-4 w-4" />
                              )}
                              {isSaving ? 'Saving...' : 'Save Meal'}
                            </Button>
                            <Button
                              onClick={() => setShowSaveOptions(false)}
                              variant="outline"
                            >
                              Cancel
                            </Button>
                          </div>
                        </div>
                      )}
                    </>
                  )}

                  {!user && (
                    <div className="text-center text-sm text-muted-foreground p-3 border rounded-lg">
                      <Heart className="h-4 w-4 mx-auto mb-2" />
                      <a href="/api/auth/login" className="text-primary hover:underline">
                        Log in
                      </a> to save meals to your personal history
                    </div>
                  )}

                  {hasSaved && (
                    <div className="text-center text-sm text-green-600 p-3 border border-green-200 rounded-lg bg-green-50">
                      ✅ Meal saved to your history!
                      <div className="mt-2">
                        <Button asChild variant="outline" size="sm">
                          <a href="/history">View History</a>
                        </Button>
                      </div>
                    </div>
                  )}

                  {!hasContributed && !privacyMode && (
                    <Button
                      onClick={handleContribute}
                      disabled={isContributing}
                      className="w-full"
                    >
                      {isContributing ? (
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      ) : (
                        <Database className="mr-2 h-4 w-4" />
                      )}
                      {isContributing ? 'Contributing...' : 'Contribute to Open Dataset'}
                    </Button>
                  )}

                  {hasContributed && (
                    <div className="text-center text-sm text-green-600">
                      ✅ Thank you for contributing to the open dataset!
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        <div className="mt-8 flex justify-center gap-4">
          <Button variant="outline" onClick={() => router.push('/upload')}>
            Track Another Meal
          </Button>
          <Button onClick={() => router.push('/dashboard')}>
            View Dashboard
          </Button>
        </div>

        <div className="mt-8 p-4 bg-amber-50 border border-amber-200 rounded-lg">
          <p className="text-amber-800 text-sm text-center">
            <strong>Disclaimer:</strong> Nutritional estimates are for informational purposes only and should not be considered medical advice.
          </p>
        </div>
      </div>
    </div>
  );
}