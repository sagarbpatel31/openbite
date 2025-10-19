'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { TrendingUp, Users, Database, Activity } from 'lucide-react';
import { getDashboardStats } from '@/lib/api';
import Link from 'next/link';

interface DashboardStats {
  totalItems: number;
  topLabels: Array<{ label: string; count: number }>;
  calorieDistribution: Array<{ range: string; count: number }>;
}

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8'];

export default function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const data = await getDashboardStats();
        setStats(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load dashboard data');
      } finally {
        setIsLoading(false);
      }
    };

    fetchStats();
  }, []);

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
          <h1 className="text-2xl font-bold mb-4">Dashboard Error</h1>
          <p className="text-destructive">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold mb-4">OpenBite Dashboard</h1>
          <p className="text-muted-foreground">
            Community insights from our open nutrition dataset
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Meals</CardTitle>
              <Database className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {stats?.totalItems.toLocaleString() || 0}
              </div>
              <p className="text-xs text-muted-foreground">
                Contributed by our community
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Food Varieties</CardTitle>
              <Activity className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {stats?.topLabels.length || 0}+
              </div>
              <p className="text-xs text-muted-foreground">
                Different foods tracked
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Most Popular</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {stats?.topLabels[0]?.label || 'N/A'}
              </div>
              <p className="text-xs text-muted-foreground">
                {stats?.topLabels[0]?.count || 0} times tracked
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Community</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">Open Source</div>
              <p className="text-xs text-muted-foreground">
                Anonymous & privacy-first
              </p>
            </CardContent>
          </Card>
        </div>

        <div className="grid md:grid-cols-2 gap-8">
          {/* Top Foods Chart */}
          <Card>
            <CardHeader>
              <CardTitle>Most Tracked Foods</CardTitle>
              <CardDescription>
                Top 10 foods in our community dataset
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-80">
                {stats?.topLabels && stats.topLabels.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={stats.topLabels.slice(0, 10)}
                      margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis
                        dataKey="label"
                        angle={-45}
                        textAnchor="end"
                        height={100}
                        fontSize={12}
                      />
                      <YAxis />
                      <Tooltip />
                      <Bar dataKey="count" fill="#8884d8" />
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="flex items-center justify-center h-full text-muted-foreground">
                    No data available yet
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Calorie Distribution */}
          <Card>
            <CardHeader>
              <CardTitle>Meal Calorie Distribution</CardTitle>
              <CardDescription>
                How calories are distributed across meals
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-80">
                {stats?.calorieDistribution && stats.calorieDistribution.some(d => d.count > 0) ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={stats.calorieDistribution.filter(d => d.count > 0)}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        label={({ range, count }) => `${range}: ${count}`}
                        outerRadius={80}
                        fill="#8884d8"
                        dataKey="count"
                      >
                        {stats.calorieDistribution.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="flex items-center justify-center h-full text-muted-foreground">
                    No calorie data available yet
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Top Foods List */}
        <Card className="mt-8">
          <CardHeader>
            <CardTitle>Community Favorites</CardTitle>
            <CardDescription>
              Foods most frequently tracked by our users
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {stats?.topLabels.slice(0, 15).map((food, index) => (
                <div key={food.label} className="flex items-center justify-between p-3 border rounded-lg">
                  <div className="flex items-center gap-3">
                    <Badge variant="outline">#{index + 1}</Badge>
                    <span className="font-medium">{food.label}</span>
                  </div>
                  <span className="text-sm text-muted-foreground">
                    {food.count} times
                  </span>
                </div>
              )) || (
                <div className="col-span-3 text-center py-8 text-muted-foreground">
                  No foods have been tracked yet. Be the first to contribute!
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Call to Action */}
        <Card className="mt-8 bg-primary/5 border-primary/20">
          <CardHeader className="text-center">
            <CardTitle>Help Grow Our Dataset</CardTitle>
            <CardDescription>
              Every meal you track helps improve nutrition insights for everyone
            </CardDescription>
          </CardHeader>
          <CardContent className="text-center">
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/upload">
                <Button size="lg">
                  Track Your Next Meal
                </Button>
              </Link>
              <Button variant="outline" size="lg" asChild>
                <a href="https://github.com/sagarbpatel31/openbite" target="_blank" rel="noopener noreferrer">
                  View on GitHub
                </a>
              </Button>
            </div>
          </CardContent>
        </Card>

        <div className="mt-8 text-center text-sm text-muted-foreground">
          <p>
            All data is anonymized and privacy-first.
            <br />
            OpenBite is an open-source project dedicated to advancing nutrition research.
          </p>
        </div>
      </div>
    </div>
  );
}