/// Bottom-sheet infrastructure mirroring the React Native modal style:
/// dark scrim, white surface, 20px top radius, header with close button and a
/// docked footer for primary actions.
library;

import 'package:flutter/material.dart';

import '../../core/constants/design_tokens.dart';

Future<T?> showAppSheet<T>({
  required BuildContext context,
  required String title,
  required WidgetBuilder builder,
  Widget? footer,
  bool isScrollControlled = true,
  double maxHeightFactor = 0.9,
  bool wrapInScroll = true,
}) =>
    showModalBottomSheet<T>(
      context: context,
      isScrollControlled: isScrollControlled,
      backgroundColor: Colors.transparent,
      barrierColor: AppColors.scrim,
      builder: (BuildContext sheetContext) => LayoutBuilder(
        builder: (BuildContext layoutContext, BoxConstraints constraints) {
          final double horizontalInset =
              constraints.maxWidth > 640 ? (constraints.maxWidth - 640) / 2 : 0;
          return Padding(
            padding: EdgeInsets.symmetric(horizontal: horizontalInset),
            child: FractionallySizedBox(
              heightFactor: isScrollControlled ? maxHeightFactor : null,
              child: Container(
                decoration: BoxDecoration(
                  color: AppColors.surfaceElevated,
                  borderRadius: horizontalInset > 0
                      ? BorderRadius.circular(AppRadius.xl)
                      : const BorderRadius.vertical(
                          top: Radius.circular(AppRadius.xl),
                        ),
                ),
                child: Column(
                  mainAxisSize:
                      isScrollControlled ? MainAxisSize.max : MainAxisSize.min,
                  children: <Widget>[
                    _SheetHeader(title: title),
                    Expanded(
                      child: wrapInScroll
                          ? SingleChildScrollView(
                              padding:
                                  const EdgeInsets.fromLTRB(18, 18, 18, 24),
                              child: builder(sheetContext),
                            )
                          : builder(sheetContext),
                    ),
                    if (footer != null)
                      Container(
                        decoration: const BoxDecoration(
                          border: Border(
                            top: BorderSide(color: AppColors.border),
                          ),
                        ),
                        padding: const EdgeInsets.fromLTRB(18, 16, 18, 24),
                        child: footer,
                      ),
                  ],
                ),
              ),
            ),
          );
        },
      ),
    );

class _SheetHeader extends StatelessWidget {
  const _SheetHeader({required this.title});

  final String title;

  @override
  Widget build(BuildContext context) => Container(
        padding: const EdgeInsets.fromLTRB(18, 16, 12, 16),
        decoration: const BoxDecoration(
          border: Border(bottom: BorderSide(color: AppColors.border)),
        ),
        child: Row(
          children: <Widget>[
            Expanded(
              child: Text(
                title,
                style: const TextStyle(
                  fontSize: 19,
                  fontWeight: FontWeight.w700,
                  color: AppColors.textPrimary,
                ),
              ),
            ),
            IconButton(
              onPressed: () => Navigator.of(context).pop(),
              icon:
                  const Icon(Icons.close, size: 24, color: AppColors.textMuted),
              splashRadius: 22,
            ),
          ],
        ),
      );
}

/// Uppercase field label used inside sheets.
class SheetLabel extends StatelessWidget {
  const SheetLabel(this.text, {super.key});

  final String text;

  @override
  Widget build(BuildContext context) => Padding(
        padding: const EdgeInsets.only(bottom: 8),
        child: Text(text.toUpperCase(), style: AppText.labelUppercase),
      );
}

/// Standard destructive confirmation dialog (RN `Alert.alert` equivalent).
Future<bool> confirmDialog(
  BuildContext context, {
  required String title,
  String? message,
  String confirmLabel = 'Delete',
  bool destructive = true,
}) async {
  final bool? result = await showDialog<bool>(
    context: context,
    builder: (BuildContext dialogContext) => AlertDialog(
      backgroundColor: AppColors.surface,
      surfaceTintColor: Colors.transparent,
      shape: RoundedRectangleBorder(
        borderRadius: BorderRadius.circular(AppRadius.card),
      ),
      title: Text(
        title,
        style: const TextStyle(
          fontSize: 18,
          fontWeight: FontWeight.w700,
          color: AppColors.textPrimary,
        ),
      ),
      content: message == null
          ? null
          : Text(message,
              style: const TextStyle(color: AppColors.textSecondary)),
      actions: <Widget>[
        TextButton(
          onPressed: () => Navigator.of(dialogContext).pop(false),
          child: const Text(
            'Cancel',
            style: TextStyle(
              fontWeight: FontWeight.w600,
              color: AppColors.textMuted,
            ),
          ),
        ),
        TextButton(
          onPressed: () => Navigator.of(dialogContext).pop(true),
          child: Text(
            confirmLabel,
            style: TextStyle(
              fontWeight: FontWeight.w700,
              color:
                  destructive ? AppColors.destructive : AppColors.textPrimary,
            ),
          ),
        ),
      ],
    ),
  );
  return result ?? false;
}

/// Informational dialog (RN `Alert.alert(title, message)` equivalent).
Future<void> infoDialog(
  BuildContext context, {
  required String title,
  String? message,
}) =>
    showDialog<void>(
      context: context,
      builder: (BuildContext dialogContext) => AlertDialog(
        backgroundColor: AppColors.surface,
        surfaceTintColor: Colors.transparent,
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(AppRadius.card),
        ),
        title: Text(
          title,
          style: const TextStyle(
            fontSize: 18,
            fontWeight: FontWeight.w700,
            color: AppColors.textPrimary,
          ),
        ),
        content: message == null
            ? null
            : Text(message,
                style: const TextStyle(color: AppColors.textSecondary)),
        actions: <Widget>[
          TextButton(
            onPressed: () => Navigator.of(dialogContext).pop(),
            child: const Text(
              'OK',
              style: TextStyle(
                fontWeight: FontWeight.w700,
                color: AppColors.textPrimary,
              ),
            ),
          ),
        ],
      ),
    );
