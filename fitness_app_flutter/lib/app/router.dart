/// GoRouter configuration for the 5-tab layout used by the React Native app:
/// Dashboard, Food, Recipes, Workouts, Profile.
library;

import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../core/constants/design_tokens.dart';
import '../presentation/screens/dashboard/dashboard_screen.dart';
import '../presentation/screens/food/food_screen.dart';
import '../presentation/screens/profile/profile_screen.dart';
import '../presentation/screens/recipes/recipes_screen.dart';
import '../presentation/screens/workouts/workouts_screen.dart';
import '../presentation/widgets/desktop_rail.dart';

final Provider<GoRouter> routerProvider =
    Provider<GoRouter>((Ref ref) => GoRouter(
          initialLocation: '/dashboard',
          routes: <RouteBase>[
            ShellRoute(
              builder:
                  (BuildContext context, GoRouterState state, Widget child) =>
                      AppShell(child: child),
              routes: <RouteBase>[
                GoRoute(
                  path: '/dashboard',
                  builder: (BuildContext context, GoRouterState state) =>
                      const DashboardScreen(),
                ),
                GoRoute(
                  path: '/food',
                  builder: (BuildContext context, GoRouterState state) =>
                      const FoodScreen(),
                ),
                GoRoute(
                  path: '/recipes',
                  builder: (BuildContext context, GoRouterState state) =>
                      const RecipesScreen(),
                ),
                GoRoute(
                  path: '/workouts',
                  builder: (BuildContext context, GoRouterState state) =>
                      const WorkoutsScreen(),
                ),
                GoRoute(
                  path: '/profile',
                  builder: (BuildContext context, GoRouterState state) =>
                      const ProfileScreen(),
                ),
              ],
            ),
          ],
          errorBuilder: (BuildContext context, GoRouterState state) => Scaffold(
            backgroundColor: AppColors.canvas,
            body: Center(
              child: Text(
                'Route not found: ${state.uri}',
                style: AppText.body,
              ),
            ),
          ),
        ));

/// Scaffold that hosts the five destinations.
/// Phone/tablet: bottom navigation bar. Desktop: persistent left rail.
/// The GoRouter routes are unchanged in both cases.
class AppShell extends StatelessWidget {
  const AppShell({required this.child, super.key});

  final Widget child;

  @override
  Widget build(BuildContext context) {
    final bool isDesktop =
        MediaQuery.sizeOf(context).width >= AppLayout.desktopBreakpoint;

    return Scaffold(
      backgroundColor: AppColors.canvas,
      body: isDesktop
          ? Row(
              crossAxisAlignment: CrossAxisAlignment.stretch,
              children: <Widget>[
                const DesktopRail(),
                const VerticalDivider(width: 1, color: AppColors.border),
                Expanded(child: child),
              ],
            )
          : child,
      bottomNavigationBar: isDesktop ? null : const AppBottomNavBar(),
    );
  }
}

class _NavItem {
  const _NavItem(this.path, this.label, this.activeIcon, this.icon);

  final String path;
  final String label;
  final IconData activeIcon;
  final IconData icon;
}

/// Bottom tab bar reproducing `mobile/app/(tabs)/_layout.tsx`.
class AppBottomNavBar extends StatelessWidget {
  const AppBottomNavBar({super.key});

  static const List<_NavItem> _tabs = <_NavItem>[
    _NavItem('/dashboard', 'Dashboard', Icons.home, Icons.home_outlined),
    _NavItem('/food', 'Food', Icons.restaurant, Icons.restaurant_outlined),
    _NavItem('/recipes', 'Recipes', Icons.menu_book, Icons.menu_book_outlined),
    _NavItem(
        '/workouts', 'Workouts', Icons.fitness_center, Icons.fitness_center),
    _NavItem('/profile', 'Profile', Icons.person, Icons.person_outline),
  ];

  @override
  Widget build(BuildContext context) {
    final String location = GoRouterState.of(context).uri.path;
    final int selectedIndex =
        _tabs.indexWhere((_NavItem tab) => location.startsWith(tab.path));

    return Container(
      decoration: const BoxDecoration(
        color: AppColors.surface,
        border: Border(top: BorderSide(color: AppColors.border)),
      ),
      child: SafeArea(
        top: false,
        child: SizedBox(
          height: 58,
          child: Padding(
            padding: const EdgeInsets.symmetric(horizontal: 4, vertical: 4),
            child: Row(
              children: List<Widget>.generate(_tabs.length, (int index) {
                final _NavItem tab = _tabs[index];
                final bool selected = index == selectedIndex;

                return Expanded(
                  child: GestureDetector(
                    behavior: HitTestBehavior.opaque,
                    onTap: () {
                      if (!selected) context.go(tab.path);
                    },
                    child: Center(
                      child: AnimatedContainer(
                        duration: const Duration(milliseconds: 180),
                        height: 44,
                        decoration: BoxDecoration(
                          color: selected
                              ? AppColors.surfaceMuted
                              : Colors.transparent,
                          borderRadius: BorderRadius.circular(AppRadius.pill),
                        ),
                        child: Column(
                          mainAxisAlignment: MainAxisAlignment.center,
                          children: <Widget>[
                            Icon(
                              selected ? tab.activeIcon : tab.icon,
                              size: 20,
                              color: selected
                                  ? AppColors.textPrimary
                                  : AppColors.textMuted,
                            ),
                            const SizedBox(height: 2),
                            Text(
                              tab.label,
                              style: TextStyle(
                                fontSize: 11,
                                fontWeight: selected
                                    ? FontWeight.w700
                                    : FontWeight.w500,
                                color: selected
                                    ? AppColors.textPrimary
                                    : AppColors.textMuted,
                              ),
                            ),
                          ],
                        ),
                      ),
                    ),
                  ),
                );
              }),
            ),
          ),
        ),
      ),
    );
  }
}
