/// Food tab — search, today's log and the food catalogue, with multi-select
/// batch logging and deletion. Mirrors `mobile/app/(tabs)/food.tsx`.
library;

import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../../core/constants/design_tokens.dart';
import '../../../core/utils/date_utils.dart';
import '../../../core/utils/format_utils.dart';
import '../../../data/models/food.dart';
import '../../providers/api_providers.dart';
import '../../widgets/app_card.dart';
import '../../widgets/controls.dart';
import '../../widgets/food_row.dart';
import '../../widgets/page_scaffold.dart';
import '../../widgets/sheet.dart';

enum _SelectionMode { none, deleteLogs, logFoods }

class FoodScreen extends ConsumerStatefulWidget {
  const FoodScreen({super.key});

  @override
  ConsumerState<FoodScreen> createState() => _FoodScreenState();
}

class _FoodScreenState extends ConsumerState<FoodScreen> {
  bool _loading = true;
  List<Food> _foods = <Food>[];
  List<FoodLog> _logs = <FoodLog>[];
  String _query = '';

  _SelectionMode _mode = _SelectionMode.none;
  final Set<int> _selectedLogIds = <int>{};
  final Set<int> _selectedFoodIds = <int>{};

  String get _today => today();

  @override
  void initState() {
    super.initState();
    _load();
  }

  Future<void> _load() async {
    if (mounted) setState(() => _loading = true);

    List<Food> foods = <Food>[];
    List<FoodLog> logs = <FoodLog>[];

    try {
      foods = await ref.read(foodRepositoryProvider).getFoods();
    } on Object catch (_) {}
    try {
      logs = await ref.read(foodRepositoryProvider).getDailyLogs(_today);
    } on Object catch (_) {}

    if (!mounted) return;
    setState(() {
      _foods = foods;
      _logs = logs;
      _loading = false;
    });
  }

  void _clearSelection() {
    setState(() {
      _mode = _SelectionMode.none;
      _selectedLogIds.clear();
      _selectedFoodIds.clear();
    });
  }

  Future<void> _openLogSheet(Food food) async {
    final double? quantity = await showModalBottomSheet<double>(
      context: context,
      isScrollControlled: true,
      backgroundColor: Colors.transparent,
      barrierColor: AppColors.scrim,
      builder: (BuildContext sheetContext) => _LogFoodSheet(food: food),
    );
    if (quantity == null) return;

    try {
      await ref.read(foodRepositoryProvider).logFood(
            foodId: food.id,
            quantityGrams: quantity,
            mealType: 'breakfast',
            date: _today,
          );
      await _load();
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(content: Text('Meal logged')),
        );
      }
    } on Object catch (_) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(
              content: Text('Failed to log food. Please try again.')),
        );
      }
    }
  }

  Future<void> _deleteLog(FoodLog log) async {
    final bool confirmed = await confirmDialog(
      context,
      title: 'Delete food log?',
      message: "This will remove the entry from today's log.",
    );
    if (!confirmed) return;

    try {
      await ref.read(foodRepositoryProvider).deleteFoodLog(log.id);
      await _load();
    } on Object catch (_) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(content: Text('Failed to delete. Please try again.')),
        );
      }
    }
  }

  Future<void> _deleteSelectedLogs() async {
    if (_selectedLogIds.isEmpty) return;
    final int count = _selectedLogIds.length;
    try {
      for (final int id in _selectedLogIds.toList()) {
        await ref.read(foodRepositoryProvider).deleteFoodLog(id);
      }
      _clearSelection();
      await _load();
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text('Deleted $count log${count > 1 ? 's' : ''}')),
        );
      }
    } on Object catch (_) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(content: Text('Failed to delete logs.')),
        );
      }
    }
  }

  Future<void> _logSelectedFoods() async {
    if (_selectedFoodIds.isEmpty) return;
    try {
      for (final int id in _selectedFoodIds.toList()) {
        await ref.read(foodRepositoryProvider).logFood(
              foodId: id,
              quantityGrams: 100,
              mealType: 'breakfast',
              date: _today,
            );
      }
      _clearSelection();
      await _load();
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(content: Text('Meal logged')),
        );
      }
    } on Object catch (_) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(content: Text('Failed to log foods.')),
        );
      }
    }
  }

  List<Food> get _filteredFoods {
    final String query = _query.trim().toLowerCase();
    if (query.isEmpty) return _foods;
    return _foods
        .where((Food food) => food.name.toLowerCase().contains(query))
        .toList();
  }

  @override
  Widget build(BuildContext context) {
    if (_loading) {
      return const PageScaffold(scrollable: false, child: SkeletonList());
    }

    final bool selectingLogs = _mode == _SelectionMode.deleteLogs;
    final bool selectingFoods = _mode == _SelectionMode.logFoods;
    final List<Food> foods = _filteredFoods;

    return PageScaffold(
      scrollable: false,
      title: 'Food log',
      child: Column(
        children: <Widget>[
          Padding(
            padding: const EdgeInsets.only(bottom: 20),
            child: AppCard(
              padding: const EdgeInsets.symmetric(horizontal: 14),
              child: Row(
                children: <Widget>[
                  const Icon(
                    Icons.search,
                    size: 20,
                    color: AppColors.textMuted,
                  ),
                  const SizedBox(width: 10),
                  Expanded(
                    child: TextField(
                      onChanged: (String value) =>
                          setState(() => _query = value),
                      style: const TextStyle(
                        fontSize: 16,
                        color: AppColors.textPrimary,
                      ),
                      decoration: const InputDecoration(
                        hintText: 'Search the food library',
                        border: InputBorder.none,
                        enabledBorder: InputBorder.none,
                        focusedBorder: InputBorder.none,
                        filled: false,
                        contentPadding: EdgeInsets.symmetric(vertical: 14),
                      ),
                    ),
                  ),
                ],
              ),
            ),
          ),
          Expanded(
            child: ListView(
              padding: const EdgeInsets.only(bottom: 100),
              children: <Widget>[
                Column(
                  crossAxisAlignment: CrossAxisAlignment.stretch,
                  children: <Widget>[
                      Row(
                        children: <Widget>[
                          const Expanded(
                            child: Text(
                              "Today's log",
                              style: AppText.sectionTitle,
                            ),
                          ),
                          if (selectingLogs)
                            Text(
                              '${_selectedLogIds.length} selected',
                              style: const TextStyle(
                                fontSize: 14,
                                fontWeight: FontWeight.w600,
                                color: AppColors.textPrimary,
                              ),
                            ),
                        ],
                      ),
                      const SizedBox(height: 10),
                      if (_logs.isEmpty)
                        const Padding(
                          padding: EdgeInsets.symmetric(vertical: 20),
                          child: Text(
                            'No foods logged yet',
                            textAlign: TextAlign.center,
                            style: TextStyle(
                              fontSize: 15,
                              color: AppColors.textSecondary,
                            ),
                          ),
                        )
                      else
                        for (int index = 0; index < _logs.length; index++)
                          Padding(
                            padding: EdgeInsets.only(
                              bottom: index == _logs.length - 1 ? 0 : 8,
                            ),
                            child: FoodLogRow(
                              log: _logs[index],
                              selecting: selectingLogs,
                              selected:
                                  _selectedLogIds.contains(_logs[index].id),
                              onTap: () {
                                if (selectingLogs) {
                                  setState(() {
                                    final int id = _logs[index].id;
                                    if (!_selectedLogIds.remove(id)) {
                                      _selectedLogIds.add(id);
                                    }
                                  });
                                } else {
                                  _deleteLog(_logs[index]);
                                }
                              },
                              onLongPress: () {
                                if (_mode == _SelectionMode.none) {
                                  setState(() {
                                    _mode = _SelectionMode.deleteLogs;
                                    _selectedLogIds.add(_logs[index].id);
                                  });
                                }
                              },
                            ),
                          ),
                  ],
                ),
                const SizedBox(height: 24),
                SectionHeader(
                  title: 'Food library',
                  subtitle: 'Nutrition per 100 g · hold to multi-select',
                  trailing: Text(
                    selectingFoods
                        ? '${_selectedFoodIds.length} selected'
                        : '${foods.length} foods',
                    style: AppText.label,
                  ),
                ),
                const SizedBox(height: 12),
                if (foods.isEmpty)
                  const Padding(
                    padding: EdgeInsets.symmetric(vertical: 40),
                    child: Column(
                      children: <Widget>[
                        Icon(
                          Icons.search,
                          size: 48,
                          color: AppColors.textFaint,
                        ),
                        SizedBox(height: 12),
                        Text(
                          'No foods match your search',
                          style: TextStyle(
                            fontSize: 15,
                            color: AppColors.textSecondary,
                          ),
                        ),
                      ],
                    ),
                  )
                else
                  LayoutBuilder(
                    builder:
                        (BuildContext context, BoxConstraints constraints) {
                      final bool twoColumns =
                          MediaQuery.sizeOf(context).width >=
                              AppLayout.desktopBreakpoint;
                      return Wrap(
                        spacing: 12,
                        runSpacing: 8,
                        alignment: WrapAlignment.spaceBetween,
                        children: <Widget>[
                          for (int index = 0; index < foods.length; index++)
                            ConstrainedBox(
                              constraints: BoxConstraints(
                                minWidth: twoColumns ? 280 : constraints.maxWidth,
                                maxWidth: twoColumns
                                    ? (constraints.maxWidth - 12) / 2
                                    : constraints.maxWidth,
                              ),
                              child: FoodRow(
                                food: foods[index],
                                selecting: selectingFoods,
                                selected:
                                    _selectedFoodIds.contains(foods[index].id),
                                onTap: () {
                                  if (selectingFoods) {
                                    setState(() {
                                      final int id = foods[index].id;
                                      if (!_selectedFoodIds.remove(id)) {
                                        _selectedFoodIds.add(id);
                                      }
                                    });
                                  } else {
                                    _openLogSheet(foods[index]);
                                  }
                                },
                                onLongPress: () {
                                  if (_mode == _SelectionMode.none) {
                                    setState(() {
                                      _mode = _SelectionMode.logFoods;
                                      _selectedFoodIds.add(foods[index].id);
                                    });
                                  }
                                },
                              ),
                            ),
                        ],
                      );
                    },
                  ),
              ],
            ),
          ),
          if (_mode == _SelectionMode.deleteLogs)
            _SelectionBar(
              cancelLabel: 'Cancel',
              actionLabel: 'Delete selected (${_selectedLogIds.length})',
              actionColor: AppColors.destructive,
              onCancel: _clearSelection,
              onAction: _deleteSelectedLogs,
            ),
          if (_mode == _SelectionMode.logFoods)
            _SelectionBar(
              cancelLabel: 'Cancel',
              actionLabel: 'Log selected (${_selectedFoodIds.length})',
              actionColor: AppColors.primary,
              onCancel: _clearSelection,
              onAction: _logSelectedFoods,
            ),
        ],
      ),
    );
  }
}

class _SelectionBar extends StatelessWidget {
  const _SelectionBar({
    required this.cancelLabel,
    required this.actionLabel,
    required this.actionColor,
    required this.onCancel,
    required this.onAction,
  });

  final String cancelLabel;
  final String actionLabel;
  final Color actionColor;
  final VoidCallback onCancel;
  final VoidCallback onAction;

  @override
  Widget build(BuildContext context) => Container(
        padding: const EdgeInsets.fromLTRB(16, 12, 16, 12),
        decoration: const BoxDecoration(
          color: AppColors.surface,
          border: Border(top: BorderSide(color: AppColors.border)),
        ),
        child: Row(
          children: <Widget>[
            Expanded(
              child: OutlineButton(label: cancelLabel, onPressed: onCancel),
            ),
            const SizedBox(width: 12),
            Expanded(
              child: PrimaryButton(
                label: actionLabel,
                background: actionColor,
                onPressed: onAction,
              ),
            ),
          ],
        ),
      );
}

/// Quantity entry sheet with a live macro preview.
class _LogFoodSheet extends StatefulWidget {
  const _LogFoodSheet({required this.food});

  final Food food;

  @override
  State<_LogFoodSheet> createState() => _LogFoodSheetState();
}

class _LogFoodSheetState extends State<_LogFoodSheet> {
  final TextEditingController _quantity = TextEditingController(text: '100');

  double get _grams {
    final double? parsed = double.tryParse(_quantity.text.trim());
    if (parsed == null || parsed <= 0) return 1;
    return parsed;
  }

  @override
  void dispose() {
    _quantity.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final Food food = widget.food;
    final double factor = _grams / 100;

    return Padding(
      padding: EdgeInsets.only(
        bottom: MediaQuery.of(context).viewInsets.bottom,
      ),
      child: Container(
        decoration: BoxDecoration(
          color: AppColors.surface,
          borderRadius: const BorderRadius.vertical(
            top: Radius.circular(AppRadius.xl),
          ),
          border: Border.all(color: AppColors.border),
        ),
        padding: const EdgeInsets.fromLTRB(18, 16, 18, 24),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: <Widget>[
            Row(
              children: <Widget>[
                Expanded(
                  child: Text(
                    'Log ${food.name}',
                    style: const TextStyle(
                      fontSize: 19,
                      fontWeight: FontWeight.w700,
                      color: AppColors.textPrimary,
                    ),
                  ),
                ),
                IconButton(
                  onPressed: () => Navigator.of(context).pop(),
                  splashRadius: 22,
                  icon: const Icon(
                    Icons.close,
                    size: 24,
                    color: AppColors.textMuted,
                  ),
                ),
              ],
            ),
            const SizedBox(height: 12),
            const SheetLabel('Quantity (grams)'),
            TextField(
              controller: _quantity,
              autofocus: true,
              keyboardType: TextInputType.number,
              onChanged: (_) => setState(() {}),
              style:
                  const TextStyle(fontSize: 17, color: AppColors.textPrimary),
              decoration: const InputDecoration(hintText: '100'),
            ),
            const SizedBox(height: 20),
            SheetLabel('Preview (${fmtNum(_grams)}g)'),
            MacroStrip(
              calories: food.caloriesPer100g * factor,
              protein: food.proteinPer100g * factor,
              carbs: food.carbsPer100g * factor,
              fat: food.fatPer100g * factor,
              large: true,
            ),
            const SizedBox(height: 24),
            PrimaryButton(
              label: 'Log food',
              onPressed: () => Navigator.of(context).pop(_grams),
            ),
          ],
        ),
      ),
    );
  }
}
