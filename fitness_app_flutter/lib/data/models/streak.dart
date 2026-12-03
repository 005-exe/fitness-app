/// Streak models with Freezed for immutability and JSON serialization.
library;

import 'package:freezed_annotation/freezed_annotation.dart';

part 'streak.freezed.dart';
part 'streak.g.dart';

@freezed
abstract class StreakData with _$StreakData {
  const factory StreakData({
    @JsonKey(name: 'current_streak') required int currentStreak,
    @JsonKey(name: 'longest_streak') required int longestStreak,
    @JsonKey(name: 'last_active_date') String? lastActiveDate, // ISO date of last workout or rest day
    // Computed fields (may come from API or be calculated client-side)
    @Default(0) int workoutDaysThisWeek,
    @Default(7) int weeklyTarget,
    @Default(0) int restDaysThisWeek,
    @Default(0) int restDaysThisMonth,
  }) = _StreakData;

  factory StreakData.fromJson(Map<String, dynamic> json) => _$StreakDataFromJson(json);
}

@freezed
abstract class RestDay with _$RestDay {
  const factory RestDay({
    required int id,
    required int userId,
    required String date, // ISO date string
    required String createdAt,
  }) = _RestDay;

  factory RestDay.fromJson(Map<String, dynamic> json) => _$RestDayFromJson(json);
}

/// Add rest day request
@freezed
abstract class AddRestDayRequest with _$AddRestDayRequest {
  const factory AddRestDayRequest({
    required String date,
  }) = _AddRestDayRequest;

  factory AddRestDayRequest.fromJson(Map<String, dynamic> json) => _$AddRestDayRequestFromJson(json);
}