/// Page shell shared by every tab: canvas background, safe-area inset and an
/// optional large title header.
library;

import 'package:flutter/material.dart';

import '../../core/constants/design_tokens.dart';

class PageScaffold extends StatelessWidget {
  const PageScaffold({
    required this.child,
    this.title,
    this.titleStyle,
    this.actions = const <Widget>[],
    this.scrollable = true,
    this.bottomPadding = 28,
    this.headerPadding,
    super.key,
  });

  final Widget child;
  final String? title;
  final TextStyle? titleStyle;
  final List<Widget> actions;
  final bool scrollable;
  final double bottomPadding;
  final EdgeInsetsGeometry? headerPadding;

  @override
  Widget build(BuildContext context) {
    final double screenWidth = MediaQuery.sizeOf(context).width;
    final double gutter = screenWidth >= AppLayout.desktopBreakpoint
        ? AppLayout.pageGutterDesktop
        : screenWidth >= AppLayout.compactMax + 1
            ? AppLayout.pageGutterMedium
            : AppLayout.pageGutterCompact;
    final EdgeInsetsGeometry resolvedHeaderPadding =
        headerPadding ?? EdgeInsets.fromLTRB(gutter, 16, gutter, 16);

    final Widget content = scrollable
        ? SingleChildScrollView(
            padding: EdgeInsets.fromLTRB(gutter, 0, gutter, bottomPadding),
            child: child,
          )
        : Padding(
            padding: EdgeInsets.symmetric(horizontal: gutter),
            child: child,
          );

    return Material(
      color: AppColors.canvas,
      child: SafeArea(
        bottom: false,
        child: Center(
          child: ConstrainedBox(
            constraints:
                const BoxConstraints(maxWidth: AppLayout.maxContentWidth),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.stretch,
              children: <Widget>[
                if (title != null)
                  Padding(
                    padding: resolvedHeaderPadding,
                    child: Row(
                      children: <Widget>[
                        Expanded(
                          child: Text(
                            title!,
                            style: titleStyle ?? AppText.pageTitle,
                          ),
                        ),
                        ...actions,
                      ],
                    ),
                  ),
                Expanded(child: content),
              ],
            ),
          ),
        ),
      ),
    );
  }
}

/// Bordered 48dp icon button used in page and section headers.
class HeaderIconButton extends StatelessWidget {
  const HeaderIconButton({
    required this.icon,
    required this.onTap,
    this.color = AppColors.textPrimary,
    this.size = 22,
    super.key,
  });

  final IconData icon;
  final VoidCallback onTap;
  final Color color;
  final double size;

  @override
  Widget build(BuildContext context) => SizedBox(
        width: 48,
        height: 48,
        child: Material(
          color: AppColors.surface,
          borderRadius: BorderRadius.circular(AppRadius.xl),
          child: InkWell(
            onTap: onTap,
            borderRadius: BorderRadius.circular(AppRadius.xl),
            hoverColor: AppColors.surfaceElevated,
            focusColor: AppColors.surfaceElevated,
            child: Container(
              decoration: BoxDecoration(
                borderRadius: BorderRadius.circular(AppRadius.xl),
                border: Border.all(color: AppColors.border),
              ),
              child: Icon(icon, size: size, color: color),
            ),
          ),
        ),
      );
}

/// Lightweight loading placeholder list.
class SkeletonList extends StatelessWidget {
  const SkeletonList({
    this.count = 4,
    this.height = 76,
    this.padding = const EdgeInsets.all(16),
    this.gap = 10,
    super.key,
  });

  final int count;
  final double height;
  final EdgeInsetsGeometry padding;
  final double gap;

  @override
  Widget build(BuildContext context) => ListView.separated(
        padding: padding,
        physics: const NeverScrollableScrollPhysics(),
        itemCount: count,
        separatorBuilder: (BuildContext context, int index) =>
            SizedBox(height: gap),
        itemBuilder: (BuildContext context, int index) => Container(
          height: height,
          decoration: BoxDecoration(
            color: AppColors.trackEmpty,
            borderRadius: BorderRadius.circular(AppRadius.card),
            border: Border.all(color: AppColors.gridLine),
          ),
        ),
      );
}
