/// Streak repository — streak status and rest days.
library;

import '../api/api_client.dart';
import '../models/parse.dart';
import '../models/streak.dart';

class StreakRepository {
  const StreakRepository(this._apiClient);

  final ApiClient _apiClient;

  Future<StreakData> getStreak() async {
    final dynamic data = await _apiClient.getStreak();
    if (data is Map) return StreakData.fromJson(parseMap(data));
    throw Exception('Failed to load streak: invalid response');
  }

  Future<RestDay> addRestDay(String date) async {
    final dynamic data =
        await _apiClient.addRestDay(<String, dynamic>{'date': date});
    if (data is Map) return RestDay.fromJson(parseMap(data));
    throw Exception('Failed to add rest day: invalid response');
  }

  Future<void> removeRestDay(String date) => _apiClient.removeRestDay(date);

  Future<List<String>> getRestDays(String dateFrom, String dateTo) async {
    final List<dynamic> data =
        await _apiClient.getRestDays(dateFrom: dateFrom, dateTo: dateTo);
    return data.map((dynamic d) => d.toString()).toList();
  }
}
