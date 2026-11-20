/**
 * Thin wrapper around fetch for API calls.
 * Reads base URL from EXPO_PUBLIC_API_URL (set in .env).
 */

// Get API base URL from Expo env (available at runtime via process.env)
// Note: In Expo, EXPO_PUBLIC_* vars are inlined at build time, so we use a fallback
const API_BASE_URL =
  // @ts-ignore - Expo inlines this at build time
  typeof process !== 'undefined' && process.env?.EXPO_PUBLIC_API_URL
    ? // @ts-ignore
      process.env.EXPO_PUBLIC_API_URL
    : 'http://192.168.1.XXX:3000/api'; // fallback, replace in .env

interface RequestOptions extends RequestInit {
  params?: Record<string, string | number | boolean | undefined>;
}

function buildUrl(endpoint: string, params?: Record<string, string | number | boolean | undefined>): string {
  const url = new URL(`${API_BASE_URL}${endpoint}`);
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        url.searchParams.append(key, String(value));
      }
    });
  }
  return url.toString();
}

async function request<T>(endpoint: string, options: RequestOptions = {}): Promise<T> {
  const { params, headers, ...fetchOptions } = options;
  const url = buildUrl(endpoint, params);

  const defaultHeaders: HeadersInit = {
    'Content-Type': 'application/json',
    ...headers,
  };

  const response = await fetch(url, {
    ...fetchOptions,
    headers: defaultHeaders,
  });

  // Handle non-JSON responses
  const contentType = response.headers.get('content-type');
  const isJson = contentType?.includes('application/json');

  if (!response.ok) {
    const errorData = isJson ? await response.json() : await response.text();
    throw new Error(errorData?.error || `HTTP ${response.status}: ${response.statusText}`);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return isJson ? response.json() : response.text() as Promise<T>;
}

export const api = {
  get: <T>(endpoint: string, params?: RequestOptions['params']) =>
    request<T>(endpoint, { method: 'GET', params }),

  post: <T>(endpoint: string, body: unknown) =>
    request<T>(endpoint, { method: 'POST', body: JSON.stringify(body) }),

  put: <T>(endpoint: string, body: unknown) =>
    request<T>(endpoint, { method: 'PUT', body: JSON.stringify(body) }),

  patch: <T>(endpoint: string, body: unknown) =>
    request<T>(endpoint, { method: 'PATCH', body: JSON.stringify(body) }),

  delete: <T>(endpoint: string) =>
    request<T>(endpoint, { method: 'DELETE' }),
};

// ============================================
// TYPED API FUNCTIONS (add as we build endpoints)
// ============================================

import type { Food, FoodLog, DailySummary, DailyGoals, Recipe, Workout, Exercise, StreakData, RestDay } from '../types';

export const foodApi = {
  list: (params?: { search?: string; category?: string }) => api.get<Food[]>('/foods', params),
  get: (id: number) => api.get<Food>(`/foods/${id}`),
  log: (data: { food_id: number; quantity_grams: number; meal_type: string; date: string }) =>
    api.post<FoodLog>('/food-logs', data),
  getDailySummary: (date: string) => api.get<DailySummary>(`/food-logs/summary`, { date }),
  updateGoals: (goals: DailyGoals) => api.put<DailyGoals>('/goals', goals),
  getGoals: () => api.get<DailyGoals>('/goals'),
};

export const recipeApi = {
  list: (params?: { saved?: boolean }) => api.get<Recipe[]>('/recipes', params),
  get: (id: number) => api.get<Recipe>(`/recipes/${id}`),
  create: (data: Partial<Recipe> & { ingredients: { food_id: number; quantity_grams: number }[] }) =>
    api.post<Recipe>('/recipes', data),
  save: (recipeId: number) => api.post<{ id: number }>(`/recipes/${recipeId}/save`),
  unsave: (recipeId: number) => api.delete(`/recipes/${recipeId}/save`),
  log: (recipeId: number, data: { servings: number; date: string; meal_type: string }) =>
    api.post<FoodLog>(`/recipes/${recipeId}/log`, data),
};

export const workoutApi = {
  listExercises: (params?: { muscle_group?: string }) => api.get<Exercise[]>('/exercises', params),
  getExercise: (id: number) => api.get<Exercise>(`/exercises/${id}`),
  list: (params?: { date_from?: string; date_to?: string }) => api.get<Workout[]>('/workouts', params),
  get: (id: number) => api.get<Workout>(`/workouts/${id}`),
  create: (data: { name?: string; date: string; exercises: { exercise_id: number; sets: { reps: number; weight_kg: number }[] }[] }) =>
    api.post<Workout>('/workouts', data),
};

export const streakApi = {
  get: () => api.get<StreakData>('/streaks'),
  addRestDay: (date: string) => api.post<RestDay>('/streaks/rest-day', { date }),
  removeRestDay: (date: string) => api.delete(`/streaks/rest-day`, { date }),
};