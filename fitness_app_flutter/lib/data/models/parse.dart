/// Small, dependency-free coercion helpers used by all model `fromJson`
/// constructors. The API returns MySQL DECIMAL values as strings, so every
/// numeric field must tolerate `num`, `String` or `null`.
library;

int parseInt(dynamic value, [int fallback = 0]) {
  if (value == null) return fallback;
  if (value is int) return value;
  if (value is num) return value.toInt();
  return int.tryParse(value.toString()) ?? fallback;
}

double parseDouble(dynamic value, [double fallback = 0]) {
  if (value == null) return fallback;
  if (value is double) return value;
  if (value is num) return value.toDouble();
  return double.tryParse(value.toString()) ?? fallback;
}

String parseString(dynamic value, [String fallback = '']) {
  if (value == null) return fallback;
  return value.toString();
}

String? parseStringOrNull(dynamic value) {
  if (value == null) return null;
  final String text = value.toString();
  return text.isEmpty ? null : text;
}

bool parseBool(dynamic value, {bool fallback = false}) {
  if (value == null) return fallback;
  if (value is bool) return value;
  if (value is num) return value != 0;
  final String text = value.toString().toLowerCase();
  return text == 'true' || text == '1';
}

Map<String, dynamic> parseMap(dynamic value) {
  if (value is Map<String, dynamic>) return value;
  if (value is Map) {
    return value.map(
      (dynamic k, dynamic v) => MapEntry<String, dynamic>(k.toString(), v),
    );
  }
  return <String, dynamic>{};
}

List<dynamic> parseList(dynamic value) {
  if (value is List) return value;
  return <dynamic>[];
}
