/// Persistent left navigation for Flutter Web on wide viewports.
/// Mirrors the React Native desktop rail: icon + label rows with a rounded
/// hover/selection outline, so navigation state and routes stay identical.
library;

import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';

import '../../core/constants/design_tokens.dart';

class DesktopRail extends StatefulWidget {
  const DesktopRail({super.key});

  static const List<_RailDestination> _destinations = <_RailDestination>[
    _RailDestination(
        '/dashboard', 'Dashboard', Icons.home, Icons.home_outlined),
    _RailDestination(
        '/food', 'Food', Icons.restaurant, Icons.restaurant_outlined),
    _RailDestination(
        '/recipes', 'Recipes', Icons.menu_book, Icons.menu_book_outlined),
    _RailDestination('/workouts', 'Workouts', Icons.fitness_center,
        Icons.fitness_center_outlined),
    _RailDestination('/profile', 'Profile', Icons.person, Icons.person_outline),
  ];

  @override
  State<DesktopRail> createState() => _DesktopRailState();
}

class _DesktopRailState extends State<DesktopRail> {
  int? _hoveredIndex;

  @override
  Widget build(BuildContext context) {
    final String location = GoRouterState.of(context).uri.path;
    int selected = DesktopRail._destinations.indexWhere(
      (_RailDestination destination) =>
          location == destination.path ||
          location.startsWith('${destination.path}/'),
    );
    if (selected < 0) selected = 0;

    return Container(
      width: AppLayout.railWidth,
      decoration: const BoxDecoration(
        color: AppColors.surface,
        border: Border(right: BorderSide(color: AppColors.border)),
      ),
      child: SafeArea(
        child: Padding(
          padding: const EdgeInsets.symmetric(
            horizontal: AppSpacing.md,
            vertical: AppSpacing.lg,
          ),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: <Widget>[
              Row(
                children: <Widget>[
                  Container(
                    width: 38,
                    height: 38,
                    decoration: BoxDecoration(
                      color: AppColors.primary,
                      borderRadius: BorderRadius.circular(AppRadius.lg),
                    ),
                    // Exact Ionicons "barbell" geometry, drawn 1:1 with the RN rail.
                    child: const CustomPaint(
                      painter: _BarbellPainter(color: AppColors.textOnDark),
                      child: SizedBox(width: 20, height: 20),
                    ),
                  ),
                  const SizedBox(width: 10),
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: <Widget>[
                        Text('DeCal',
                            style: AppText.railBrand.copyWith(
                              fontSize: 26,
                              fontWeight: FontWeight.w900,
                              color: AppColors.primary,
                              letterSpacing: 2,
                              shadows: const <Shadow>[
                                Shadow(color: Color(0x59B8F24C), blurRadius: 10),
                              ],
                            ),
                            maxLines: 1,
                            overflow: TextOverflow.ellipsis),
                        const SizedBox(height: 2),
                        const Text('FITNESS APP TRACKER',
                            style: AppText.label,
                            maxLines: 1,
                            overflow: TextOverflow.ellipsis),
                      ],
                    ),
                  ),
                ],
              ),
              const SizedBox(height: AppSpacing.xl),
              const Padding(
                padding: EdgeInsets.symmetric(horizontal: AppSpacing.md),
                child: Text('WORKSPACE', style: AppText.label),
              ),
              const SizedBox(height: AppSpacing.sm),
              for (int index = 0;
                  index < DesktopRail._destinations.length;
                  index++)
                _navItem(context, index, selected),
              const Spacer(),
              Container(
                padding: const EdgeInsets.only(top: AppSpacing.md),
                decoration: const BoxDecoration(
                  border: Border(top: BorderSide(color: AppColors.border)),
                ),
                child: const Column(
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
            ],
          ),
        ),
      ),
    );
  }

  Widget _navItem(BuildContext context, int index, int selected) {
    final _RailDestination destination = DesktopRail._destinations[index];
    final bool isSelected = index == selected;
    final bool isHovered = _hoveredIndex == index;
    final Color foreground = isSelected || isHovered
        ? AppColors.textPrimary
        : AppColors.textSecondary;

    return Padding(
      padding: const EdgeInsets.only(bottom: 4),
      child: MouseRegion(
        cursor: SystemMouseCursors.click,
        onEnter: (_) => setState(() => _hoveredIndex = index),
        onExit: (_) => setState(() {
          if (_hoveredIndex == index) _hoveredIndex = null;
        }),
        child: GestureDetector(
          behavior: HitTestBehavior.opaque,
          onTap: () {
            if (!isSelected) context.go(destination.path);
          },
          child: AnimatedContainer(
            duration: const Duration(milliseconds: 160),
            height: 48,
            padding: const EdgeInsets.symmetric(horizontal: AppSpacing.md),
            decoration: BoxDecoration(
              color: isSelected
                  ? AppColors.primaryTint
                  : (isHovered ? AppColors.surfaceMuted : Colors.transparent),
              border: Border.all(
                color: isSelected
                    ? AppColors.primary
                    : (isHovered ? AppColors.border : Colors.transparent),
              ),
              borderRadius: BorderRadius.circular(AppRadius.lg),
            ),
            child: Row(
              children: <Widget>[
                Icon(
                  isSelected ? destination.activeIcon : destination.icon,
                  size: 20,
                  color: isSelected ? AppColors.primary : foreground,
                ),
                const SizedBox(width: 12),
                Flexible(
                  child: Text(
                    destination.label,
                    maxLines: 1,
                    overflow: TextOverflow.ellipsis,
                    style: TextStyle(
                      fontSize: 14,
                      fontWeight:
                          isSelected ? FontWeight.w700 : FontWeight.w500,
                      color: foreground,
                    ),
                  ),
                ),
              ],
            ),
          ),
        ),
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

/// Ionicons "barbell" drawn from its 512x512 vector geometry so the Flutter
/// mark is visually identical to the one in the React Native rail.
class _BarbellPainter extends CustomPainter {
  const _BarbellPainter({required this.color});

  final Color color;

  @override
  void paint(Canvas canvas, Size size) {
    canvas.save();
    canvas.scale(size.width / 512);
    final Paint paint = Paint()
      ..color = color
      ..style = PaintingStyle.fill;

    // Connecting bar, then the two inner and two outer plates.
    canvas.drawRect(const Rect.fromLTRB(150, 232, 362, 278), paint);
    for (final double left in <double>[74, 362]) {
      canvas.drawRRect(
        RRect.fromRectAndRadius(
          Rect.fromLTRB(left, 112, left + 76, 400),
          const Radius.circular(38),
        ),
        paint,
      );
    }
    for (final double left in <double>[16, 438]) {
      canvas.drawRRect(
        RRect.fromRectAndRadius(
          Rect.fromLTRB(left, 176, left + 58, 336),
          const Radius.circular(29),
        ),
        paint,
      );
    }
    canvas.restore();
  }

  @override
  bool shouldRepaint(covariant _BarbellPainter oldDelegate) =>
      oldDelegate.color != color;
}
