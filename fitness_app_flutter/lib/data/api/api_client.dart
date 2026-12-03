/// Dio API client configuration with interceptors for error handling and logging.
library;

import 'package:dio/dio.dart';
import 'package:flutter/foundation.dart';

import '../../core/constants/api_constants.dart';

/// Base API client using Dio directly
class ApiClient {
  final Dio _dio;

  ApiClient(this._dio);

  // Health
  Future<Map<String, dynamic>> healthCheck() async {
    final Response<dynamic> response = await _dio.get(ApiConstants.health);
    return response.data as Map<String, dynamic>;
  }

  // Foods
  Future<List<dynamic>> getFoods({String? search, String? category}) async {
    final Map<String, dynamic> queryParams = <String, dynamic>{};
    if (search != null) queryParams['search'] = search;
    if (category != null) queryParams['category'] = category;
    final Response<dynamic> response =
        await _dio.get(ApiConstants.foods, queryParameters: queryParams);
    return response.data as List<dynamic>;
  }

  Future<dynamic> getFood(int id) async {
    final Response<dynamic> response =
        await _dio.get('${ApiConstants.foods}/$id');
    return response.data;
  }

  Future<dynamic> logFood(Map<String, dynamic> body) async {
    final Response<dynamic> response =
        await _dio.post(ApiConstants.foodLogs, data: body);
    return response.data;
  }

  Future<dynamic> getDailySummary(String date) async {
    final Response<dynamic> response = await _dio.get(
        ApiConstants.foodLogsSummary,
        queryParameters: <String, dynamic>{'date': date});
    return response.data;
  }

  Future<List<dynamic>> getDailyLogs(String date) async {
    final Response<dynamic> response = await _dio.get(ApiConstants.foodLogs,
        queryParameters: <String, dynamic>{'date': date});
    return response.data as List<dynamic>;
  }

  Future<void> deleteFoodLog(int id) async {
    await _dio.delete('${ApiConstants.foodLogs}/$id');
  }

  Future<dynamic> updateGoals(Map<String, dynamic> body) async {
    final Response<dynamic> response =
        await _dio.put(ApiConstants.goals, data: body);
    return response.data;
  }

  Future<dynamic> getGoals() async {
    final Response<dynamic> response = await _dio.get(ApiConstants.goals);
    return response.data;
  }

  // Recipes
  Future<List<dynamic>> getRecipes({bool? saved}) async {
    final Map<String, dynamic> queryParams = <String, dynamic>{};
    if (saved != null) queryParams['saved'] = saved;
    final Response<dynamic> response =
        await _dio.get(ApiConstants.recipes, queryParameters: queryParams);
    return response.data as List<dynamic>;
  }

  Future<dynamic> getRecipe(int id) async {
    final Response<dynamic> response =
        await _dio.get('${ApiConstants.recipes}/$id');
    return response.data;
  }

  Future<dynamic> createRecipe(Map<String, dynamic> body) async {
    final Response<dynamic> response =
        await _dio.post(ApiConstants.recipes, data: body);
    return response.data;
  }

  Future<dynamic> saveRecipe(int id) async {
    final Response<dynamic> response =
        await _dio.post('${ApiConstants.recipes}/$id/save');
    return response.data;
  }

  Future<void> unsaveRecipe(int id) async {
    await _dio.delete('${ApiConstants.recipes}/$id/save');
  }

  Future<dynamic> logRecipe(int id, Map<String, dynamic> body) async {
    final Response<dynamic> response =
        await _dio.post('${ApiConstants.recipes}/$id/log', data: body);
    return response.data;
  }

  // Exercises
  Future<List<dynamic>> getExercises({String? muscleGroup}) async {
    final Map<String, dynamic> queryParams = <String, dynamic>{};
    if (muscleGroup != null) queryParams['muscle_group'] = muscleGroup;
    final Response<dynamic> response =
        await _dio.get(ApiConstants.exercises, queryParameters: queryParams);
    return response.data as List<dynamic>;
  }

  Future<dynamic> getExercise(int id) async {
    final Response<dynamic> response =
        await _dio.get('${ApiConstants.exercises}/$id');
    return response.data;
  }

  Future<dynamic> createExercise(Map<String, dynamic> body) async {
    final Response<dynamic> response =
        await _dio.post(ApiConstants.exercises, data: body);
    return response.data;
  }

  // Workouts
  Future<List<dynamic>> getWorkouts({String? dateFrom, String? dateTo}) async {
    final Map<String, dynamic> queryParams = <String, dynamic>{};
    if (dateFrom != null) queryParams['date_from'] = dateFrom;
    if (dateTo != null) queryParams['date_to'] = dateTo;
    final Response<dynamic> response =
        await _dio.get(ApiConstants.workouts, queryParameters: queryParams);
    return response.data as List<dynamic>;
  }

  Future<dynamic> getWorkout(int id) async {
    final Response<dynamic> response =
        await _dio.get('${ApiConstants.workouts}/$id');
    return response.data;
  }

  Future<dynamic> createWorkout(Map<String, dynamic> body) async {
    final Response<dynamic> response =
        await _dio.post(ApiConstants.workouts, data: body);
    return response.data;
  }

  Future<dynamic> updateWorkout(int id, Map<String, dynamic> body) async {
    final Response<dynamic> response =
        await _dio.put('${ApiConstants.workouts}/$id', data: body);
    return response.data;
  }

  Future<void> deleteWorkout(int id) async {
    await _dio.delete('${ApiConstants.workouts}/$id');
  }

  Future<List<dynamic>> getSchedule() async {
    final Response<dynamic> response = await _dio.get(ApiConstants.schedule);
    return response.data as List<dynamic>;
  }

  // Streaks
  Future<dynamic> getStreak() async {
    final Response<dynamic> response = await _dio.get(ApiConstants.streaks);
    return response.data;
  }

  Future<dynamic> addRestDay(Map<String, dynamic> body) async {
    final Response<dynamic> response =
        await _dio.post(ApiConstants.streaksRestDay, data: body);
    return response.data;
  }

  Future<void> removeRestDay(String date) async {
    await _dio.delete(ApiConstants.streaksRestDay,
        queryParameters: <String, dynamic>{'date': date});
  }

  Future<List<dynamic>> getRestDays(
      {required String dateFrom, required String dateTo}) async {
    final Response<dynamic> response = await _dio
        .get(ApiConstants.streaksRestDays, queryParameters: <String, dynamic>{
      'date_from': dateFrom,
      'date_to': dateTo,
    });
    return response.data as List<dynamic>;
  }
}

/// Create a configured Dio instance
Dio createDio() {
  final Dio dio = Dio(BaseOptions(
    baseUrl: ApiConstants.baseUrl,
    connectTimeout: ApiConstants.connectTimeout,
    receiveTimeout: ApiConstants.receiveTimeout,
    headers: <String, dynamic>{
      'Content-Type': 'application/json',
      'Accept': 'application/json',
    },
    validateStatus: (int? status) => status != null && status < 500,
  ));

  // Add logging interceptor in debug mode
  dio.interceptors.add(LogInterceptor(
    requestBody: true,
    responseBody: true,
    logPrint: (Object obj) => debugPrint('[DIO] $obj'),
  ));

  // Add error handling interceptor
  dio.interceptors.add(InterceptorsWrapper(
    onError: (DioException error, ErrorInterceptorHandler handler) {
      // Convert Dio errors to more readable format
      if (error.response != null) {
        final dynamic data = error.response?.data;
        String message = 'HTTP ${error.response?.statusCode}';
        if (data is Map && data.containsKey('error')) {
          message = data['error'].toString();
        } else if (data is String) {
          message = data;
        }
        debugPrint('[API Error] $message');
      } else {
        debugPrint('[API Error] ${error.message}');
      }
      handler.next(error);
    },
  ));

  return dio;
}
