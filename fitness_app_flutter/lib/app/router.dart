/// GoRouter configuration for the fitness app.
/// Matches the 5-tab structure from the React Native version:
/// Dashboard, Food, Recipes, Workouts, Profile.
library;

import 'package:flutter/material.dart';
import 'package:flutter/cupertino.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import '../../core/constants/design_tokens.dart'
    show AppColors, AppSpacing, AppTypography, AppComponentTokens;
import '../../presentation/screens/dashboard/dashboard_screen.dart';
import '../../presentation/screens/food/food_screen.dart';
import '../../presentation/screens/recipes/recipes_screen.dart';
import '../../presentation/screens/workouts/workouts_screen.dart';
import '../../presentation/screens/profile/profile_screen.dart';

/// GoRouter provider with all routes configured.
final Provider<GoRouter> routerProvider = Provider<GoRouter>((ProviderRef<GoRouter> ref) => GoRouter(
    initialLocation: '/dashboard',
    routes: <RouteBase>[
      ShellRoute(
        builder: (BuildContext context, GoRouterState state, Widget child) => ScaffoldWithNavBar(child: child),
        routes: <RouteBase>[
          GoRoute(
            path: '/dashboard',
            builder: (BuildContext context, GoRouterState state) => const DashboardScreen(),
          ),
          GoRoute(
            path: '/food',
            builder: (BuildContext context, GoRouterState state) => const FoodScreen(),
          ),
          GoRoute(
            path: '/recipes',
            builder: (BuildContext context, GoRouterState state) => const RecipesScreen(),
          ),
          GoRoute(
            path: '/workouts',
            builder: (BuildContext context, GoRouterState state) => const WorkoutsScreen(),
          ),
          GoRoute(
            path: '/profile',
            builder: (BuildContext context, GoRouterState state) => const ProfileScreen(),
          ),
        ],
      ),
      // Modal routes (full-screen dialogs)
      GoRoute(
        path: '/food/search',
        builder: (BuildContext context, GoRouterState state) => const FoodSearchScreen(),
        pageBuilder: (BuildContext context, GoRouterState state) => CustomTransitionPage(
          key: state.pageKey,
          child: const FoodSearchScreen(),
          transitionsBuilder: (BuildContext context, Animation<double> animation, Animation<double> secondaryAnimation, Widget child) => SlideTransition(
              position: Tween<Offset>(
                begin: const Offset(0, 1),
                end: Offset.zero,
              ).animate(animation),
              child: child,
            ),
        ),
      ),
      GoRoute(
        path: '/food/log/:foodId',
        builder: (BuildContext context, GoRouterState state) {
          final int foodId = int.parse(state.pathParameters['foodId']!);
          return LogFoodScreen(foodId: foodId);
        },
      ),
      GoRoute(
        path: '/recipes/create',
        builder: (BuildContext context, GoRouterState state) => const CreateRecipeScreen(),
      ),
      GoRoute(
        path: '/recipes/detail/:recipeId',
        builder: (BuildContext context, GoRouterState state) {
          final int recipeId = int.parse(state.pathParameters['recipeId']!);
          return RecipeDetailScreen(recipeId: recipeId);
        },
      ),
      GoRoute(
        path: '/workouts/log/:exerciseId',
        builder: (BuildContext context, GoRouterState state) {
          final int exerciseId = int.parse(state.pathParameters['exerciseId']!);
          return LogWorkoutScreen(exerciseId: exerciseId);
        },
      ),
      GoRoute(
        path: '/workouts/create-exercise',
        builder: (BuildContext context, GoRouterState state) => const CreateCustomExerciseScreen(),
      ),
      GoRoute(
        path: '/profile/goals',
        builder: (BuildContext context, GoRouterState state) => const GoalsEditorScreen(),
      ),
    ],
    errorBuilder: (BuildContext context, GoRouterState state) => Scaffold(
      body: Center(
        child: Text('Route not found: ${state.uri}'),
      ),
    ),
  ));

/// Wrapper scaffold that shows the bottom navigation bar.
class ScaffoldWithNavBar extends ConsumerWidget {
  final Widget child;

  const ScaffoldWithNavBar({required this.child, super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) => CupertinoScaffold(child: child);
}

/// Simple Cupertino-style scaffold with bottom nav bar.
class CupertinoScaffold extends ConsumerWidget {
  final Widget child;

  const CupertinoScaffold({required this.child, super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) => CupertinoPageScaffold(
      child: Stack(
        children: <Widget>[
          child,
          const Positioned(
            left: 0,
            right: 0,
            bottom: 0,
            child: BottomNavBar(),
          ),
        ],
      ),
    );
}

/// Bottom navigation bar matching React Native design.
class BottomNavBar extends ConsumerWidget {
  const BottomNavBar({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final String location = GoRouterState.of(context).uri.toString();
    final bool isDark = Theme.of(context).brightness == Brightness.dark;

    final List<_NavItem> tabs = <_NavItem>[
      const _NavItem('/dashboard', 'Dashboard', CupertinoIcons.house_fill),
      const _NavItem('/food', 'Food', CupertinoIcons.cart_fill),
      const _NavItem('/recipes', 'Recipes', CupertinoIcons.book_fill),
      const _NavItem('/workouts', 'Workouts', CupertinoIcons.chart_bar_fill),
      const _NavItem('/profile', 'Profile', CupertinoIcons.person_fill),
    ];

    return Container(
      height: AppComponentTokens.tabBarHeight,
      decoration: BoxDecoration(
        color: isDark ? AppColors.surfaceElevatedDark : AppColors.surfaceElevated,
        border: Border(
          top: BorderSide(
            color: isDark ? AppColors.borderDark : AppColors.border,
            width: 0.5,
          ),
        ),
        boxShadow: <BoxShadow>[
          BoxShadow(
            color: Colors.black.withValues(alpha: isDark ? 0.3 : 0.05),
            blurRadius: 10,
            offset: const Offset(0, -2),
          ),
        ],
      ),
      child: SafeArea(
        top: false,
        child: Row(
          mainAxisAlignment: MainAxisAlignment.spaceAround,
          children: tabs.map((_NavItem tab) {
            final bool isSelected = location.startsWith(tab.path);
            final Color selectedColor = AppColors.accent;
            final Color unselectedColor = isDark
                ? AppColors.textMutedDark
                : AppColors.textMuted;

            return Expanded(
              child: CupertinoButton(
                padding: EdgeInsets.zero,
                onPressed: () {
                  if (!isSelected) {
                    context.go(tab.path);
                  }
                },
                child: Column(
                  mainAxisSize: MainAxisSize.min,
                  children: <Widget>[
                    Icon(
                      tab.icon,
                      size: AppComponentTokens.tabBarIconSize,
                      color: isSelected ? selectedColor : unselectedColor,
                    ),
                    SizedBox(height: AppSpacing.space0),
                    Text(
                      tab.label,
                      style: AppTypography.labelSmall.copyWith(
                        fontSize: AppComponentTokens.tabBarLabelSize,
                        fontWeight: isSelected ? FontWeight.w600 : FontWeight.w400,
                        color: isSelected ? selectedColor : unselectedColor,
                      ),
                    ),
                  ],
                ),
              ),
            );
          }).toList(),
        ),
      ),
    );
  }
}

class _NavItem {
  final String path;
  final String label;
  final IconData icon;

  const _NavItem(this.path, this.label, this.icon);
}

// Placeholder screens for modal routes - will be implemented later
class FoodSearchScreen extends StatelessWidget {
  const FoodSearchScreen({super.key});

  @override
  Widget build(BuildContext context) => CupertinoPageScaffold(
      navigationBar: CupertinoNavigationBar(
        middle: const Text('Search Foods'),
        leading: CupertinoNavigationBarBackButton(
          onPressed: () => context.pop(),
        ),
      ),
      child: const Center(child: Text('Food Search - TODO')),
    );
}

class LogFoodScreen extends StatelessWidget {
  final int foodId;

  const LogFoodScreen({required this.foodId, super.key});

  @override
  Widget build(BuildContext context) => CupertinoPageScaffold(
      navigationBar: CupertinoNavigationBar(
        middle: const Text('Log Food'),
        leading: CupertinoNavigationBarBackButton(
          onPressed: () => context.pop(),
        ),
      ),
      child: Center(child: Text('Log Food $foodId - TODO')),
    );
}

class CreateRecipeScreen extends StatelessWidget {
  const CreateRecipeScreen({super.key});

  @override
  Widget build(BuildContext context) => CupertinoPageScaffold(
      navigationBar: CupertinoNavigationBar(
        middle: const Text('Create Recipe'),
        leading: CupertinoNavigationBarBackButton(
          onPressed: () => context.pop(),
        ),
      ),
      child: const Center(child: Text('Create Recipe - TODO')),
    );
}

class RecipeDetailScreen extends StatelessWidget {
  final int recipeId;

  const RecipeDetailScreen({required this.recipeId, super.key});

  @override
  Widget build(BuildContext context) => CupertinoPageScaffold(
      navigationBar: CupertinoNavigationBar(
        middle: const Text('Recipe Detail'),
        leading: CupertinoNavigationBarBackButton(
          onPressed: () => context.pop(),
        ),
      ),
      child: Center(child: Text('Recipe Detail $recipeId - TODO')),
    );
}

class LogWorkoutScreen extends StatelessWidget {
  final int exerciseId;

  const LogWorkoutScreen({required this.exerciseId, super.key});

  @override
  Widget build(BuildContext context) => CupertinoPageScaffold(
      navigationBar: CupertinoNavigationBar(
        middle: const Text('Log Workout'),
        leading: CupertinoNavigationBarBackButton(
          onPressed: () => context.pop(),
        ),
      ),
      child: Center(child: Text('Log Workout $exerciseId - TODO')),
    );
}

class CreateCustomExerciseScreen extends StatelessWidget {
  const CreateCustomExerciseScreen({super.key});

  @override
  Widget build(BuildContext context) => CupertinoPageScaffold(
      navigationBar: CupertinoNavigationBar(
        middle: const Text('Create Exercise'),
        leading: CupertinoNavigationBarBackButton(
          onPressed: () => context.pop(),
        ),
      ),
      child: const Center(child: Text('Create Custom Exercise - TODO')),
    );
}

class GoalsEditorScreen extends StatelessWidget {
  const GoalsEditorScreen({super.key});

  @override
  Widget build(BuildContext context) => CupertinoPageScaffold(
      navigationBar: CupertinoNavigationBar(
        middle: const Text('Edit Goals'),
        leading: CupertinoNavigationBarBackButton(
          onPressed: () => context.pop(),
        ),
      ),
      child: const Center(child: Text('Goals Editor - TODO')),
    );
}