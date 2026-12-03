// Screen-level smoke tests: every tab is rendered with a canned API response so
// layout/constraint regressions surface without a running server.

import 'dart:convert';
import 'dart:typed_data';

import 'package:dio/dio.dart';
import 'package:fitness_app_flutter/core/constants/design_tokens.dart';
import 'package:fitness_app_flutter/core/storage/storage_service.dart';
import 'package:fitness_app_flutter/presentation/providers/api_providers.dart';
import 'package:fitness_app_flutter/presentation/screens/dashboard/dashboard_screen.dart';
import 'package:fitness_app_flutter/presentation/screens/food/food_screen.dart';
import 'package:fitness_app_flutter/presentation/screens/profile/profile_screen.dart';
import 'package:fitness_app_flutter/presentation/screens/recipes/recipes_screen.dart';
import 'package:fitness_app_flutter/presentation/screens/workouts/workouts_screen.dart';
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:shared_preferences/shared_preferences.dart';

/// Returns canned JSON for the handful of endpoints the screens call.
class _FakeAdapter implements HttpClientAdapter {
  @override
  void close({bool force = false}) {}

  @override
  Future<ResponseBody> fetch(
    RequestOptions options,
    Stream<Uint8List>? requestStream,
    Future<void>? cancelFuture,
  ) async {
    final String path = options.uri.path;

    if (path.contains('/streaks/rest-days')) {
      return _json(<dynamic>[]);
    }
    if (path.contains('/streaks')) {
      return _json(<String, dynamic>{
        'current_streak': 4,
        'longest_streak': 11,
      });
    }
    if (path.contains('/food-logs/summary')) {
      return _json(<String, dynamic>{
        'date': '2026-12-02',
        'calories': 1250,
        'protein': 95,
        'carbs': 130,
        'fat': 42,
        'goals': <String, dynamic>{
          'calories': 2200,
          'protein': 150,
          'carbs': 220,
          'fat': 70,
        },
      });
    }
    if (path.contains('/food-logs')) {
      return _json(<dynamic>[
        <String, dynamic>{
          'id': 1,
          'user_id': 1,
          'food_id': 1,
          'quantity_grams': '150',
          'meal_type': 'breakfast',
          'logged_date': '2026-12-02',
          'created_at': '2026-12-02T08:00:00.000Z',
          'food_name': 'Oats',
          'calories': 389,
          'protein': 16.9,
          'carbs': 66.3,
          'fat': 6.9,
        },
      ]);
    }
    if (path.contains('/goals')) {
      return _json(<String, dynamic>{
        'calories': 2200,
        'protein': 150,
        'carbs': 220,
        'fat': 70,
      });
    }
    if (path.contains('/foods')) {
      return _json(<dynamic>[
        <String, dynamic>{
          'id': 1,
          'name': 'Oats',
          'calories_per_100g': '389',
          'protein_per_100g': '16.9',
          'carbs_per_100g': '66.3',
          'fat_per_100g': '6.9',
          'category': 'grains',
        },
      ]);
    }
    if (path.contains('/recipes')) {
      return _json(<dynamic>[
        <String, dynamic>{
          'id': 1,
          'name': 'Protein Pancakes',
          'description': 'Fluffy and high protein.',
          'servings': 2,
          'instructions': 'Mix and fry.',
          'created_by': 1,
          'created_at': '2026-12-01T00:00:00.000Z',
          'total_calories': '520',
          'total_protein': '40',
          'total_carbs': '55',
          'total_fat': '14',
          'calories_per_serving': '260',
          'protein_per_serving': '20',
          'carbs_per_serving': '27.5',
          'fat_per_serving': '7',
          'is_saved': 1,
          'ingredients': <dynamic>[],
        },
      ]);
    }
    if (path.contains('/exercises')) {
      return _json(<dynamic>[
        <String, dynamic>{
          'id': 1,
          'name': 'Bench Press',
          'muscle_group': 'chest',
          'equipment': 'barbell',
        },
      ]);
    }
    if (path.contains('/workouts')) {
      return _json(<dynamic>[
        <String, dynamic>{
          'id': 1,
          'user_id': 1,
          'name': 'Push',
          'workout_date': '2026-12-02',
          'duration_minutes': 45,
          'notes': null,
          'is_completed': 1,
          'created_at': '2026-12-02T18:00:00.000Z',
          'exercises': <dynamic>[],
        },
      ]);
    }
    return _json(<dynamic>[]);
  }

  ResponseBody _json(Object body) => ResponseBody.fromString(
        jsonEncode(body),
        200,
        headers: <String, List<String>>{
          Headers.contentTypeHeader: <String>[Headers.jsonContentType],
        },
      );
}

void main() {
  TestWidgetsFlutterBinding.ensureInitialized();

  late StorageService storage;

  setUp(() async {
    SharedPreferences.setMockInitialValues(<String, Object>{});
    storage = await StorageService.init();
  });

  Widget host(Widget screen) {
    final Dio dio = Dio(
      BaseOptions(
        baseUrl: 'http://localhost:3000/api',
        validateStatus: (int? status) => status != null && status < 500,
      ),
    )..httpClientAdapter = _FakeAdapter();

    return ProviderScope(
      overrides: <Override>[
        dioProvider.overrideWithValue(dio),
        storageServiceProvider.overrideWithValue(storage),
      ],
      child: MaterialApp(
        theme: AppTheme.light(),
        home: Scaffold(body: screen),
      ),
    );
  }

  testWidgets('Dashboard screen renders streak, macros and activity', (
    WidgetTester tester,
  ) async {
    await tester.pumpWidget(host(const DashboardScreen()));
    await tester.pumpAndSettle();

    expect(find.text('BEST EVER'), findsOneWidget);
    expect(find.text('CURRENT STREAK'), findsOneWidget);
    expect(tester.takeException(), isNull);
  });

  testWidgets('Food screen renders foods and today log', (
    WidgetTester tester,
  ) async {
    await tester.pumpWidget(host(const FoodScreen()));
    await tester.pumpAndSettle();

    expect(find.text("Today's log"), findsOneWidget);
    expect(find.text('Oats'), findsWidgets);
    expect(tester.takeException(), isNull);
  });

  testWidgets('Recipes screen renders saved recipes', (
    WidgetTester tester,
  ) async {
    await tester.pumpWidget(host(const RecipesScreen()));
    await tester.pumpAndSettle();

    expect(find.text('Saved recipes'), findsOneWidget);
    expect(find.text('Protein Pancakes'), findsOneWidget);
    expect(tester.takeException(), isNull);
  });

  testWidgets('Workouts screen renders the 7-day schedule', (
    WidgetTester tester,
  ) async {
    await tester.pumpWidget(host(const WorkoutsScreen()));
    await tester.pumpAndSettle();

    expect(find.text('Day 1'), findsWidgets);
    expect(find.text('Day 7'), findsOneWidget);
    expect(tester.takeException(), isNull);
  });

  testWidgets('Profile screen renders', (WidgetTester tester) async {
    await tester.pumpWidget(host(const ProfileScreen()));
    await tester.runAsync(() => Future<void>.delayed(const Duration(milliseconds: 100)));
    await tester.pump(const Duration(seconds: 2));
    await tester.pumpAndSettle();

    expect(find.text('Reset Schedule to Default'), findsOneWidget);
    expect(tester.takeException(), isNull);
  });
}
