'use client';

import { useState, useEffect } from 'react';
import { useUser } from '@auth0/nextjs-auth0/client';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Calendar, Utensils, TrendingUp, Clock, Star } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';
import Link from 'next/link';

interface UserMeal {
  id: string;
  meal_date: string;
  meal_type: 'breakfast' | 'lunch' | 'dinner' | 'snack';
  total_calories?: number;
  total_protein?: number;
  total_carbs?: number;
  total_fat?: number;
  total_fiber?: number;
  notes?: string;
  items?: Array<{
    food_label: string;
    portion_type: string;
    grams: number;
  }>;
}

interface NutritionTrends {
  daily: Array<{
    date: string;
    calories: number;
    protein: number;
    carbs: number;
    fat: number;
    fiber: number;
  }>;
}

interface FavoriteFood {
  food_label: string;
  times_used: number;
  default_portion_type: string;
}

export default function HistoryPage() {
  const { user, isLoading: authLoading } = useUser();
  const [meals, setMeals] = useState<UserMeal[]>([]);
  const [trends, setTrends] = useState<NutritionTrends | null>(null);
  const [favorites, setFavorites] = useState<FavoriteFood[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!authLoading && user) {
      fetchData();
    } else if (!authLoading && !user) {
      setIsLoading(false);
    }
  }, [user, authLoading]);

  const fetchData = async () => {
    try {
      const token = user?.sub || 'demo-user'; // Use Auth0 sub as user ID

      // Fetch meals, trends, and favorites in parallel
      const [mealsRes, trendsRes, favoritesRes] = await Promise.all([
        fetch('http://localhost:3001/meals', {
          headers: { 'Authorization': `Bearer ${token}` }
        }),
        fetch('http://localhost:3001/meals/trends?days=30', {
          headers: { 'Authorization': `Bearer ${token}` }
        }),
        fetch('http://localhost:3001/meals/favorites', {
          headers: { 'Authorization': `Bearer ${token}` }
        })
      ]);

      if (mealsRes.ok) {
        const mealsData = await mealsRes.json();
        setMeals(mealsData.meals || []);
      }

      if (trendsRes.ok) {
        const trendsData = await trendsRes.json();
        setTrends(trendsData.trends);
      }

      if (favoritesRes.ok) {
        const favoritesData = await favoritesRes.json();
        setFavorites(favoritesData.favorites || []);
      }

    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load history data');
    } finally {
      setIsLoading(false);
    }
  };

  const getMealTypeIcon = (type: string) => {
    switch (type) {
      case 'breakfast': return '🌅';
      case 'lunch': return '🌞';
      case 'dinner': return '🌙';
      case 'snack': return '🍎';
      default: return '🍽️';
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric'
    });
  };

  if (authLoading || isLoading) {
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

  if (!user) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center">
          <Utensils className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
          <h1 className="text-2xl font-bold mb-4">Personal Food History</h1>
          <p className="text-muted-foreground mb-8">
            Please log in to view your personal nutrition history and trends.
          </p>
          <div className="space-x-4">
            <Button asChild>
              <Link href="/api/auth/login">Log In</Link>
            </Button>
            <Button variant="outline" asChild>
              <Link href="/upload">Track a Meal</Link>
            </Button>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4">Error Loading History</h1>
          <p className="text-destructive">{error}</p>
          <Button onClick={fetchData} className="mt-4">Try Again</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold mb-4">Your Nutrition Journey</h1>
          <p className="text-muted-foreground">
            Track your progress and discover your eating patterns
          </p>
        </div>

        <Tabs defaultValue="meals" className="space-y-6">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="meals">Recent Meals</TabsTrigger>
            <TabsTrigger value="trends">Nutrition Trends</TabsTrigger>
            <TabsTrigger value="favorites">Favorite Foods</TabsTrigger>
          </TabsList>

          <TabsContent value="meals" className="space-y-4">
            {meals.length === 0 ? (
              <Card>
                <CardContent className="text-center py-12">
                  <Utensils className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                  <h3 className="text-lg font-semibold mb-2">No meals tracked yet</h3>
                  <p className="text-muted-foreground mb-4">
                    Start tracking your meals to see your nutrition history here.
                  </p>
                  <Button asChild>
                    <Link href="/upload">Track Your First Meal</Link>
                  </Button>
                </CardContent>
              </Card>
            ) : (
              <div className="grid gap-4">
                {meals.map((meal) => (
                  <Card key={meal.id}>
                    <CardHeader className="pb-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <span className="text-2xl">{getMealTypeIcon(meal.meal_type)}</span>
                          <div>
                            <CardTitle className="text-lg capitalize">{meal.meal_type}</CardTitle>
                            <CardDescription>
                              <Clock className="h-4 w-4 inline mr-1" />
                              {formatDate(meal.meal_date)}
                            </CardDescription>
                          </div>
                        </div>
                        <Badge variant="outline">
                          {meal.total_calories?.toFixed(0) || 0} cal
                        </Badge>
                      </div>
                    </CardHeader>
                    <CardContent>
                      {meal.items && meal.items.length > 0 && (
                        <div className="mb-4">
                          <p className="text-sm font-medium mb-2">Foods:</p>
                          <div className="flex flex-wrap gap-2">
                            {meal.items.map((item, index) => (
                              <Badge key={index} variant="secondary" className="text-xs">
                                {item.food_label} ({item.grams}g)
                              </Badge>
                            ))}
                          </div>
                        </div>
                      )}

                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                        <div>
                          <p className="font-medium text-muted-foreground">Protein</p>
                          <p className="text-lg font-semibold">{meal.total_protein?.toFixed(1) || 0}g</p>
                        </div>
                        <div>
                          <p className="font-medium text-muted-foreground">Carbs</p>
                          <p className="text-lg font-semibold">{meal.total_carbs?.toFixed(1) || 0}g</p>
                        </div>
                        <div>
                          <p className="font-medium text-muted-foreground">Fat</p>
                          <p className="text-lg font-semibold">{meal.total_fat?.toFixed(1) || 0}g</p>
                        </div>
                        <div>
                          <p className="font-medium text-muted-foreground">Fiber</p>
                          <p className="text-lg font-semibold">{meal.total_fiber?.toFixed(1) || 0}g</p>
                        </div>
                      </div>

                      {meal.notes && (
                        <div className="mt-4 p-3 bg-muted rounded-lg">
                          <p className="text-sm">{meal.notes}</p>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="trends" className="space-y-4">
            {trends && trends.daily.length > 0 ? (
              <div className="grid gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Daily Calories (Last 30 Days)</CardTitle>
                    <CardDescription>Your caloric intake over time</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="h-80">
                      <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={trends.daily}>
                          <CartesianGrid strokeDasharray="3 3" />
                          <XAxis
                            dataKey="date"
                            tickFormatter={(date) => new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                          />
                          <YAxis />
                          <Tooltip
                            labelFormatter={(date) => new Date(date).toLocaleDateString()}
                            formatter={(value: number) => [value.toFixed(0), 'Calories']}
                          />
                          <Line type="monotone" dataKey="calories" stroke="#8884d8" strokeWidth={2} />
                        </LineChart>
                      </ResponsiveContainer>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Macronutrients Breakdown</CardTitle>
                    <CardDescription>Average daily protein, carbs, and fat</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="h-80">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={trends.daily.slice(-7)}>
                          <CartesianGrid strokeDasharray="3 3" />
                          <XAxis
                            dataKey="date"
                            tickFormatter={(date) => new Date(date).toLocaleDateString('en-US', { weekday: 'short' })}
                          />
                          <YAxis />
                          <Tooltip labelFormatter={(date) => new Date(date).toLocaleDateString()} />
                          <Bar dataKey="protein" fill="#8884d8" name="Protein (g)" />
                          <Bar dataKey="carbs" fill="#82ca9d" name="Carbs (g)" />
                          <Bar dataKey="fat" fill="#ffc658" name="Fat (g)" />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </CardContent>
                </Card>
              </div>
            ) : (
              <Card>
                <CardContent className="text-center py-12">
                  <TrendingUp className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                  <h3 className="text-lg font-semibold mb-2">No trends available yet</h3>
                  <p className="text-muted-foreground">
                    Track meals for a few days to see your nutrition trends.
                  </p>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="favorites" className="space-y-4">
            {favorites.length > 0 ? (
              <div className="grid gap-4">
                {favorites.map((food, index) => (
                  <Card key={index}>
                    <CardContent className="flex items-center justify-between p-4">
                      <div className="flex items-center gap-3">
                        <Star className="h-5 w-5 text-yellow-500" />
                        <div>
                          <p className="font-medium">{food.food_label}</p>
                          <p className="text-sm text-muted-foreground">
                            Usually tracked as: {food.default_portion_type}
                          </p>
                        </div>
                      </div>
                      <Badge variant="outline">
                        {food.times_used} times
                      </Badge>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <Card>
                <CardContent className="text-center py-12">
                  <Star className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                  <h3 className="text-lg font-semibold mb-2">No favorite foods yet</h3>
                  <p className="text-muted-foreground">
                    Your frequently tracked foods will appear here.
                  </p>
                </CardContent>
              </Card>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}