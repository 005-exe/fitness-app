/// Display-formatting helpers shared by every screen.
library;

/// Formats a number the way the React Native app renders it:
/// integers keep no decimal part, everything else keeps one decimal.
String fmtNum(num value) {
  if (!value.isFinite) return '0';
  if (value == value.roundToDouble()) return value.toInt().toString();
  return value.toStringAsFixed(1);
}

/// Formats a macro value as grams, e.g. `12.5g P`.
String fmtGram(num value, String unit) => '${fmtNum(value)}g $unit';

/// Formats a macro value with one decimal, e.g. `12.5 g P` (recipe screens).
String fmtMacro(num? value, [String unit = 'g']) {
  if (value == null) return '—';
  return '${fmtNum(value)} $unit';
}

/// Title-cases a raw muscle group / equipment string.
String titleCase(String value) {
  if (value.isEmpty) return value;
  return value[0].toUpperCase() + value.substring(1);
}

/// Plural helper: `1 serving` / `2 servings`.
String plural(int count, String singular, [String? pluralForm]) {
  if (count == 1) return '$count $singular';
  return '$count ${pluralForm ?? '${singular}s'}';
}
