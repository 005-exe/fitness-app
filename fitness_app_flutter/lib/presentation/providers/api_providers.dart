/// Core Riverpod providers: Dio client, API client, storage and repositories.
///
/// Deliberately codegen-free — a small, explicit object graph is easier to
/// follow and keeps `flutter analyze` clean.
library;

import 'package:dio/dio.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../core/storage/storage_service.dart';
import '../../data/api/api_client.dart';
import '../../data/repositories/food_repository.dart';
import '../../data/repositories/recipe_repository.dart';
import '../../data/repositories/streak_repository.dart';
import '../../data/repositories/workout_repository.dart';

final Provider<Dio> dioProvider = Provider<Dio>((Ref ref) {
  final Dio dio = createDio();
  ref.onDispose(dio.close);
  return dio;
});

final Provider<ApiClient> apiClientProvider =
    Provider<ApiClient>((Ref ref) => ApiClient(ref.watch(dioProvider)));

/// Overridden in `main()` with the initialized storage instance.
final Provider<StorageService> storageServiceProvider =
    Provider<StorageService>((Ref ref) {
  throw UnimplementedError(
      'storageServiceProvider must be overridden in main()');
});

final Provider<FoodRepository> foodRepositoryProvider =
    Provider<FoodRepository>((Ref ref) => FoodRepository(
          ref.watch(apiClientProvider),
          ref.watch(storageServiceProvider),
        ));

final Provider<RecipeRepository> recipeRepositoryProvider =
    Provider<RecipeRepository>(
        (Ref ref) => RecipeRepository(ref.watch(apiClientProvider)));

final Provider<WorkoutRepository> workoutRepositoryProvider =
    Provider<WorkoutRepository>(
        (Ref ref) => WorkoutRepository(ref.watch(apiClientProvider)));

final Provider<StreakRepository> streakRepositoryProvider =
    Provider<StreakRepository>(
        (Ref ref) => StreakRepository(ref.watch(apiClientProvider)));
