/// Persistence helpers for the locally stored 7-day workout schedule and the
/// program start date (identical keys and JSON shape to the React Native app).
library;

import 'dart:convert';

import '../constants/schedule_constants.dart';
import '../constants/storage_keys.dart';
import '../storage/storage_service.dart';
import '../../data/models/workout.dart';

import 'date_utils.dart';

/// Loads the persisted schedule, falling back to the premade template when
/// nothing valid has been stored yet.
Future<List<ScheduleDay>> loadSchedule(StorageService storage) async {
  final List<ScheduleDay> fallback = buildInitialSchedule();
  final String? raw = await storage.getString(StorageKeys.workoutSchedule);
  if (raw == null || raw.isEmpty) return fallback;

  try {
    final dynamic decoded = jsonDecode(raw);
    if (decoded is! List || decoded.length != 7) return fallback;
    return decoded
        .whereType<Map<dynamic, dynamic>>()
        .map((Map<dynamic, dynamic> day) => ScheduleDay.fromJson(
              day.map(
                (dynamic k, dynamic v) =>
                    MapEntry<String, dynamic>(k.toString(), v),
              ),
            ))
        .toList();
  } on Object catch (_) {
    return fallback;
  }
}

Future<void> saveSchedule(
  StorageService storage,
  List<ScheduleDay> schedule,
) async {
  await storage.setString(
    StorageKeys.workoutSchedule,
    jsonEncode(schedule.map((ScheduleDay day) => day.toJson()).toList()),
  );
}

/// Loads `program_start_date`, initialising it to today on first run.
Future<String> loadProgramStartDate(StorageService storage) async {
  final String? stored = await storage.getString(StorageKeys.programStartDate);
  if (stored != null && stored.isNotEmpty) return stored;

  final String start = today();
  await storage.setString(StorageKeys.programStartDate, start);
  return start;
}

/// Today's index in the 7-day program cycle (0 = Day 1).
int programDayIndex(String programStartDate) {
  if (programStartDate.isEmpty) return 0;
  return computeProgramDayIndex(programStartDate);
}
