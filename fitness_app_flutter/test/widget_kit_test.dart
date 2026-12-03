// Render smoke tests for the shared widget kit. Each widget is pumped inside a
// scroll view (as the real screens use it) to catch unbounded-constraint bugs.

import 'package:fitness_app_flutter/core/constants/design_tokens.dart';
import 'package:fitness_app_flutter/core/constants/schedule_constants.dart';
import 'package:fitness_app_flutter/data/models/food.dart';
import 'package:fitness_app_flutter/data/models/recipe.dart';
import 'package:fitness_app_flutter/data/models/workout.dart';
import 'package:fitness_app_flutter/presentation/widgets/activity_grid.dart';
import 'package:fitness_app_flutter/presentation/widgets/food_row.dart';
import 'package:fitness_app_flutter/presentation/widgets/nutrition_summary_card.dart';
import 'package:fitness_app_flutter/presentation/widgets/recipe_card.dart';
import 'package:fitness_app_flutter/presentation/widgets/schedule_day_card.dart';
import 'package:fitness_app_flutter/presentation/widgets/streak_summary_card.dart';
import 'package:fitness_app_flutter/presentation/widgets/workout_summary_card.dart';
import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';

Widget _host(Widget child) => MaterialApp(
      theme: AppTheme.light(),
      home: Scaffold(
        body: SingleChildScrollView(child: child),
      ),
    );

void main() {
  testWidgets('StreakSummaryCard renders inside a scroll view', (
    WidgetTester tester,
  ) async {
    await tester.pumpWidget(
      _host(
        const StreakSummaryCard(
          currentStreak: 3,
          longestStreak: 12,
          activityByDate: <String, DayStatus>{
            '2026-12-01': DayStatus.workout,
          },
        ),
      ),
    );
    await tester.pumpAndSettle();

    expect(find.text('BEST STREAK'), findsOneWidget);
    expect(find.text('CURRENT STREAK'), findsOneWidget);
    expect(tester.takeException(), isNull);
  });

  testWidgets('Nutrition + Workout summary cards render', (
    WidgetTester tester,
  ) async {
    await tester.pumpWidget(
      _host(
        Column(
          children: <Widget>[
            NutritionSummaryCard(
              calories: 1200,
              protein: 90,
              carbs: 140,
              fat: 40,
              goalCalories: 2200,
              goalProtein: 150,
              goalCarbs: 220,
              goalFat: 70,
              onEditGoals: () {},
            ),
            WorkoutSummaryCard(
              workout: null,
              dayLabel: 'Day 1',
              focus: 'Push',
              isRestDay: false,
              onTap: () {},
            ),
            const ActivityGrid(activityByDate: <String, DayStatus>{}),
          ],
        ),
      ),
    );
    await tester.pumpAndSettle();

    expect(tester.takeException(), isNull);
  });

  testWidgets('ScheduleDayCard renders in rest mode', (
    WidgetTester tester,
  ) async {
    final ScheduleDay day = buildInitialSchedule().last;
    await tester.pumpWidget(
      _host(
        ScheduleDayCard(
          day: day,
          index: 6,
          isExpanded: true,
          isCurrentDay: false,
          isSwapSource: false,
          currentDayLabel: 'Day 1',
          onHeaderTap: () {},
          onHeaderLongPress: () {},
          onToggleDayType: () {},
          onEditExercise: (int index) {},
          onRemoveExercise: (int index) {},
          onAdd: () {},
          onApplyTemplate: (String template) {},
          onLog: () {},
        ),
      ),
    );
    await tester.pumpAndSettle();

    expect(find.text('Training Day'), findsOneWidget);
    expect(tester.takeException(), isNull);
  });

  testWidgets('Recipe and food rows render', (WidgetTester tester) async {
    const Food food = Food(
      id: 1,
      name: 'Chicken Breast',
      caloriesPer100g: 165,
      proteinPer100g: 31,
      carbsPer100g: 0,
      fatPer100g: 3.6,
    );
    const Recipe recipe = Recipe(
      id: 1,
      name: 'Test Recipe',
      instructions: 'Mix.',
      servings: 2,
      isSaved: true,
      createdBy: 1,
      createdAt: '2026-12-01',
    );

    await tester.pumpWidget(
      _host(
        Column(
          children: <Widget>[
            FoodRow(
              food: food,
              onTap: () {},
              onLongPress: () {},
            ),
            RecipeCard(recipe: recipe, onTap: () {}),
          ],
        ),
      ),
    );
    await tester.pumpAndSettle();

    expect(find.text('Test Recipe'), findsOneWidget);
    expect(tester.takeException(), isNull);
  });
}
