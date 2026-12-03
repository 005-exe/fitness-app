/// Storage service with three-tier fallback:
/// 1. SharedPreferences (primary, persistent)
/// 2. In-memory Map (fallback if SharedPreferences fails)
///
/// This matches the React Native app's safe storage wrapper pattern.
library;

import 'package:flutter/foundation.dart';
import 'package:shared_preferences/shared_preferences.dart';

class StorageService {
  SharedPreferences? _prefs;
  final Map<String, String> _memoryCache = <String, String>{};
  bool _prefsAvailable = true;
  bool _warnedFallback = false;

  /// Initialize the storage service. Call this once at app startup.
  static Future<StorageService> init() async {
    final StorageService service = StorageService();
    try {
      service._prefs = await SharedPreferences.getInstance();
      service._prefsAvailable = true;
    } on Object catch (e) {
      service._prefsAvailable = false;
      debugPrint('SharedPreferences unavailable, using in-memory fallback: $e');
    }
    return service;
  }

  /// Get a string value
  Future<String?> getString(String key) async {
    if (_prefsAvailable && _prefs != null) {
      try {
        return _prefs!.getString(key);
      } on Object catch (e) {
        _prefsAvailable = false;
        if (!_warnedFallback) {
          _warnedFallback = true;
          debugPrint(
              'SharedPreferences read failed, falling back to memory: $e');
        }
      }
    }
    return _memoryCache[key];
  }

  /// Set a string value
  Future<bool> setString(String key, String value) async {
    _memoryCache[key] = value; // Always cache in memory for fast reads

    if (_prefsAvailable && _prefs != null) {
      try {
        return await _prefs!.setString(key, value);
      } on Object catch (e) {
        _prefsAvailable = false;
        if (!_warnedFallback) {
          _warnedFallback = true;
          debugPrint('SharedPreferences write failed, using memory only: $e');
        }
      }
    }
    return true; // Memory write always succeeds
  }

  /// Get an int value
  Future<int?> getInt(String key) async {
    final String? str = await getString(key);
    if (str == null) return null;
    return int.tryParse(str);
  }

  /// Set an int value
  Future<bool> setInt(String key, int value) async =>
      setString(key, value.toString());

  /// Get a bool value
  Future<bool?> getBool(String key) async {
    final String? str = await getString(key);
    if (str == null) return null;
    return str == 'true';
  }

  /// Set a bool value
  Future<bool> setBool(String key, {required bool value}) async =>
      setString(key, value.toString());

  /// Get a double value
  Future<double?> getDouble(String key) async {
    final String? str = await getString(key);
    if (str == null) return null;
    return double.tryParse(str);
  }

  /// Set a double value
  Future<bool> setDouble(String key, double value) async =>
      setString(key, value.toString());

  /// Remove a key
  Future<bool> remove(String key) async {
    _memoryCache.remove(key);

    if (_prefsAvailable && _prefs != null) {
      try {
        return await _prefs!.remove(key);
      } on Object catch (_) {
        _prefsAvailable = false;
      }
    }
    return true;
  }

  /// Clear all storage
  Future<bool> clear() async {
    _memoryCache.clear();

    if (_prefsAvailable && _prefs != null) {
      try {
        return await _prefs!.clear();
      } on Object catch (_) {
        _prefsAvailable = false;
      }
    }
    return true;
  }

  /// Check if a key exists
  Future<bool> containsKey(String key) async {
    if (_prefsAvailable && _prefs != null) {
      try {
        return _prefs!.containsKey(key);
      } on Object catch (_) {
        // Fall through to memory
      }
    }
    return _memoryCache.containsKey(key);
  }

  /// Get all keys
  Future<Set<String>> getKeys() async {
    if (_prefsAvailable && _prefs != null) {
      try {
        return _prefs!.getKeys();
      } on Object catch (_) {
        // Fall through to memory
      }
    }
    return _memoryCache.keys.toSet();
  }
}
