/// Reusable card + section primitives shared across every screen.
library;

import 'package:flutter/material.dart';

import '../../core/constants/design_tokens.dart';

/// Flat, hairline-bordered panel with restrained hover/focus feedback.
class AppCard extends StatefulWidget {
  const AppCard({
    required this.child,
    this.padding = const EdgeInsets.all(14),
    this.margin,
    this.onTap,
    this.onLongPress,
    this.radius = AppRadius.card,
    this.color,
    this.borderColor,
    this.borderWidth = 1,
    super.key,
  });

  final Widget child;
  final EdgeInsetsGeometry padding;
  final EdgeInsetsGeometry? margin;
  final VoidCallback? onTap;
  final VoidCallback? onLongPress;
  final double radius;
  final Color? color;
  final Color? borderColor;
  final double borderWidth;

  @override
  State<AppCard> createState() => _AppCardState();
}

class _AppCardState extends State<AppCard> {
  bool _hovered = false;
  bool _focused = false;

  void _setHighlighted({bool? hovered, bool? focused}) {
    final bool nextHovered = hovered ?? _hovered;
    final bool nextFocused = focused ?? _focused;
    if (nextHovered == _hovered && nextFocused == _focused) return;
    setState(() {
      _hovered = nextHovered;
      _focused = nextFocused;
    });
  }

  @override
  Widget build(BuildContext context) {
    final bool interactive = widget.onTap != null || widget.onLongPress != null;
    final bool highlighted = _hovered || _focused;
    final Color baseColor = widget.color ?? AppColors.surface;
    final Color resolvedColor = highlighted && widget.color == null
        ? AppColors.surfaceElevated
        : baseColor;
    final Color resolvedBorder = widget.borderColor ??
        (highlighted ? AppColors.textFaint : AppColors.border);
    final BorderRadius borderRadius = BorderRadius.circular(widget.radius);
    final Widget content = Padding(padding: widget.padding, child: widget.child);

    return AnimatedContainer(
      duration: const Duration(milliseconds: 120),
      margin: widget.margin,
      decoration: BoxDecoration(
        color: resolvedColor,
        borderRadius: borderRadius,
        border: Border.all(
          color: resolvedBorder,
          width: widget.borderWidth,
        ),
      ),
      child: !interactive
          ? content
          : Material(
              color: Colors.transparent,
              borderRadius: borderRadius,
              child: InkWell(
                onTap: widget.onTap,
                onLongPress: widget.onLongPress,
                onHover: (bool value) => _setHighlighted(hovered: value),
                onFocusChange: (bool value) => _setHighlighted(focused: value),
                hoverColor: AppColors.surfaceElevated.withValues(alpha: 0.35),
                focusColor: AppColors.surfaceElevated.withValues(alpha: 0.35),
                borderRadius: borderRadius,
                child: content,
              ),
            ),
    );
  }
}

/// Section title row with an optional trailing action.
class SectionHeader extends StatelessWidget {
  const SectionHeader({
    required this.title,
    this.trailing,
    this.subtitle,
    this.titleStyle,
    super.key,
  });

  final String title;
  final String? subtitle;
  final Widget? trailing;
  final TextStyle? titleStyle;

  @override
  Widget build(BuildContext context) => Row(
        children: <Widget>[
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              mainAxisSize: MainAxisSize.min,
              children: <Widget>[
                Text(title, style: titleStyle ?? AppText.sectionTitle),
                if (subtitle != null) ...<Widget>[
                  const SizedBox(height: 4),
                  Text(subtitle!, style: AppText.caption),
                ],
              ],
            ),
          ),
          if (trailing != null) trailing!,
        ],
      );
}

/// Small bordered label used for statuses and compact metadata.
class AppBadge extends StatelessWidget {
  const AppBadge({
    required this.label,
    required this.color,
    this.background,
    this.fontSize = 11,
    this.padding = const EdgeInsets.symmetric(horizontal: 9, vertical: 4),
    super.key,
  });

  final String label;
  final Color color;
  final Color? background;
  final double fontSize;
  final EdgeInsetsGeometry padding;

  @override
  Widget build(BuildContext context) {
    final Color resolvedBackground = background ?? color;
    final bool darkText = background == null || background == color;

    return Container(
      padding: padding,
      decoration: BoxDecoration(
        color: resolvedBackground,
        borderRadius: BorderRadius.circular(AppRadius.md),
        border: Border.all(color: color),
      ),
      child: Text(
        label,
        style: TextStyle(
          fontSize: fontSize,
          fontWeight: FontWeight.w600,
          color: darkText ? AppColors.textOnDark : color,
        ),
      ),
    );
  }
}
