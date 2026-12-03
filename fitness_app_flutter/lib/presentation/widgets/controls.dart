/// Buttons, progress bars, steppers and other small shared controls.
library;

import 'package:flutter/material.dart';

import '../../core/constants/design_tokens.dart';

class PrimaryButton extends StatelessWidget {
  const PrimaryButton({
    required this.label,
    this.onPressed,
    this.icon,
    this.background,
    this.height = 50,
    this.loading = false,
    super.key,
  });

  final String label;
  final VoidCallback? onPressed;
  final IconData? icon;
  final Color? background;
  final double height;
  final bool loading;

  @override
  Widget build(BuildContext context) {
    final bool enabled = onPressed != null && !loading;
    final Color fill = background ?? AppColors.primary;
    final BorderRadius borderRadius = BorderRadius.circular(AppRadius.lg);

    return SizedBox(
      height: height,
      width: double.infinity,
      child: Material(
        color: enabled ? fill : AppColors.trackEmpty,
        borderRadius: borderRadius,
        child: InkWell(
          onTap: enabled ? onPressed : null,
          hoverColor: AppColors.textPrimary.withValues(alpha: 0.12),
          focusColor: AppColors.textPrimary.withValues(alpha: 0.12),
          borderRadius: borderRadius,
          child: Container(
            decoration: BoxDecoration(
              borderRadius: borderRadius,
              border: Border.all(
                color: enabled ? fill : AppColors.border,
              ),
            ),
            child: Center(
              child: loading
                  ? const SizedBox(
                      width: 20,
                      height: 20,
                      child: CircularProgressIndicator(
                        strokeWidth: 2,
                        color: AppColors.textOnDark,
                      ),
                    )
                  : Row(
                      mainAxisSize: MainAxisSize.min,
                      children: <Widget>[
                        if (icon != null) ...<Widget>[
                          Icon(
                            icon,
                            size: 20,
                            color: enabled
                                ? AppColors.textOnDark
                                : AppColors.textMuted,
                          ),
                          const SizedBox(width: 8),
                        ],
                        Flexible(
                          child: Text(
                            label,
                            maxLines: 1,
                            overflow: TextOverflow.ellipsis,
                            style: AppText.control.copyWith(
                              fontSize: 16,
                              color: enabled
                                  ? AppColors.textOnDark
                                  : AppColors.textMuted,
                            ),
                          ),
                        ),
                      ],
                    ),
            ),
          ),
        ),
      ),
    );
  }
}

class OutlineButton extends StatelessWidget {
  const OutlineButton({
    required this.label,
    this.onPressed,
    this.icon,
    this.height = 48,
    super.key,
  });

  final String label;
  final VoidCallback? onPressed;
  final IconData? icon;
  final double height;

  @override
  Widget build(BuildContext context) {
    final bool enabled = onPressed != null;
    final BorderRadius borderRadius = BorderRadius.circular(AppRadius.lg);

    return SizedBox(
      height: height,
      width: double.infinity,
      child: Material(
        color: AppColors.surface,
        borderRadius: borderRadius,
        child: InkWell(
          onTap: onPressed,
          hoverColor: AppColors.surfaceElevated,
          focusColor: AppColors.surfaceElevated,
          borderRadius: borderRadius,
          child: Container(
            decoration: BoxDecoration(
              borderRadius: borderRadius,
              border: Border.all(
                color: enabled ? AppColors.border : AppColors.gridLine,
              ),
            ),
            child: Center(
              child: Row(
                mainAxisSize: MainAxisSize.min,
                children: <Widget>[
                  if (icon != null) ...<Widget>[
                    Icon(
                      icon,
                      size: 20,
                      color: enabled
                          ? AppColors.textPrimary
                          : AppColors.textFaint,
                    ),
                    const SizedBox(width: 8),
                  ],
                  Flexible(
                    child: Text(
                      label,
                      maxLines: 1,
                      overflow: TextOverflow.ellipsis,
                      style: AppText.control.copyWith(
                        fontSize: 16,
                        color: enabled
                            ? AppColors.textPrimary
                            : AppColors.textFaint,
                      ),
                    ),
                  ),
                ],
              ),
            ),
          ),
        ),
      ),
    );
  }
}

/// Rounded progress track with a coloured fill (0..1).
class ProgressBar extends StatelessWidget {
  const ProgressBar({
    required this.value,
    required this.color,
    this.height = 6,
    this.background = AppColors.trackEmpty,
    super.key,
  });

  final double value;
  final Color color;
  final double height;
  final Color background;

  @override
  Widget build(BuildContext context) => ClipRRect(
        borderRadius: BorderRadius.circular(AppRadius.pill),
        child: Container(
          height: height,
          color: background,
          child: FractionallySizedBox(
            alignment: Alignment.centerLeft,
            widthFactor: value.clamp(0.0, 1.0),
            child: Container(color: color),
          ),
        ),
      );
}

/// Bordered +/- stepper used by the sets/reps and goals sheets.
class NumberStepper extends StatelessWidget {
  const NumberStepper({
    required this.value,
    required this.onDecrement,
    required this.onIncrement,
    this.min = 1,
    this.max = 999,
    this.suffix = '',
    super.key,
  });

  final int value;
  final ValueChanged<int> onDecrement;
  final ValueChanged<int> onIncrement;
  final int min;
  final int max;
  final String suffix;

  @override
  Widget build(BuildContext context) {
    final bool canDecrement = value > min;
    final bool canIncrement = value < max;

    return Row(
      mainAxisAlignment: MainAxisAlignment.center,
      children: <Widget>[
        _StepperButton(
          icon: Icons.remove,
          enabled: canDecrement,
          onTap: () => onDecrement(value - 1),
        ),
        Container(
          constraints: const BoxConstraints(minWidth: 76),
          alignment: Alignment.center,
          child: Text('$value$suffix', style: AppText.metric),
        ),
        _StepperButton(
          icon: Icons.add,
          enabled: canIncrement,
          onTap: () => onIncrement(value + 1),
        ),
      ],
    );
  }
}

class _StepperButton extends StatelessWidget {
  const _StepperButton({
    required this.icon,
    required this.enabled,
    required this.onTap,
  });

  final IconData icon;
  final bool enabled;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) => SizedBox(
        width: 48,
        height: 48,
        child: Material(
          color: AppColors.surfaceMuted,
          borderRadius: BorderRadius.circular(AppRadius.xl),
          child: InkWell(
            onTap: enabled ? onTap : null,
            borderRadius: BorderRadius.circular(AppRadius.xl),
            hoverColor: AppColors.surfaceElevated,
            focusColor: AppColors.surfaceElevated,
            child: Container(
              decoration: BoxDecoration(
                borderRadius: BorderRadius.circular(AppRadius.xl),
                border: Border.all(color: AppColors.border),
              ),
              child: Icon(
                icon,
                size: 24,
                color: enabled ? AppColors.textPrimary : AppColors.textFaint,
              ),
            ),
          ),
        ),
      );
}

/// Generic empty state (icon + title + optional subtext/action).
class EmptyState extends StatelessWidget {
  const EmptyState({
    required this.icon,
    required this.title,
    this.subtitle,
    this.action,
    this.iconColor = AppColors.textMuted,
    super.key,
  });

  final IconData icon;
  final String title;
  final String? subtitle;
  final Widget? action;
  final Color iconColor;

  @override
  Widget build(BuildContext context) => Padding(
        padding: const EdgeInsets.symmetric(vertical: 32, horizontal: 24),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: <Widget>[
            Icon(icon, size: 48, color: iconColor),
            const SizedBox(height: 12),
            Text(
              title,
              textAlign: TextAlign.center,
              style: AppText.sectionTitle,
            ),
            if (subtitle != null) ...<Widget>[
              const SizedBox(height: 6),
              Text(
                subtitle!,
                textAlign: TextAlign.center,
                style: AppText.bodySmall,
              ),
            ],
            if (action != null) ...<Widget>[
              const SizedBox(height: 16),
              action!,
            ],
          ],
        ),
      );
}

/// Placeholder block used by the loading skeletons.
class SkeletonBox extends StatelessWidget {
  const SkeletonBox({
    this.height = 52,
    this.width = double.infinity,
    this.radius = AppRadius.lg,
    this.margin,
    super.key,
  });

  final double height;
  final double width;
  final double radius;
  final EdgeInsetsGeometry? margin;

  @override
  Widget build(BuildContext context) => Container(
        height: height,
        width: width,
        margin: margin,
        decoration: BoxDecoration(
          color: AppColors.trackEmpty,
          borderRadius: BorderRadius.circular(radius),
        ),
      );
}

/// Labelled text field matching the shared panel and input system.
class AppTextField extends StatelessWidget {
  const AppTextField({
    required this.controller,
    this.hint,
    this.keyboardType,
    this.maxLines = 1,
    this.autofocus = false,
    this.suffix,
    super.key,
  });

  final TextEditingController controller;
  final String? hint;
  final TextInputType? keyboardType;
  final int maxLines;
  final bool autofocus;
  final Widget? suffix;

  @override
  Widget build(BuildContext context) => TextField(
        controller: controller,
        keyboardType: keyboardType,
        maxLines: maxLines,
        autofocus: autofocus,
        style: AppText.body.copyWith(
          fontSize: 16,
          fontFeatures: const <FontFeature>[FontFeature.tabularFigures()],
        ),
        decoration: InputDecoration(hintText: hint, suffixIcon: suffix),
      );
}
