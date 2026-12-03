// This is a basic Flutter widget test.
//
// To perform an interaction with a widget in your test, use the WidgetTester
// utility in the flutter_test package. For example, you can send tap and scroll
// gestures. You can also use WidgetTester to find child widgets in the widget
// tree, read text, and verify that the values of widget properties are correct.

import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:go_router/go_router.dart';

import 'package:fitness_app_flutter/app/router.dart';
import 'package:fitness_app_flutter/data/models/food.dart';
import 'package:fitness_app_flutter/data/models/streak.dart';
import 'package:fitness_app_flutter/main.dart';
import 'package:fitness_app_flutter/presentation/providers/food_providers.dart';
import 'package:fitness_app_flutter/presentation/providers/streak_providers.dart';
import 'package:fitness_app_flutter/presentation/screens/profile/profile_screen.dart';

void main() {
  testWidgets('FitnessApp renders its routed content',
      (WidgetTester tester) async {
    final GoRouter router = GoRouter(
      initialLocation: '/',
      routes: <RouteBase>[
        GoRoute(
          path: '/',
          builder: (BuildContext context, GoRouterState state) =>
              const Scaffold(body: Text('Fitness app ready')),
        ),
      ],
    );
    addTearDown(router.dispose);

    await tester.pumpWidget(
      ProviderScope(
        overrides: <Override>[routerProvider.overrideWithValue(router)],
        child: const FitnessApp(),
      ),
    );
    await tester.pumpAndSettle();

    expect(find.text('Fitness app ready'), findsOneWidget);
  });

  testWidgets('Profile actions render without a Material ancestor',
      (WidgetTester tester) async {
    await tester.pumpWidget(
      ProviderScope(
        overrides: <Override>[
          streakDataProvider.overrideWith(
            (Ref ref) async => const StreakData(
              currentStreak: 0,
              longestStreak: 0,
            ),
          ),
          dailyGoalsProvider.overrideWith(
            (Ref ref) async => const DailyGoals(
              calories: 2000,
              protein: 150,
              carbs: 200,
              fat: 70,
            ),
          ),
        ],
        child: const MaterialApp(home: ProfileScreen()),
      ),
    );
    await tester.pumpAndSettle();

    expect(find.text('Reset Schedule'), findsOneWidget);
    expect(tester.takeException(), isNull);
  });
}
