/// Persistent left navigation for Flutter Web on wide viewports.
/// Reuses the same five GoRouter destinations as the mobile bottom bar,
/// so navigation state and routes stay identical across device classes.
library;

import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';

import '../../core/constants/design_tokens.dart';

class DesktopRail extends StatelessWidget {
  const DesktopRail({super.key});

  static const List<_RailDestination> _destinations = <_RailDestination>[
    _RailDestination('/', 'Dashboard', Icons.home, Icons.home_outlined),
    _RailDestination(
        '/food', 'Food', Icons.restaurant, Icons.restaurant_outlined),
    _RailDestination(
        '/recipes', 'Recipes', Icons.menu_book, Icons.menu_book_outlined),
    _RailDestination('/workouts', 'Workouts', Icons.fitness_center,
        Icons.fitness_center_outlined),
    _RailDestination('/profile', 'Profile', Icons.person, Icons.person_outline),
  ];

  @override
  Widget build(BuildContext context) {
    final String location = GoRouterState.of(context).uri.path;
    int selected = _destinations.indexWhere(
      (_RailDestination destination) => location == destination.path,
    );
    if (selected < 0) selected = 0;

    return Container(
      width: AppLayout.railWidth,
      decoration: const BoxDecoration(
        color: AppColors.surface,
        border: Border(right: BorderSide(color: AppColors.border)),
      ),
      child: NavigationRail(
        extended: true,
        minWidth: AppLayout.railWidth,
        groupAlignment: -0.9,
        selectedIndex: selected,
        onDestinationSelected: (int index) {
          if (index != selected) context.go(_destinations[index].path);
        },
        leading: Padding(
          padding: const EdgeInsets.fromLTRB(
            AppSpacing.md,
            AppSpacing.lg,
            AppSpacing.md,
            AppSpacing.xl,
          ),
          child: Row(
            children: <Widget>[
              Container(
                width: 40,
                height: 40,
                decoration: BoxDecoration(
                  color: AppColors.primary,
                  borderRadius: BorderRadius.circular(AppRadius.lg),
                ),
                child: const Icon(
                  Icons.fitness_center,
                  size: 22,
                  color: AppColors.textOnDark,
                ),
              ),
              const SizedBox(width: 12),
              const Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: <Widget>[
                    Text('FITNESS', style: AppText.railBrand),
                    Text('TRAINING LOG', style: AppText.label),
                  ],
                ),
              ),
            ],
          ),
        ),
        trailing: const Expanded(
          child: Padding(
            padding: EdgeInsets.all(AppSpacing.md),
            child: Column(
              mainAxisAlignment: MainAxisAlignment.end,
              crossAxisAlignment: CrossAxisAlignment.start,
              children: <Widget>[
                _LegendDot(color: AppColors.workoutDone, label: 'Session done'),
                SizedBox(height: 10),
                _LegendDot(color: AppColors.restDay, label: 'Recovery day'),
                SizedBox(height: 10),
                _LegendDot(color: AppColors.amber, label: 'Up next'),
              ],
            ),
          ),
        ),
        destinations: _destinations
            .map(
              (_RailDestination destination) => NavigationRailDestination(
                icon: Icon(destination.icon),
                selectedIcon: Icon(destination.activeIcon),
                label: Text(destination.label),
              ),
            )
            .toList(),
      ),
    );
  }
}

class _RailDestination {
  const _RailDestination(this.path, this.label, this.activeIcon, this.icon);

  final String path;
  final String label;
  final IconData activeIcon;
  final IconData icon;
}

class _LegendDot extends StatelessWidget {
  const _LegendDot({required this.color, required this.label});

  final Color color;
  final String label;

  @override
  Widget build(BuildContext context) => Row(
        children: <Widget>[
          Container(
            width: 8,
            height: 8,
            decoration: BoxDecoration(color: color, shape: BoxShape.circle),
          ),
          const SizedBox(width: 10),
          Text(label, style: AppText.bodySmall),
        ],
      );
}
