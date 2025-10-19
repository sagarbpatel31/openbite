'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Trash2, Database, Loader2, Calendar, AlertTriangle } from 'lucide-react';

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

export default function AdminPage() {
  const [meals, setMeals] = useState<Meal[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [adminKey, setAdminKey] = useState('');
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

  const authenticateAdmin = () => {
    if (adminKey === 'openbite-admin-2025') {
      setIsAuthenticated(true);
      fetchMeals();
    } else {
      alert('Invalid admin key');
    }
  };

  const fetchMeals = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/public/meals`);
      if (!response.ok) {
        throw new Error('Failed to fetch meals');
      }
      const data = await response.json();
      setMeals(data);
    } catch (err) {
      console.error('Error fetching meals:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const deleteMeal = async (mealId: string) => {
    if (!confirm('Are you sure you want to delete this meal?')) return;

    setActionLoading(mealId);
    try {
      const response = await fetch(`${API_BASE_URL}/public/admin/meals/${mealId}`, {
        method: 'DELETE',
        headers: {
          'x-admin-key': adminKey,
        },
      });

      if (!response.ok) {
        throw new Error('Failed to delete meal');
      }

      setMeals(meals.filter(meal => meal.id !== mealId));
      alert('Meal deleted successfully');
    } catch (err) {
      console.error('Error deleting meal:', err);
      alert('Failed to delete meal');
    } finally {
      setActionLoading(null);
    }
  };

  const clearTestData = async () => {
    if (!confirm('Are you sure you want to clear test data?')) return;

    setActionLoading('clear-test');
    try {
      const response = await fetch(`${API_BASE_URL}/public/admin/clear-test-data`, {
        method: 'DELETE',
        headers: {
          'x-admin-key': adminKey,
        },
      });

      if (!response.ok) {
        throw new Error('Failed to clear test data');
      }

      fetchMeals();
      alert('Test data cleared successfully');
    } catch (err) {
      console.error('Error clearing test data:', err);
      alert('Failed to clear test data');
    } finally {
      setActionLoading(null);
    }
  };

  const clearAllData = async () => {
    if (!confirm('⚠️ WARNING: This will delete ALL meal data! Are you absolutely sure?')) return;
    if (!confirm('This action cannot be undone. Type "DELETE ALL" to confirm:') ||
        prompt('Type "DELETE ALL" to confirm:') !== 'DELETE ALL') return;

    setActionLoading('clear-all');
    try {
      const response = await fetch(`${API_BASE_URL}/public/admin/clear-all-data`, {
        method: 'DELETE',
        headers: {
          'x-admin-key': adminKey,
        },
      });

      if (!response.ok) {
        throw new Error('Failed to clear all data');
      }

      setMeals([]);
      alert('All data cleared successfully');
    } catch (err) {
      console.error('Error clearing all data:', err);
      alert('Failed to clear all data');
    } finally {
      setActionLoading(null);
    }
  };

  const clearCache = async () => {
    if (!confirm('Are you sure you want to clear the food cache?')) return;

    setActionLoading('clear-cache');
    try {
      const response = await fetch(`${API_BASE_URL}/public/admin/clear-cache`, {
        method: 'DELETE',
        headers: {
          'x-admin-key': adminKey,
        },
      });

      if (!response.ok) {
        throw new Error('Failed to clear cache');
      }

      alert('Cache cleared successfully');
    } catch (err) {
      console.error('Error clearing cache:', err);
      alert('Failed to clear cache');
    } finally {
      setActionLoading(null);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  if (!isAuthenticated) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-md mx-auto">
          <Card>
            <CardHeader>
              <CardTitle>Admin Access</CardTitle>
              <CardDescription>
                Enter the admin key to access dataset management
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <Input
                  type="password"
                  placeholder="Admin key"
                  value={adminKey}
                  onChange={(e) => setAdminKey(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && authenticateAdmin()}
                />
                <Button onClick={authenticateAdmin} className="w-full">
                  Access Admin Panel
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold mb-4">OpenBite Admin Panel</h1>
          <p className="text-muted-foreground">
            Manage dataset and clean up incorrect entries
          </p>
        </div>

        {/* Admin Actions */}
        <div className="grid md:grid-cols-4 gap-4 mb-8">
          <Button
            variant="outline"
            onClick={clearTestData}
            disabled={actionLoading === 'clear-test'}
            className="h-20 flex flex-col gap-2"
          >
            {actionLoading === 'clear-test' ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Database className="h-4 w-4" />
            )}
            Clear Test Data
          </Button>

          <Button
            variant="outline"
            onClick={clearCache}
            disabled={actionLoading === 'clear-cache'}
            className="h-20 flex flex-col gap-2"
          >
            {actionLoading === 'clear-cache' ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Database className="h-4 w-4" />
            )}
            Clear Food Cache
          </Button>

          <Button
            variant="outline"
            onClick={() => fetchMeals()}
            disabled={isLoading}
            className="h-20 flex flex-col gap-2"
          >
            {isLoading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Database className="h-4 w-4" />
            )}
            Refresh Data
          </Button>

          <Button
            variant="destructive"
            onClick={clearAllData}
            disabled={actionLoading === 'clear-all'}
            className="h-20 flex flex-col gap-2"
          >
            {actionLoading === 'clear-all' ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <AlertTriangle className="h-4 w-4" />
            )}
            Clear ALL Data
          </Button>
        </div>

        {/* Dataset Statistics */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle>Dataset Statistics</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-3 gap-4">
              <div className="text-center">
                <div className="text-2xl font-bold">{meals.length}</div>
                <div className="text-sm text-muted-foreground">Total Meals</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold">
                  {meals.reduce((sum, meal) => sum + meal.item_count, 0)}
                </div>
                <div className="text-sm text-muted-foreground">Total Food Items</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold">
                  {Math.round(meals.reduce((sum, meal) => sum + meal.total_calories, 0) / meals.length) || 0}
                </div>
                <div className="text-sm text-muted-foreground">Avg Calories per Meal</div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Meals List */}
        <Card>
          <CardHeader>
            <CardTitle>Manage Meals</CardTitle>
            <CardDescription>
              Review and delete incorrect entries
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {meals.map((meal) => (
                <div key={meal.id} className="border rounded-lg p-4">
                  <div className="flex justify-between items-start mb-3">
                    <div>
                      <div className="font-semibold">
                        {meal.item_count} Items • {meal.total_calories} Cal
                      </div>
                      <div className="text-sm text-muted-foreground flex items-center gap-1">
                        <Calendar className="h-3 w-3" />
                        {formatDate(meal.created_at)}
                      </div>
                    </div>
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() => deleteMeal(meal.id)}
                      disabled={actionLoading === meal.id}
                    >
                      {actionLoading === meal.id ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Trash2 className="h-4 w-4" />
                      )}
                    </Button>
                  </div>

                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <h4 className="font-medium mb-2">Foods</h4>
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
                      <h4 className="font-medium mb-2">Nutrition</h4>
                      <div className="flex gap-2 flex-wrap">
                        <Badge variant="secondary">P: {meal.total_protein.toFixed(1)}g</Badge>
                        <Badge variant="secondary">C: {meal.total_carbs.toFixed(1)}g</Badge>
                        <Badge variant="secondary">F: {meal.total_fat.toFixed(1)}g</Badge>
                        {meal.total_fiber && (
                          <Badge variant="secondary">Fiber: {meal.total_fiber.toFixed(1)}g</Badge>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))}

              {meals.length === 0 && !isLoading && (
                <div className="text-center py-8 text-muted-foreground">
                  No meals found in the dataset
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}