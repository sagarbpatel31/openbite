'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Calendar, Utensils, Eye } from 'lucide-react';
import Link from 'next/link';

interface MealItem {
  food_label: string;
  portion_type: string;
  grams: number;
}

interface Meal {
  id: string;
  created_at: string;
  total_calories: number;
  total_protein: number;
  total_carbs: number;
  total_fat: number;
  total_fiber: number;
  item_count: number;
  meal_item_details_public: MealItem[];
}

export default function BrowsePage() {
  const [meals, setMeals] = useState<Meal[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchMeals = async () => {
      try {
        const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
        const response = await fetch(`${API_BASE_URL}/public/meals`);
        if (!response.ok) {
          throw new Error('Failed to fetch meals');
        }
        const data = await response.json();
        setMeals(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load meals');
      } finally {
        setIsLoading(false);
      }
    };

    fetchMeals();
  }, []);

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center">
          <div className="animate-pulse">
            <div className="h-8 bg-muted rounded w-64 mx-auto mb-4"></div>
            <div className="h-4 bg-muted rounded w-96 mx-auto"></div>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4">Browse Error</h1>
          <p className="text-destructive">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold mb-4">Browse Community Meals</h1>
          <p className="text-muted-foreground">
            Explore real meals contributed by our community
          </p>
        </div>

        <div className="space-y-4">
          {meals.map((meal) => (
            <Card key={meal.id} className="w-full">
              <CardHeader>
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle className="text-lg">
                      {meal.item_count} {meal.item_count === 1 ? 'Item' : 'Items'} • {meal.total_calories} Cal
                    </CardTitle>
                    <CardDescription className="flex items-center gap-2 mt-1">
                      <Calendar className="h-4 w-4" />
                      {formatDate(meal.created_at)}
                    </CardDescription>
                  </div>
                  <Button variant="outline" size="sm">
                    <Eye className="h-4 w-4 mr-1" />
                    View Details
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <h4 className="font-semibold mb-2 flex items-center gap-1">
                      <Utensils className="h-4 w-4" />
                      Foods
                    </h4>
                    <div className="space-y-1">
                      {meal.meal_item_details_public.length > 0 ? (
                        meal.meal_item_details_public.map((item, index) => (
                          <div key={index} className="text-sm">
                            <span className="font-medium">{item.food_label}</span>
                            <span className="text-muted-foreground ml-2">
                              ({item.portion_type}, {item.grams}g)
                            </span>
                          </div>
                        ))
                      ) : (
                        <span className="text-sm text-muted-foreground">
                          {meal.item_count} food item{meal.item_count !== 1 ? 's' : ''}
                        </span>
                      )}
                    </div>
                  </div>

                  <div>
                    <h4 className="font-semibold mb-2">Nutrition</h4>
                    <div className="grid grid-cols-2 gap-2 text-sm">
                      <div className="flex justify-between">
                        <span>Protein:</span>
                        <Badge variant="secondary">{meal.total_protein.toFixed(1)}g</Badge>
                      </div>
                      <div className="flex justify-between">
                        <span>Carbs:</span>
                        <Badge variant="secondary">{meal.total_carbs.toFixed(1)}g</Badge>
                      </div>
                      <div className="flex justify-between">
                        <span>Fat:</span>
                        <Badge variant="secondary">{meal.total_fat.toFixed(1)}g</Badge>
                      </div>
                      {meal.total_fiber && (
                        <div className="flex justify-between">
                          <span>Fiber:</span>
                          <Badge variant="secondary">{meal.total_fiber.toFixed(1)}g</Badge>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {meals.length === 0 && (
          <div className="text-center py-12">
            <p className="text-muted-foreground">No meals have been contributed yet.</p>
            <p className="text-sm text-muted-foreground mt-2">
              Be the first to share your meal data!
            </p>
          </div>
        )}
      </div>
    </div>
  );
}