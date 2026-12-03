/// Workout repository - handles workout and exercise data operations.
library;

import '../api/api_client.dart';
import '../models/workout.dart';

class WorkoutRepository {
  final ApiClient _apiClient;

  WorkoutRepository(this._apiClient);

  /// Get all exercises
  Future<List<Exercise>> getExercises({String? muscleGroup}) async {
    final List<dynamic> data =
        await _apiClient.getExercises(muscleGroup: muscleGroup);
    return data
        .map((json) => Exercise.fromJson(json as Map<String, dynamic>))
        .toList();
  }

  /// Get a single exercise by ID
  Future<Exercise?> getExercise(int id) async {
    final data = await _apiClient.getExercise(id);
    if (data is Map<String, dynamic>) {
      return Exercise.fromJson(data);
    }
    return null;
  }

  /// Create a custom exercise
  Future<Exercise> createExercise({
    required String name,
    String? muscleGroup,
    String? equipment,
  }) async {
    final data = await _apiClient.createExercise(<String, dynamic>{
      'name': name,
      'muscle_group': muscleGroup,
      'equipment': equipment,
    });

    if (data is Map<String, dynamic>) {
      return Exercise.fromJson(data);
    }
    throw Exception('Failed to create exercise: Invalid response');
  }

  /// Get workouts with optional date range
  Future<List<Workout>> getWorkouts({String? dateFrom, String? dateTo}) async {
    final List<dynamic> data =
        await _apiClient.getWorkouts(dateFrom: dateFrom, dateTo: dateTo);
    return data
        .map((json) => Workout.fromJson(json as Map<String, dynamic>))
        .toList();
  }

  /// Get a single workout by ID
  Future<Workout?> getWorkout(int id) async {
    final data = await _apiClient.getWorkout(id);
    if (data is Map<String, dynamic>) {
      return Workout.fromJson(data);
    }
    return null;
  }

  /// Create a workout
  Future<Workout> createWorkout({
    required String date,
    required List<CreateWorkoutExercise> exercises,
    String? name,
    int? durationMinutes,
    String? notes,
  }) async {
    final CreateWorkoutRequest request = CreateWorkoutRequest(
      name: name,
      date: date,
      durationMinutes: durationMinutes,
      notes: notes,
      exercises: exercises,
    );

    final data = await _apiClient.createWorkout(request.toJson());
    if (data is Map<String, dynamic>) {
      return Workout.fromJson(data);
    }
    throw Exception('Failed to create workout: Invalid response');
  }

  /// Update a workout
  Future<Workout> updateWorkout({
    required int id,
    required String date,
    required List<CreateWorkoutExercise> exercises,
    String? name,
    int? durationMinutes,
    String? notes,
  }) async {
    final CreateWorkoutRequest request = UpdateWorkoutRequest(
      name: name,
      date: date,
      durationMinutes: durationMinutes,
      notes: notes,
      exercises: exercises,
    );

    final data = await _apiClient.updateWorkout(id, request.toJson());
    if (data is Map<String, dynamic>) {
      return Workout.fromJson(data);
    }
    throw Exception('Failed to update workout: Invalid response');
  }

  /// Delete a workout
  Future<void> deleteWorkout(int id) async {
    await _apiClient.deleteWorkout(id);
  }

  /// Get weekly schedule (for program display)
  Future<List<ScheduleDay>> getSchedule() async {
    final List<dynamic> data = await _apiClient.getSchedule();
    return data
        .map((json) => ScheduleDay.fromJson(json as Map<String, dynamic>))
        .toList();
  }
}
