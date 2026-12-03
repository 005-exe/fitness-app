/// Streak-related state providers using Riverpod.
library;

import 'package:riverpod/riverpod.dart';
import 'package:riverpod_annotation/riverpod_annotation.dart';
import '../../data/models/streak.dart';
import '../../data/repositories/streak_repository.dart';
import '../../core/utils/date_utils.dart'
    show today;

part 'streak_providers.g.dart';

/// Streak data from server
@riverpod
Future<StreakData> streakData(Ref ref) async {
  final StreakRepository repository = ref.watch(streakRepositoryProvider);
  return repository.getStreak();
}

/// Rest days in current month (for calendar display)
@riverpod
Future<List<String>> restDaysThisMonth(Ref ref) async {
  final StreakRepository repository = ref.watch(streakRepositoryProvider);
  final DateTime now = DateTime.now();
  final DateTime startOfMonth = DateTime(now.year, now.month);
  final DateTime endOfMonth = DateTime(now.year, now.month + 1, 0);

  final String dateFrom = startOfMonth.toIso8601String().split('T').first;
  final String dateTo = endOfMonth.toIso8601String().split('T').first;

  return repository.getRestDays(dateFrom, dateTo);
}

/// Rest days for 30-day grid (from today - 29 days to today)
@riverpod
Future<List<String>> restDaysForGrid(Ref ref) async {
  final StreakRepository repository = ref.watch(streakRepositoryProvider);
  final String todayStr = today();
  final DateTime todayDate = DateTime.parse(todayStr);
  final DateTime startDate = todayDate.subtract(const Duration(days: 29));

  final String dateFrom = startDate.toIso8601String().split('T').first;
  final String dateTo = todayStr;

  return repository.getRestDays(dateFrom, dateTo);
}

/// Add rest day loading state
@riverpod
class AddRestDayLoading extends _$AddRestDayLoading {
  @override
  bool build() => false;

  void setLoading(bool loading) => state = loading;
}

/// Remove rest day loading state
@riverpod
class RemoveRestDayLoading extends _$RemoveRestDayLoading {
  @override
  bool build() => false;

  void setLoading(bool loading) => state = loading;
}

/// Rest day modal state (for adding rest day)
@riverpod
class RestDayModalState extends _$RestDayModalState {
  @override
  String build() => today();

  void setDate(String date) => state = date;

  void setToday() => state = today();
}