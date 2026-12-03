/// GridSubstrate: Visible hairline construction grid (Crouwel grid).
/// Ported from React Native `mobile/src/design/GridSubstrate.tsx`.
/// Renders vertical and horizontal hairline grid lines using CustomPainter.
/// Includes TrainingDayCell (3-col green) and RestDayCell (1-col neutral + terracotta dot).
library;

import 'package:flutter/material.dart';
import '../../core/constants/design_tokens.dart';

/// A widget that paints a construction grid overlay.
/// Use as a background for screens to achieve the Crouwel grid aesthetic.
class GridSubstrate extends StatelessWidget {
  final Widget child;
  final bool showMajorLines;
  final double cellSize;

  const GridSubstrate({
    required this.child,
    this.showMajorLines = true,
    this.cellSize = AppComponentTokens.gridCellSize,
    super.key,
  });

  @override
  Widget build(BuildContext context) {
    return CustomPaint(
      painter: _GridPainter(
        cellSize: cellSize,
        showMajorLines: showMajorLines,
        isDark: Theme.of(context).brightness == Brightness.dark,
      ),
      child: child,
    );
  }
}

/// Custom painter for the grid lines.
class _GridPainter extends CustomPainter {
  final double cellSize;
  final bool showMajorLines;
  final bool isDark;

  _GridPainter({
    required this.cellSize,
    required this.showMajorLines,
    required this.isDark,
  });

  @override
  void paint(Canvas canvas, Size size) {
    final Color gridColor = isDark
        ? AppColors.gridLineDark
        : AppColors.gridLine;
    final Color majorGridColor = isDark
        ? AppColors.gridLineDark.withValues(alpha: 0.5)
        : AppColors.gridLine.withValues(alpha: 0.5);

    final Paint minorPaint = Paint()
      ..color = gridColor
      ..strokeWidth = AppComponentTokens.gridLineWidth
      ..style = PaintingStyle.stroke;

    final Paint majorPaint = Paint()
      ..color = majorGridColor
      ..strokeWidth = AppComponentTokens.gridMajorLineWidth
      ..style = PaintingStyle.stroke;

    // Vertical lines (12 columns = 13 lines including edges)
    for (int i = 0; i <= AppGrid.columns; i++) {
      final double x = AppGrid.margin + i * (cellSize + AppGrid.gutter) - AppGrid.gutter;
      if (i == 0) {
        // Left edge
        canvas.drawLine(
          Offset(AppGrid.margin, 0),
          Offset(AppGrid.margin, size.height),
          minorPaint,
        );
      } else if (i == AppGrid.columns) {
        // Right edge
        final double rightX = AppGrid.margin + AppGrid.columns * cellSize + (AppGrid.columns - 1) * AppGrid.gutter;
        canvas.drawLine(
          Offset(rightX, 0),
          Offset(rightX, size.height),
          minorPaint,
        );
      } else {
        // Internal grid lines
        final bool isMajor = showMajorLines && i % 3 == 0; // Every 3 cols = major (4 major lines for 12 cols)
        canvas.drawLine(
          Offset(x, 0),
          Offset(x, size.height),
          isMajor ? majorPaint : minorPaint,
        );
      }
    }

    // Horizontal lines
    for (double y = 0; y <= size.height; y += cellSize) {
      final int lineIndex = (y / cellSize).round();
      final bool isMajor = showMajorLines && lineIndex % 3 == 0;
      canvas.drawLine(
        Offset(0, y),
        Offset(size.width, y),
        isMajor ? majorPaint : minorPaint,
      );
    }
  }

  @override
  bool shouldRepaint(covariant _GridPainter oldDelegate) {
    return oldDelegate.cellSize != cellSize ||
        oldDelegate.showMajorLines != showMajorLines ||
        oldDelegate.isDark != isDark;
  }
}

/// GridColumn: Layout primitive for 12-column grid using flex factors.
/// Spans a specified number of columns out of 12.
class GridColumn extends StatelessWidget {
  final Widget child;
  final int span; // 1-12
  final int offset; // 0-11
  final CrossAxisAlignment crossAxisAlignment;
  final MainAxisAlignment mainAxisAlignment;

  const GridColumn({
    required this.child,
    required this.span,
    this.offset = 0,
    this.crossAxisAlignment = CrossAxisAlignment.start,
    this.mainAxisAlignment = MainAxisAlignment.start,
    super.key,
  }) : assert(span >= 1 && span <= 12),
       assert(offset >= 0 && offset <= 11),
       assert(span + offset <= 12);

  @override
  Widget build(BuildContext context) {
    // Add offset as empty expanded widgets
    if (offset > 0) {
      return Row(
        crossAxisAlignment: crossAxisAlignment,
        mainAxisAlignment: mainAxisAlignment,
        children: <Widget>[
          Expanded(flex: offset, child: const SizedBox.shrink()),
          Expanded(flex: span, child: child),
        ],
      );
    }

    // Always wrap in Expanded for proper flex layout
    return Expanded(flex: span, child: child);
  }
}

/// GridRow: Horizontal layout container for GridColumns (matches RN GridRow).
/// Children should be GridColumn widgets which handle their own flex factors.
class GridRow extends StatelessWidget {
  final List<Widget> children;
  final MainAxisAlignment mainAxisAlignment;
  final CrossAxisAlignment crossAxisAlignment;
  final double verticalGap;

  const GridRow({
    required this.children,
    this.mainAxisAlignment = MainAxisAlignment.start,
    this.crossAxisAlignment = CrossAxisAlignment.start,
    this.verticalGap = 0,
    super.key,
  });

  @override
  Widget build(BuildContext context) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: <Widget>[
        Row(
          mainAxisAlignment: mainAxisAlignment,
          crossAxisAlignment: crossAxisAlignment,
          children: children,
        ),
        if (verticalGap > 0) SizedBox(height: verticalGap),
      ],
    );
  }
}

/// TrainingDayCell: 3-col green cell for training days (Push/Legs/Pull).
/// Matches RN TrainingDayCell component.
class TrainingDayCell extends StatelessWidget {
  final Widget child;
  final bool isActive;
  final bool isCompleted;

  const TrainingDayCell({
    required this.child,
    this.isActive = false,
    this.isCompleted = false,
    super.key,
  });

  @override
  Widget build(BuildContext context) {
    final bool isDark = Theme.of(context).brightness == Brightness.dark;

    Color backgroundColor;
    Color borderColor;
    double borderWidth;

    if (isCompleted) {
      backgroundColor = isDark ? AppColors.primaryTintDark : AppColors.primaryTint;
      borderColor = isDark ? AppColors.primaryDark : AppColors.primary;
      borderWidth = AppComponentTokens.activeCellBorderWidth;
    } else if (isActive) {
      backgroundColor = isDark ? AppColors.primaryDark : AppColors.primary;
      borderColor = isDark ? AppColors.primaryDark : AppColors.primary;
      borderWidth = AppComponentTokens.trainingCellBorderWidth;
    } else {
      backgroundColor = isDark ? AppColors.primaryDark.withValues(alpha: 0.3) : AppColors.primary.withValues(alpha: 0.1);
      borderColor = isDark ? AppColors.primaryDark.withValues(alpha: 0.5) : AppColors.primary.withValues(alpha: 0.3);
      borderWidth = AppComponentTokens.trainingCellBorderWidth;
    }

    return Container(
      decoration: BoxDecoration(
        color: backgroundColor,
        borderRadius: BorderRadius.circular(AppComponentTokens.trainingCellBorderRadius),
        border: Border.all(color: borderColor, width: borderWidth),
      ),
      padding: EdgeInsets.all(AppSpacing.space2),
      child: child,
    );
  }
}

/// RestDayCell: 1-col neutral cell with terracotta dot for rest days.
/// Matches RN RestDayCell component.
class RestDayCell extends StatelessWidget {
  final Widget child;

  const RestDayCell({
    required this.child,
    super.key,
  });

  @override
  Widget build(BuildContext context) {
    final bool isDark = Theme.of(context).brightness == Brightness.dark;

    return Container(
      decoration: BoxDecoration(
        color: isDark ? AppColors.surfaceDark : AppColors.ground,
        borderRadius: BorderRadius.circular(AppComponentTokens.restCellBorderRadius),
        border: Border.all(
          color: isDark ? AppColors.gridLineDark : AppColors.gridLine,
          width: AppComponentTokens.restCellBorderWidth,
        ),
      ),
      padding: EdgeInsets.all(AppSpacing.space2),
      child: Stack(
        children: <Widget>[
          child,
          // Terracotta dot indicator
          Positioned(
            top: AppSpacing.space1,
            right: AppSpacing.space1,
            child: Container(
              width: 8,
              height: 8,
              decoration: BoxDecoration(
                color: AppColors.accent,
                shape: BoxShape.circle,
              ),
            ),
          ),
        ],
      ),
    );
  }
}

/// ScheduleGridRow: A row in the schedule grid (matches RN ScheduleGridRow).
class ScheduleGridRow extends StatelessWidget {
  final List<Widget> children;

  const ScheduleGridRow({
    required this.children,
    super.key,
  });

  @override
  Widget build(BuildContext context) {
    return Row(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: children,
    );
  }
}

/// Convenience: Full-width column (12 cols).
class GridColumnFull extends StatelessWidget {
  final Widget child;

  const GridColumnFull({required this.child, super.key});

  @override
  Widget build(BuildContext context) => GridColumn(span: 12, child: child);
}

/// Convenience: Half-width column (6 cols).
class GridColumnHalf extends StatelessWidget {
  final Widget child;

  const GridColumnHalf({required this.child, super.key});

  @override
  Widget build(BuildContext context) => GridColumn(span: 6, child: child);
}

/// Convenience: Third-width column (4 cols).
class GridColumnThird extends StatelessWidget {
  final Widget child;

  const GridColumnThird({required this.child, super.key});

  @override
  Widget build(BuildContext context) => GridColumn(span: 4, child: child);
}

/// Convenience: Quarter-width column (3 cols).
class GridColumnQuarter extends StatelessWidget {
  final Widget child;

  const GridColumnQuarter({required this.child, super.key});

  @override
  Widget build(BuildContext context) => GridColumn(span: 3, child: child);
}