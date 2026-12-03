/// API configuration constants.
/// Defaults to the local development server for Windows and Web.
library;

class ApiConstants {
  /// Base URL for the API.
  /// Override for Android emulators or physical devices with --dart-define.
  /// Android emulators use http://10.0.2.2:3000/api; physical devices use the
  /// development computer's LAN IP.
  static const String baseUrl = String.fromEnvironment(
    'API_BASE_URL',
    defaultValue: 'http://localhost:3000/api',
  );

  /// Timeout for API requests
  static const Duration connectTimeout = Duration(seconds: 15);
  static const Duration receiveTimeout = Duration(seconds: 15);

  /// Endpoints
  static const String health = '/health';

  // Foods
  static const String foods = '/foods';
  static const String foodLogs = '/food-logs';
  static const String foodLogsSummary = '/food-logs/summary';
  static const String goals = '/goals';

  // Recipes
  static const String recipes = '/recipes';

  // Exercises & Workouts
  static const String exercises = '/exercises';
  static const String workouts = '/workouts';
  static const String schedule = '/schedule';

  // Streaks
  static const String streaks = '/streaks';
  static const String streaksRestDay = '/streaks/rest-day';
  static const String streaksRestDays = '/streaks/rest-days';
}

/// Helper to build full URL
String buildUrl(String endpoint, {Map<String, dynamic>? queryParams}) {
  final Uri uri = Uri.parse('${ApiConstants.baseUrl}$endpoint');
  if (queryParams != null && queryParams.isNotEmpty) {
    final Map<String, String> params = <String, String>{};
    queryParams.forEach((String key, dynamic value) {
      if (value != null) {
        params[key] = value.toString();
      }
    });
    return uri.replace(queryParameters: params).toString();
  }
  return uri.toString();
}
