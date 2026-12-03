/// Streak and rest-day models.
library;

import 'parse.dart';

class StreakData {
  const StreakData({
    required this.currentStreak,
    required this.longestStreak,
    this.lastActiveDate,
  });

  final int currentStreak;
  final int longestStreak;
  final String? lastActiveDate;

  factory StreakData.fromJson(Map<String, dynamic> json) => StreakData(
        currentStreak: parseInt(json['current_streak']),
        longestStreak: parseInt(json['longest_streak']),
        lastActiveDate: parseStringOrNull(json['last_active_date']),
      );
}

class RestDay {
  const RestDay({
    required this.id,
    required this.userId,
    required this.date,
    required this.createdAt,
  });

  final int id;
  final int userId;
  final String date;
  final String createdAt;

  factory RestDay.fromJson(Map<String, dynamic> json) => RestDay(
        id: parseInt(json['id']),
        userId: parseInt(json['user_id']),
        date: parseString(json['date']),
        createdAt: parseString(json['created_at']),
      );
}
