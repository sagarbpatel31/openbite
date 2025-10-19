'use client';

import { useState, useEffect } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Trash2, ArrowRight, Plus } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { FoodCandidate } from '@/lib/api';

interface SelectedFood {
  label: string;
  portion: string;
  density: 'light' | 'medium' | 'dense';
  confidence?: number;
}

const PORTION_OPTIONS = [
  { value: 'palm', label: 'Palm-sized' },
  { value: 'cup', label: 'Cup' },
  { value: 'fist', label: 'Fist-sized' },
  { value: 'thumb', label: 'Thumb-sized' },
  { value: 'small', label: 'Small serving' },
  { value: 'large', label: 'Large serving' },
  { value: 'slice', label: 'Slice/Piece' },
  { value: 'scoop', label: 'Scoop' },
];

const PORTION_GUIDE = [
  { value: 'palm', label: 'Palm-sized', description: 'Light: 80g (2.8oz) | Medium: 120g (4.2oz) | Dense: 150g (5.3oz)' },
  { value: 'cup', label: 'Cup', description: 'Light: 60g (2.1oz) | Medium: 150g (5.3oz) | Dense: 200g (7.1oz)' },
  { value: 'fist', label: 'Fist-sized', description: 'Light: 100g (3.5oz) | Medium: 150g (5.3oz) | Dense: 200g (7.1oz)' },
  { value: 'thumb', label: 'Thumb-sized', description: 'Light: 15g (0.5oz) | Medium: 18g (0.6oz) | Dense: 25g (0.9oz)' },
  { value: 'small', label: 'Small serving', description: 'Light: 50g (1.8oz) | Medium: 75g (2.6oz) | Dense: 100g (3.5oz)' },
  { value: 'large', label: 'Large serving', description: 'Light: 200g (7.1oz) | Medium: 300g (10.6oz) | Dense: 400g (14.1oz)' },
  { value: 'slice', label: 'Slice/Piece', description: 'Light: 30g (1.1oz) | Medium: 50g (1.8oz) | Dense: 80g (2.8oz)' },
  { value: 'scoop', label: 'Scoop', description: 'Light: 50g (1.8oz) | Medium: 68g (2.4oz) | Dense: 85g (3.0oz)' },
];

const DENSITY_CLASSIFICATIONS = {
  light: ['lettuce', 'spinach', 'kale', 'berries', 'herb', 'leafy', 'salad', 'greens'],
  dense: ['nuts', 'seeds', 'cheese', 'oil', 'butter', 'granola', 'dried', 'nut'],
  medium: [] // default
};

function classifyDensity(foodLabel: string): 'light' | 'medium' | 'dense' {
  const label = foodLabel.toLowerCase();

  for (const word of DENSITY_CLASSIFICATIONS.light) {
    if (label.includes(word)) return 'light';
  }

  for (const word of DENSITY_CLASSIFICATIONS.dense) {
    if (label.includes(word)) return 'dense';
  }

  return 'medium';
}

const PORTION_WEIGHTS = {
  palm: { light: 80, medium: 120, dense: 150 },
  cup: { light: 60, medium: 150, dense: 200 },
  fist: { light: 100, medium: 150, dense: 200 },
  thumb: { light: 15, medium: 18, dense: 25 },
  small: { light: 50, medium: 75, dense: 100 },
  large: { light: 200, medium: 300, dense: 400 },
  slice: { light: 30, medium: 50, dense: 80 },
  scoop: { light: 50, medium: 68, dense: 85 }
};

function calculateGrams(portion: string, density: 'light' | 'medium' | 'dense'): number {
  const portionWeights = PORTION_WEIGHTS[portion as keyof typeof PORTION_WEIGHTS];
  return portionWeights ? portionWeights[density] : 100;
}

export default function PortionPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [selectedFoods, setSelectedFoods] = useState<SelectedFood[]>([]);
  const [candidates, setCandidates] = useState<FoodCandidate[]>([]);
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [newFoodName, setNewFoodName] = useState('');

  useEffect(() => {
    const imageUrlParam = searchParams.get('imageUrl');
    const candidatesParam = searchParams.get('candidates');

    if (imageUrlParam) {
      setImageUrl(imageUrlParam);
    }

    if (candidatesParam) {
      try {
        const parsedCandidates = JSON.parse(candidatesParam);
        setCandidates(parsedCandidates);

        // Auto-select high-confidence foods
        const highConfidenceFoods = parsedCandidates
          .filter((c: FoodCandidate) => c.confidence > 0.8)
          .slice(0, 3) // Limit to first 3
          .map((c: FoodCandidate) => ({
            label: c.label,
            portion: 'cup', // Default portion
            density: classifyDensity(c.label),
            confidence: c.confidence
          }));

        setSelectedFoods(highConfidenceFoods);
      } catch (error) {
        console.error('Failed to parse candidates:', error);
      }
    }
  }, [searchParams]);

  const addFood = (candidate: FoodCandidate) => {
    if (!selectedFoods.find(f => f.label === candidate.label)) {
      setSelectedFoods([...selectedFoods, {
        label: candidate.label,
        portion: 'cup',
        density: classifyDensity(candidate.label),
        confidence: candidate.confidence
      }]);
    }
  };

  const removeFood = (label: string) => {
    setSelectedFoods(selectedFoods.filter(f => f.label !== label));
  };

  const updatePortion = (label: string, portion: string) => {
    setSelectedFoods(selectedFoods.map(f =>
      f.label === label ? { ...f, portion } : f
    ));
  };

  const addManualFood = () => {
    if (newFoodName.trim() && !selectedFoods.find(f => f.label === newFoodName.trim().toLowerCase())) {
      setSelectedFoods([...selectedFoods, {
        label: newFoodName.trim().toLowerCase(),
        portion: 'cup',
        density: classifyDensity(newFoodName.trim())
      }]);
      setNewFoodName('');
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      addManualFood();
    }
  };

  const proceedToResults = () => {
    if (selectedFoods.length === 0) return;

    const params = new URLSearchParams({
      imageUrl: imageUrl || '',
      foods: JSON.stringify(selectedFoods.map(f => ({
        label: f.label,
        portion: f.portion,
        density: f.density,
        grams: calculateGrams(f.portion, f.density)
      })))
    });

    router.push(`/results?${params.toString()}`);
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold mb-4">Select Portions</h1>
          <p className="text-muted-foreground">
            Choose the foods you ate and estimate portion sizes
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-8">
          {/* Image Preview */}
          <div className="space-y-6">
            {imageUrl && (
              <Card>
                <CardHeader>
                  <CardTitle>Your Photo</CardTitle>
                </CardHeader>
                <CardContent>
                  <img
                    src={imageUrl}
                    alt="Uploaded meal"
                    className="w-full rounded-lg object-cover max-h-64"
                  />
                </CardContent>
              </Card>
            )}

            {/* Detected Foods */}
            <Card>
              <CardHeader>
                <CardTitle>Detected Foods</CardTitle>
                <CardDescription>
                  Click to add foods to your meal
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {candidates.map((candidate) => (
                    <div
                      key={candidate.label}
                      className="flex items-center justify-between p-3 border rounded-lg hover:bg-muted cursor-pointer"
                      onClick={() => addFood(candidate)}
                    >
                      <div className="flex-1">
                        <span className="font-medium">{candidate.label}</span>
                      </div>
                      <Badge variant="secondary">
                        {Math.round(candidate.confidence * 100)}%
                      </Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Manual Food Entry */}
            <Card>
              <CardHeader>
                <CardTitle>Add Food Manually</CardTitle>
                <CardDescription>
                  Type food name if AI didn't detect it correctly
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex gap-2">
                  <Input
                    placeholder="e.g., cheesecake, chicken breast, rice..."
                    value={newFoodName}
                    onChange={(e) => setNewFoodName(e.target.value)}
                    onKeyPress={handleKeyPress}
                    className="flex-1"
                  />
                  <Button onClick={addManualFood} disabled={!newFoodName.trim()}>
                    <Plus className="h-4 w-4" />
                  </Button>
                </div>
                <div className="mt-2 text-xs text-muted-foreground">
                  <strong>Popular foods:</strong> cheesecake, pizza slice, chicken breast, hamburger, french fries, caesar salad
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Selected Foods */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Your Meal ({selectedFoods.length} items)</CardTitle>
                <CardDescription>
                  Adjust portion sizes for accurate nutrition
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {selectedFoods.map((food) => (
                    <div key={food.label} className="p-4 border rounded-lg">
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex-1">
                          <h4 className="font-medium">{food.label}</h4>
                          <div className="flex gap-2 mt-1 flex-wrap">
                            {food.confidence && (
                              <Badge variant="outline">
                                {Math.round(food.confidence * 100)}% confidence
                              </Badge>
                            )}
                            <Badge variant="secondary">
                              {food.density} density
                            </Badge>
                            <Badge variant="secondary">
                              ~{calculateGrams(food.portion, food.density)}g
                            </Badge>
                          </div>
                        </div>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => removeFood(food.label)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>

                      <div className="space-y-2">
                        <label className="text-sm font-medium">Portion Size</label>
                        <Select
                          value={food.portion}
                          onValueChange={(value) => updatePortion(food.label, value)}
                        >
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {PORTION_OPTIONS.map((option) => (
                              <SelectItem key={option.value} value={option.value}>
                                {option.label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                  ))}

                  {selectedFoods.length === 0 && (
                    <div className="text-center py-8 text-muted-foreground">
                      <p>No foods selected yet.</p>
                      <p className="text-sm">Click on detected foods to add them.</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Portion Guide */}
            <Card>
              <CardHeader>
                <CardTitle>Portion Guide</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4 text-sm">
                  {PORTION_GUIDE.map((option) => (
                    <div key={option.value} className="space-y-1">
                      <div className="font-medium">
                        {option.label}
                      </div>
                      <div className="text-muted-foreground text-xs leading-relaxed">
                        {option.description}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        <div className="mt-8 flex justify-center">
          <Button
            onClick={proceedToResults}
            disabled={selectedFoods.length === 0}
            size="lg"
            className="px-8"
          >
            Calculate Nutrition
            <ArrowRight className="ml-2 h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}

