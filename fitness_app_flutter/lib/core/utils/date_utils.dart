/// Date utilities matching the React Native app's date.ts
/// All dates stored as ISO strings 'YYYY-MM-DD' in database.
library;

import 'package:intl/intl.dart';

/// Format: 'YYYY-MM-DD' for database storage
const String dateFormat = 'yyyy-MM-dd';

/// Get today's date as ISO string (YYYY-MM-DD)
String today() => DateFormat(dateFormat).format(DateTime.now());

/// Get tomorrow's date as ISO string
String tomorrow() =>
    DateFormat(dateFormat).format(DateTime.now().add(const Duration(days: 1)));

/// Get yesterday's date as ISO string
String yesterday() => DateFormat(dateFormat)
    .format(DateTime.now().subtract(const Duration(days: 1)));

/// Add days to a date string
String addDays(String dateStr, int days) {
  final DateTime date = DateFormat(dateFormat).parse(dateStr);
  return DateFormat(dateFormat).format(date.add(Duration(days: days)));
}

/// Subtract days from a date string
String subDays(String dateStr, int days) {
  final DateTime date = DateFormat(dateFormat).parse(dateStr);
  return DateFormat(dateFormat).format(date.subtract(Duration(days: days)));
}

/// Check if dateStr is today
bool isToday(String dateStr) => dateStr == today();

/// Check if dateStr is in the past (before today)
bool isPast(String dateStr) {
  final DateTime date = DateFormat(dateFormat).parse(dateStr);
  final DateTime now = DateTime.now();
  return date.isBefore(DateTime(now.year, now.month, now.day));
}

/// Check if dateStr is in the future (after today)
bool isFuture(String dateStr) {
  final DateTime date = DateFormat(dateFormat).parse(dateStr);
  final DateTime now = DateTime.now();
  return date.isAfter(DateTime(now.year, now.month, now.day));
}

/// Format date for display (e.g., 'Mon, Jan 15')
String formatDisplay(String dateStr) {
  final DateTime date = DateFormat(dateFormat).parse(dateStr);
  return DateFormat('EEE, MMM d').format(date);
}

/// Format date for full display (e.g., 'Monday, January 15, 2024')
String formatFull(String dateStr) {
  final DateTime date = DateFormat(dateFormat).parse(dateStr);
  return DateFormat('EEEE, MMMM d, yyyy').format(date);
}

/// Get array of last N days including today (newest first)
List<String> getLastNDays(int n) {
  final List<String> days = <String>[];
  for (int i = 0; i < n; i++) {
    days.add(DateFormat(dateFormat)
        .format(DateTime.now().subtract(Duration(days: i))));
  }
  return days;
}

/// Get start of week (Monday) for a given date
String startOfWeek(String dateStr) {
  final DateTime date = DateFormat(dateFormat).parse(dateStr);
  final DateTime monday = date.subtract(Duration(days: date.weekday - 1));
  return DateFormat(dateFormat).format(monday);
}

/// Get end of week (Sunday) for a given date
String endOfWeek(String dateStr) {
  final DateTime date = DateFormat(dateFormat).parse(dateStr);
  final DateTime sunday = date.add(Duration(days: 7 - date.weekday));
  return DateFormat(dateFormat).format(sunday);
}

/// Compare two date strings (for sorting)
int compareDates(String a, String b) =>
    DateFormat(dateFormat).parse(a).compareTo(DateFormat(dateFormat).parse(b));

/// Validate date string format
bool isValidDate(String dateStr) {
  try {
    DateFormat(dateFormat).parseStrict(dateStr);
    return true;
  } on Object catch (_) {
    return false;
  }
}

/// Get weekday label (Mon, Tue, etc.)
String getWeekdayLabel(String dateStr) {
  final DateTime date = DateFormat(dateFormat).parse(dateStr);
  return DateFormat('EEE').format(date);
}

/// Get day number (1-31)
String getDayNumber(String dateStr) {
  final DateTime date = DateFormat(dateFormat).parse(dateStr);
  return DateFormat('d').format(date);
}

/// Compute program day index (0-6) based on program start date
/// This ensures a new user ALWAYS starts on Day 1 (index 0) regardless of calendar weekday
int computeProgramDayIndex(String programStartDate) {
  final DateTime start = DateFormat(dateFormat).parse(programStartDate);
  final DateTime now = DateTime.now();
  final DateTime today = DateTime(now.year, now.month, now.day);
  final DateTime startDay = DateTime(start.year, start.month, start.day);

  final int daysSinceStart = today.difference(startDay).inDays;
  return ((daysSinceStart % 7) + 7) % 7;
}
