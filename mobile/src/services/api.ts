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
  // Web builds on Vercel use a same-origin relative base ("/api") so the
  // Vercel rewrite can proxy requests; native keeps the absolute LAN URL.
  const isRelative = API_BASE_URL.startsWith('/');
  const url = new URL(
    `${API_BASE_URL}${endpoint}`,
    isRelative ? 'http://relative.local' : undefined,
  );
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        url.searchParams.append(key, String(value));
      }
    });
  }
  return isRelative ? `${url.pathname}${url.search}` : url.toString();
}

// Fields that MySQL returns as DECIMAL strings but should be numbers in TypeScript
const NUMERIC_FIELDS = new Set<string>([
  // Food
  'calories_per_100g',
  'protein_per_100g',
  'carbs_per_100g',
  'fat_per_100g',
  // FoodLog
  'quantity_grams',
  'calories',
  'protein',
  'carbs',
  'fat',
  // Recipe
  'total_calories',
  'total_protein',
  'total_carbs',
  'total_fat',
  'calories_per_serving',
  'protein_per_serving',
  'carbs_per_serving',
  'fat_per_serving',
  'servings',
  // RecipeIngredient
  // (uses same field names as above: quantity_grams, calories, protein, carbs, fat)
  // DailySummary / DailyGoals
  // (uses same field names: calories, protein, carbs, fat)
  // WorkoutSet
  'weight_kg',
  'reps',
  // StreakData
  'current_streak',
  'longest_streak',
]);

/**
 * Recursively convert known numeric string fields to numbers.
 * Only touches fields in NUMERIC_FIELDS set; leaves everything else unchanged.
 */
function convertNumericStrings(obj: unknown): unknown {
  if (obj === null || obj === undefined) {
    return obj;
  }

  if (Array.isArray(obj)) {
    return obj.map(convertNumericStrings);
  }

  if (typeof obj === 'object') {
    const result: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(obj as Record<string, unknown>)) {
      if (NUMERIC_FIELDS.has(key) && typeof value === 'string') {
        const parsed = Number(value);
        result[key] = Number.isNaN(parsed) ? value : parsed;
      } else {
        result[key] = convertNumericStrings(value);
      }
    }
    return result;
  }

  return obj;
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

  const data = isJson ? await response.json() : await response.text();
  return convertNumericStrings(data) as T;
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
  list: (params?: { search?: string; category?: string; limit?: number; offset?: number }) => {
    const search = params?.search?.trim();
    // Return empty array without calling API when search is empty/whitespace
    if (search === '') {
      return Promise.resolve([] as Food[]);
    }
    // Match backend validation (limit is an int 1-100, offset an int >= 0)
    const limit = Math.min(100, Math.max(1, Math.floor(params?.limit ?? 50)));
    const offset = Math.max(0, Math.floor(params?.offset ?? 0));
    const parts = [`limit=${limit}`, `offset=${offset}`];
    if (search) parts.push(`search=${encodeURIComponent(search)}`);
    if (params?.category) parts.push(`category=${encodeURIComponent(params.category)}`);
    return api.get<Food[]>(`/foods?${parts.join('&')}`);
  },
  get: (id: number) => api.get<Food>(`/foods/${id}`),
  log: (data: { food_id: number; quantity_grams: number; meal_type: string; date: string }) =>
    api.post<FoodLog>('/food-logs', data),
  getDailySummary: (date: string) => api.get<DailySummary>(`/food-logs/summary`, { date }),
  getDailyLogs: (date: string) => api.get<FoodLog[]>('/food-logs', { date }),
  deleteLog: (id: number) => api.delete(`/food-logs/${id}`),
  updateGoals: (goals: DailyGoals) => api.put<DailyGoals>('/goals', goals),
  getGoals: () => api.get<DailyGoals>('/goals'),
};

export const recipeApi = {
  list: (params?: { saved?: boolean }) => api.get<Recipe[]>('/recipes', params),
  get: (id: number) => api.get<Recipe>(`/recipes/${id}`),
  create: (data: Partial<Recipe> & { ingredients: { food_id: number; quantity_grams: number }[] }) =>
    api.post<Recipe>('/recipes', data),
  save: (recipeId: number) => api.post<{ id: number }>(`/recipes/${recipeId}/save`, {}),
  unsave: (recipeId: number) => api.delete(`/recipes/${recipeId}/save`),
  log: (recipeId: number, data: { servings: number; date: string; meal_type: string }) =>
    api.post<FoodLog>(`/recipes/${recipeId}/log`, data),
};

export const workoutApi = {
  listExercises: (params?: { muscle_group?: string }) => api.get<Exercise[]>('/exercises', params),
  getExercise: (id: number) => api.get<Exercise>(`/exercises/${id}`),
  createExercise: (data: { name: string; muscle_group?: string; equipment?: string }) =>
    api.post<Exercise>('/exercises', data),
  list: (params?: { date_from?: string; date_to?: string }) => api.get<Workout[]>('/workouts', params),
  get: (id: number) => api.get<Workout>(`/workouts/${id}`),
  create: (data: { name?: string; date: string; duration_minutes?: number; notes?: string; exercises: { exercise_id: number; sets: { reps: number; weight_kg: number }[] }[] }) =>
    api.post<Workout>('/workouts', data),
  update: (id: number, data: { name?: string; date: string; duration_minutes?: number; notes?: string; exercises: { exercise_id: number; sets: { reps: number; weight_kg: number }[] }[] }) =>
    api.put<Workout>(`/workouts/${id}`, data),
  delete: (id: number) => api.delete(`/workouts/${id}`),
};

export const streakApi = {
  get: () => api.get<StreakData>('/streaks'),
  addRestDay: (date: string) => api.post<RestDay>('/streaks/rest-day', { date }),
  removeRestDay: (date: string) => api.delete(`/streaks/rest-day?date=${encodeURIComponent(date)}`),
  getRestDays: (dateFrom: string, dateTo: string) => api.get<string[]>(`/streaks/rest-days`, { date_from: dateFrom, date_to: dateTo }),
};