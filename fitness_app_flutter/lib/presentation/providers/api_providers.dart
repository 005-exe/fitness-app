/// Core providers for API client, storage, and repositories.
library;

import 'package:riverpod/riverpod.dart';
import 'package:dio/dio.dart';
import '../../data/api/api_client.dart';
import '../../data/repositories/food_repository.dart';
import '../../data/repositories/recipe_repository.dart';
import '../../data/repositories/workout_repository.dart';
import '../../data/repositories/streak_repository.dart';
import '../../core/storage/storage_service.dart';

/// Dio provider
final Provider<Dio> dioProvider = Provider<Dio>((ProviderRef<Dio> ref) {
  final Dio dio = createDio();
  ref.onDispose(dio.close);
  return dio;
});

/// API Client provider
final Provider<ApiClient> apiClientProvider = Provider<ApiClient>((ProviderRef<ApiClient> ref) {
  final Dio dio = ref.watch(dioProvider);
  return ApiClient(dio);
});

/// Storage Service provider
final Provider<StorageService> storageServiceProvider = Provider<StorageService>((ProviderRef<StorageService> ref) {
  throw UnimplementedError('Use storageInitProvider to get initialized StorageService');
});

/// Initialize storage at app startup
final FutureProvider<StorageService> storageInitProvider = FutureProvider<StorageService>((FutureProviderRef<StorageService> ref) async => StorageService.init());

/// Food Repository provider
final Provider<FoodRepository> foodRepositoryProvider = Provider<FoodRepository>((ProviderRef<FoodRepository> ref) {
  final ApiClient apiClient = ref.watch(apiClientProvider);
  final StorageService storage = ref.watch(storageServiceProvider);
  return FoodRepository(apiClient, storage);
});

/// Recipe Repository provider
final Provider<RecipeRepository> recipeRepositoryProvider = Provider<RecipeRepository>((ProviderRef<RecipeRepository> ref) {
  final ApiClient apiClient = ref.watch(apiClientProvider);
  return RecipeRepository(apiClient);
});

/// Workout Repository provider
final Provider<WorkoutRepository> workoutRepositoryProvider = Provider<WorkoutRepository>((ProviderRef<WorkoutRepository> ref) {
  final ApiClient apiClient = ref.watch(apiClientProvider);
  return WorkoutRepository(apiClient);
});

/// Streak Repository provider
final Provider<StreakRepository> streakRepositoryProvider = Provider<StreakRepository>((ProviderRef<StreakRepository> ref) {
  final ApiClient apiClient = ref.watch(apiClientProvider);
  return StreakRepository(apiClient);
});