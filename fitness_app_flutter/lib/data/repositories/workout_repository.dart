/// Workout repository — exercises, workouts and schedule.
library;

import '../api/api_client.dart';
import '../models/parse.dart';
import '../models/workout.dart';

class WorkoutRepository {
  const WorkoutRepository(this._apiClient);

  final ApiClient _apiClient;

  Future<List<Exercise>> getExercises({String? muscleGroup}) async {
    final List<dynamic> data =
        await _apiClient.getExercises(muscleGroup: muscleGroup);
    return data
        .whereType<Map<dynamic, dynamic>>()
        .map((Map<dynamic, dynamic> json) => Exercise.fromJson(parseMap(json)))
        .toList();
  }

  Future<Exercise?> getExercise(int id) async {
    final dynamic data = await _apiClient.getExercise(id);
    if (data is Map) return Exercise.fromJson(parseMap(data));
    return null;
  }

  Future<Exercise> createExercise({
    required String name,
    String? muscleGroup,
    String? equipment,
  }) async {
    final dynamic data = await _apiClient.createExercise(<String, dynamic>{
      'name': name,
      'muscle_group': muscleGroup,
      'equipment': equipment,
    });

    if (data is Map) return Exercise.fromJson(parseMap(data));
    throw Exception('Failed to create exercise: invalid response');
  }

  Future<List<Workout>> getWorkouts({String? dateFrom, String? dateTo}) async {
    final List<dynamic> data =
        await _apiClient.getWorkouts(dateFrom: dateFrom, dateTo: dateTo);
    return data
        .whereType<Map<dynamic, dynamic>>()
        .map((Map<dynamic, dynamic> json) => Workout.fromJson(parseMap(json)))
        .toList();
  }

  Future<Workout?> getWorkout(int id) async {
    final dynamic data = await _apiClient.getWorkout(id);
    if (data is Map) return Workout.fromJson(parseMap(data));
    return null;
  }

  Future<Workout> createWorkout({
    required String date,
    required List<Map<String, dynamic>> exercises,
    String? name,
    int? durationMinutes,
    String? notes,
  }) async {
    final dynamic data = await _apiClient.createWorkout(<String, dynamic>{
      'name': name,
      'date': date,
      'duration_minutes': durationMinutes,
      'notes': notes,
      'exercises': exercises,
    });

    if (data is Map) return Workout.fromJson(parseMap(data));
    throw Exception('Failed to create workout: invalid response');
  }

  Future<void> deleteWorkout(int id) => _apiClient.deleteWorkout(id);

  Future<List<ScheduleDay>> getSchedule() async {
    final List<dynamic> data = await _apiClient.getSchedule();
    return data
        .whereType<Map<dynamic, dynamic>>()
        .map((Map<dynamic, dynamic> json) =>
            ScheduleDay.fromJson(parseMap(json)))
        .toList();
  }
}
