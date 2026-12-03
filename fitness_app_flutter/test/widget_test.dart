// Smoke tests for the Flutter fitness app shell and the profile tab.

import 'package:fitness_app_flutter/app/router.dart';
import 'package:fitness_app_flutter/main.dart';
import 'package:fitness_app_flutter/presentation/screens/profile/profile_screen.dart';
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:go_router/go_router.dart';

void main() {
  testWidgets('FitnessApp renders its routed content', (
    WidgetTester tester,
  ) async {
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

  testWidgets('Profile renders the schedule reset card', (
    WidgetTester tester,
  ) async {
    await tester.pumpWidget(
      const MaterialApp(home: ProfileScreen()),
    );
    await tester.pump(const Duration(milliseconds: 500));
    await tester.pumpAndSettle();

    expect(find.text('Schedule'), findsOneWidget);
    expect(find.text('Reset Schedule to Default'), findsOneWidget);
    expect(tester.takeException(), isNull);
  });
}
