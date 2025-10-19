const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

export interface FoodCandidate {
  label: string;
  confidence: number;
}

export interface PortionItem {
  label: string;
  portion: string;
  density: 'light' | 'medium' | 'dense';
  grams: number;
}

export interface NutritionTotals {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  fiber?: number;
}

export interface SmartTweak {
  text: string;
  deltas: {
    calories: number;
    protein: number;
    carbs: number;
    fat: number;
  };
}

export interface AnalyzeResponse {
  candidates: FoodCandidate[];
}

export interface TotalsResponse {
  totals: NutritionTotals;
  tweak: SmartTweak;
  breakdown: Array<{
    label: string;
    grams: number;
    nutrition: NutritionTotals;
  }>;
}

export interface ContributePayload {
  items: PortionItem[];
  totals: NutritionTotals;
  timestamp: string;
}

class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
    this.name = 'ApiError';
  }
}

async function apiRequest<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const url = `${API_BASE_URL}${endpoint}`;

  const response = await fetch(url, {
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
    ...options,
  });

  // For contribute endpoint, we want to parse the JSON even on 500 responses
  // to check if it's a service unavailability vs actual error
  if (endpoint === '/contribute' && response.status === 500) {
    try {
      const errorData = await response.json();
      return errorData as T;
    } catch {
      throw new ApiError(response.status, `API Error: ${response.statusText}`);
    }
  }

  if (!response.ok) {
    throw new ApiError(response.status, `API Error: ${response.statusText}`);
  }

  return response.json();
}

export async function analyze(imageUrl: string): Promise<AnalyzeResponse> {
  return apiRequest<AnalyzeResponse>('/analyze', {
    method: 'POST',
    body: JSON.stringify({ imageUrl }),
  });
}

export async function calculateTotals(items: PortionItem[]): Promise<TotalsResponse> {
  return apiRequest<TotalsResponse>('/totals', {
    method: 'POST',
    body: JSON.stringify({ items }),
  });
}

export async function contribute(payload: ContributePayload): Promise<{
  success: boolean;
  message?: string;
  stats?: {
    itemsContributed: number;
    totalCalories: number;
  };
}> {
  return apiRequest<{
    success: boolean;
    message?: string;
    stats?: {
      itemsContributed: number;
      totalCalories: number;
    };
  }>('/contribute', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function getDashboardStats(): Promise<{
  totalItems: number;
  uniqueFoodCount: number;
  topLabels: Array<{ label: string; count: number }>;
  calorieDistribution: Array<{ range: string; count: number }>;
}> {
  return apiRequest('/public/stats');
}