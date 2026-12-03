/// StreakHero: Monumental streak counter with split-flap digit animation.
/// Ported from React Native `mobile/src/design/StreakHero.tsx`.
/// Features: Terracotta accent plane background, split-flap digits, grid-constructed letterforms.
library;

import 'package:flutter/material.dart';
import 'package:flutter/cupertino.dart';
import '../../core/constants/design_tokens.dart';

class StreakHero extends StatefulWidget {
  final int currentStreak;
  final int longestStreak;
  final String label;
  final bool animate;

  const StreakHero({
    required this.currentStreak,
    required this.longestStreak,
    this.label = 'Current Streak',
    this.animate = true,
    super.key,
  });

  @override
  State<StreakHero> createState() => _StreakHeroState();
}

class _StreakHeroState extends State<StreakHero>
    with SingleTickerProviderStateMixin {
  late AnimationController _controller;
  late Animation<double> _digitAnimation;
  late int _previousStreak;

  @override
  void initState() {
    super.initState();
    _previousStreak = widget.currentStreak;

    _controller = AnimationController(
      duration: Duration(milliseconds: AppMotion.splitFlap),
      vsync: this,
    );

    _digitAnimation = Tween<double>(begin: 0.0, end: 1.0).animate(
      CurvedAnimation(parent: _controller, curve: AppMotion.emphasized),
    );

    if (widget.animate) {
      _controller.forward();
    }
  }

  @override
  void didUpdateWidget(covariant StreakHero oldWidget) {
    super.didUpdateWidget(oldWidget);
    if (oldWidget.currentStreak != widget.currentStreak && widget.animate) {
      _previousStreak = oldWidget.currentStreak;
      _controller.reset();
      _controller.forward();
    }
  }

  @override
  void dispose() {
    _controller.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final bool isDark = Theme.of(context).brightness == Brightness.dark;

    return SizedBox(
      height: AppComponentTokens.streakHeroHeight,
      child: Stack(
        children: <Widget>[
          // Terracotta accent plane (angled background)
          Positioned(
            top: AppComponentTokens.streakHeroAccentPlaneTopOffset,
            left: 0,
            right: 0,
            height: AppComponentTokens.streakHeroAccentPlaneHeight,
            child: CustomPaint(
              painter: _AccentPlanePainter(
                color: isDark ? AppColors.accentDark : AppColors.accent,
              ),
            ),
          ),

          // Content
          Padding(
            padding: EdgeInsets.all(AppSpacing.screenPadding),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: <Widget>[
                // Label
                Text(
                  widget.label.toUpperCase(),
                  style: AppTypography.gridDayLabel.copyWith(
                    color: isDark
                        ? AppColors.textMutedDark
                        : AppColors.textSecondary,
                  ),
                ),

                SizedBox(height: AppSpacing.space2),

                // Split-flap digit display
                AnimatedBuilder(
                  animation: _digitAnimation,
                  builder: (BuildContext context, Widget? child) {
                    return _SplitFlapDigits(
                      value: widget.currentStreak,
                      previousValue: _previousStreak,
                      progress: _digitAnimation.value,
                      style: AppTypography.splitFlapDigit.copyWith(
                        color: isDark
                            ? AppColors.textPrimaryDark
                            : AppColors.textPrimary,
                      ),
                    );
                  },
                ),

                const Spacer(),

                // Longest streak badge
                Container(
                  padding: EdgeInsets.symmetric(
                    horizontal: AppSpacing.space3,
                    vertical: AppSpacing.space1,
                  ),
                  decoration: BoxDecoration(
                    color: isDark
                        ? AppColors.streakAmber.withValues(alpha: 0.2)
                        : AppColors.streakAmber.withValues(alpha: 0.15),
                    borderRadius: BorderRadius.circular(AppShape.badge),
                  ),
                  child: Row(
                    mainAxisSize: MainAxisSize.min,
                    children: <Widget>[
                      Icon(
                        CupertinoIcons.star_fill,
                        size: 12,
                        color: AppColors.streakAmber,
                      ),
                      SizedBox(width: AppSpacing.space1),
                      Text(
                        'Best: ${widget.longestStreak}',
                        style: AppTypography.labelSmall.copyWith(
                          color: AppColors.streakAmber,
                          fontWeight: FontWeight.w600,
                        ),
                      ),
                    ],
                  ),
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }
}

/// Split-flap style digit animation.
/// Each digit flips independently when the value changes.
class _SplitFlapDigits extends StatelessWidget {
  final int value;
  final int previousValue;
  final double progress;
  final TextStyle style;

  const _SplitFlapDigits({
    required this.value,
    required this.previousValue,
    required this.progress,
    required this.style,
  });

  @override
  Widget build(BuildContext context) {
    final String currentStr = value.toString().padLeft(3, '0');
    final String previousStr = previousValue.toString().padLeft(3, '0');

    return Row(
      mainAxisSize: MainAxisSize.min,
      children: List.generate(3, (int index) {
        final int currentDigit = int.parse(currentStr[index]);
        final int previousDigit = int.parse(previousStr[index]);

        return Padding(
          padding: EdgeInsets.only(
            right: index < 2 ? AppComponentTokens.streakHeroDigitGap : 0,
          ),
          child: _FlipDigit(
            currentDigit: currentDigit,
            previousDigit: previousDigit,
            progress: progress,
            style: style,
          ),
        );
      }),
    );
  }
}

/// Individual flip digit with split-flap animation.
class _FlipDigit extends StatelessWidget {
  final int currentDigit;
  final int previousDigit;
  final double progress;
  final TextStyle style;

  const _FlipDigit({
    required this.currentDigit,
    required this.previousDigit,
    required this.progress,
    required this.style,
  });

  @override
  Widget build(BuildContext context) {
    if (currentDigit == previousDigit || progress >= 1.0) {
      return _DigitBox(digit: currentDigit, style: style);
    }

    return SizedBox(
      width: _measureDigitWidth('0', style),
      height: style.fontSize,
      child: Stack(
        clipBehavior: Clip.none,
        children: <Widget>[
          // Previous digit (exiting)
          Transform(
            alignment: Alignment.center,
            transform: Matrix4.identity()
              ..rotateX(-progress * 3.14159 / 2)
              ..scale(1.0, 1.0 - progress),
            child: Opacity(
              opacity: 1.0 - progress,
              child: _DigitBox(digit: previousDigit, style: style),
            ),
          ),

          // Current digit (entering)
          Transform(
            alignment: Alignment.center,
            transform: Matrix4.identity()
              ..rotateX((1.0 - progress) * 3.14159 / 2)
              ..scale(1.0, progress),
            child: Opacity(
              opacity: progress,
              child: _DigitBox(digit: currentDigit, style: style),
            ),
          ),
        ],
      ),
    );
  }

  double _measureDigitWidth(String text, TextStyle style) {
    final TextPainter painter = TextPainter(
      text: TextSpan(text: text, style: style),
      textDirection: TextDirection.ltr,
      textScaler: TextScaler.noScaling,
    )..layout();
    return painter.width;
  }
}

/// Single digit box with monospace tabular figures.
class _DigitBox extends StatelessWidget {
  final int digit;
  final TextStyle style;

  const _DigitBox({required this.digit, required this.style});

  @override
  Widget build(BuildContext context) {
    return Container(
      width: _measureDigitWidth('0', style),
      alignment: Alignment.center,
      child: Text(
        digit.toString(),
        style: style,
      ),
    );
  }

  double _measureDigitWidth(String text, TextStyle style) {
    final TextPainter painter = TextPainter(
      text: TextSpan(text: text, style: style),
      textDirection: TextDirection.ltr,
      textScaler: TextScaler.noScaling,
    )..layout();
    return painter.width;
  }
}

/// Custom painter for the terracotta accent plane (angled background).
class _AccentPlanePainter extends CustomPainter {
  final Color color;

  _AccentPlanePainter({required this.color});

  @override
  void paint(Canvas canvas, Size size) {
    final Paint paint = Paint()
      ..color = color
      ..style = PaintingStyle.fill;

    final Path path = Path()
      ..moveTo(0, size.height * 0.3)
      ..lineTo(size.width, 0)
      ..lineTo(size.width, size.height)
      ..lineTo(0, size.height)
      ..close();

    canvas.drawPath(path, paint);
  }

  @override
  bool shouldRepaint(covariant _AccentPlanePainter oldDelegate) {
    return oldDelegate.color != color;
  }
}