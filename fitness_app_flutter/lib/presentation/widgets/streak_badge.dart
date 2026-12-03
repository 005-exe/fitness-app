/// Streak badge widget for displaying achievement badges.
library;

import 'package:flutter/material.dart';
import 'package:flutter/cupertino.dart';

class StreakBadge extends StatelessWidget {
  final IconData icon;
  final String label;
  final String value;
  final Color color;
  final bool earned;

  const StreakBadge({
    required this.icon,
    required this.label,
    required this.value,
    required this.color,
    required this.earned,
    super.key,
  });

  @override
  Widget build(BuildContext context) {
    final ThemeData theme = Theme.of(context);
    final bool isDark = theme.brightness == Brightness.dark;

    return Container(
      margin: const EdgeInsets.symmetric(horizontal: 4),
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: earned
            ? color.withValues(alpha: isDark ? 0.2 : 0.1)
            : (isDark ? Colors.grey.shade800 : Colors.grey.shade100),
        borderRadius: BorderRadius.circular(16),
        border: Border.all(
          color: earned
              ? color.withValues(alpha: 0.5)
              : (isDark ? Colors.grey.shade700 : Colors.grey.shade200),
        ),
      ),
      child: Column(
        children: <Widget>[
          Container(
            padding: const EdgeInsets.all(12),
            decoration: BoxDecoration(
              color: earned
                  ? color.withValues(alpha: 0.2)
                  : (isDark ? Colors.grey.shade700 : Colors.grey.shade200),
              shape: BoxShape.circle,
            ),
            child: Icon(
              icon,
              color: earned ? color : CupertinoColors.inactiveGray,
              size: 24,
            ),
          ),
          const SizedBox(height: 10),
          Text(
            value,
            style: theme.textTheme.titleLarge?.copyWith(
              fontWeight: FontWeight.bold,
              color: earned ? color : CupertinoColors.inactiveGray,
            ),
          ),
          const SizedBox(height: 2),
          Text(
            label,
            style: theme.textTheme.bodySmall?.copyWith(
              color: CupertinoColors.inactiveGray,
            ),
          ),
          if (!earned) ...<Widget>[
            const SizedBox(height: 8),
            Container(
              padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 3),
              decoration: BoxDecoration(
                color: isDark ? Colors.grey.shade700 : Colors.grey.shade200,
                borderRadius: BorderRadius.circular(8),
              ),
              child: Text(
                'Locked',
                style: theme.textTheme.bodySmall?.copyWith(
                  color: CupertinoColors.inactiveGray,
                  fontWeight: FontWeight.w500,
                  fontSize: 10,
                ),
              ),
            ),
          ],
        ],
      ),
    );
  }
}

/// Larger streak badge for detail views
class LargeStreakBadge extends StatelessWidget {
  final IconData icon;
  final String label;
  final String value;
  final String subtitle;
  final Color color;
  final bool earned;

  const LargeStreakBadge({
    required this.icon,
    required this.label,
    required this.value,
    required this.subtitle,
    required this.color,
    required this.earned,
    super.key,
  });

  @override
  Widget build(BuildContext context) {
    final ThemeData theme = Theme.of(context);
    final bool isDark = theme.brightness == Brightness.dark;

    return Container(
      padding: const EdgeInsets.all(24),
      decoration: BoxDecoration(
        color: earned
            ? color.withValues(alpha: isDark ? 0.2 : 0.1)
            : (isDark ? Colors.grey.shade800 : Colors.grey.shade100),
        borderRadius: BorderRadius.circular(20),
        border: Border.all(
          color: earned
              ? color.withValues(alpha: 0.5)
              : (isDark ? Colors.grey.shade700 : Colors.grey.shade200),
        ),
      ),
      child: Column(
        children: <Widget>[
          Container(
            padding: const EdgeInsets.all(16),
            decoration: BoxDecoration(
              color: earned
                  ? color.withValues(alpha: 0.2)
                  : (isDark ? Colors.grey.shade700 : Colors.grey.shade200),
              shape: BoxShape.circle,
            ),
            child: Icon(
              icon,
              color: earned ? color : CupertinoColors.inactiveGray,
              size: 36,
            ),
          ),
          const SizedBox(height: 16),
          Text(
            value,
            style: theme.textTheme.headlineMedium?.copyWith(
              fontWeight: FontWeight.bold,
              color: earned ? color : CupertinoColors.inactiveGray,
            ),
          ),
          const SizedBox(height: 4),
          Text(
            label,
            style: theme.textTheme.titleMedium?.copyWith(
              fontWeight: FontWeight.w600,
              color: earned ? null : CupertinoColors.inactiveGray,
            ),
          ),
          const SizedBox(height: 4),
          Text(
            subtitle,
            style: theme.textTheme.bodySmall?.copyWith(
              color: CupertinoColors.inactiveGray,
            ),
            textAlign: TextAlign.center,
          ),
          if (!earned) ...<Widget>[
            const SizedBox(height: 16),
            Container(
              padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
              decoration: BoxDecoration(
                color: isDark ? Colors.grey.shade700 : Colors.grey.shade200,
                borderRadius: BorderRadius.circular(20),
              ),
              child: Text(
                'Not earned yet',
                style: theme.textTheme.bodySmall?.copyWith(
                  color: CupertinoColors.inactiveGray,
                  fontWeight: FontWeight.w500,
                ),
              ),
            ),
          ],
        ],
      ),
    );
  }
}