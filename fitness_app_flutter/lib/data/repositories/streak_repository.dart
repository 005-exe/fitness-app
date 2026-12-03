/// Streak repository - handles streak and rest day data operations.
library;

import 'package:riverpod/riverpod.dart';
import '../api/api_client.dart';
import '../models/streak.dart';
import '../../presentation/providers/api_providers.dart';

class StreakRepository {
  final ApiClient _apiClient;

  StreakRepository(this._apiClient);

  /// Get streak data
  Future<StreakData> getStreak() async {
    final data = await _apiClient.getStreak();
    if (data is Map<String, dynamic>) {
      return StreakData.fromJson(data);
    }
    throw Exception('Failed to fetch streak: Invalid response');
  }

  /// Add a rest day
  Future<RestDay> addRestDay(String date) async {
    final data = await _apiClient.addRestDay(<String, dynamic>{'date': date});
    if (data is Map<String, dynamic>) {
      return RestDay.fromJson(data);
    }
    throw Exception('Failed to add rest day: Invalid response');
  }

  /// Remove a rest day
  Future<void> removeRestDay(String date) async {
    await _apiClient.removeRestDay(date);
  }

  /// Get rest days in a date range
  Future<List<String>> getRestDays(String dateFrom, String dateTo) async {
    final List<dynamic> data =
        await _apiClient.getRestDays(dateFrom: dateFrom, dateTo: dateTo);
    return data.map((d) => d.toString()).toList();
  }
}

/// Riverpod provider for StreakRepository
final Provider<StreakRepository> streakRepositoryProvider =
    Provider<StreakRepository>((ProviderRef<StreakRepository> ref) {
  final ApiClient apiClient = ref.watch(apiClientProvider);
  return StreakRepository(apiClient);
});
