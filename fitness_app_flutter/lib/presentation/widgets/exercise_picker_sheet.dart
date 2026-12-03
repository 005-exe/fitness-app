/// Exercise picker sheet used by the Workouts schedule editor. Includes search,
/// "light activity" filtering for rest days and inline custom-exercise creation.
library;

import 'package:flutter/material.dart';

import '../../core/constants/design_tokens.dart';
import '../../core/utils/format_utils.dart';
import '../../data/models/workout.dart';

/// Opens the picker. Returns the chosen exercise, or `null` when dismissed.
Future<Exercise?> showExercisePicker({
  required BuildContext context,
  required List<Exercise> exercises,
  required String title,
  bool lightActivitiesOnly = false,
  Future<Exercise?> Function(String name)? onCreateExercise,
}) =>
    showModalBottomSheet<Exercise>(
      context: context,
      isScrollControlled: true,
      backgroundColor: Colors.transparent,
      barrierColor: AppColors.scrim,
      builder: (BuildContext sheetContext) => _ExercisePickerSheet(
        exercises: exercises,
        title: title,
        lightActivitiesOnly: lightActivitiesOnly,
        onCreateExercise: onCreateExercise,
      ),
    );

bool isLightActivity(String name) {
  final String lower = name.toLowerCase();
  const List<String> keywords = <String>[
    'walk',
    'jog',
    'cycl',
    'swim',
    'yoga',
    'stretch',
    'mobilit',
    'foam roll',
  ];
  return keywords.any(lower.contains);
}

class _ExercisePickerSheet extends StatefulWidget {
  const _ExercisePickerSheet({
    required this.exercises,
    required this.title,
    required this.lightActivitiesOnly,
    required this.onCreateExercise,
  });

  final List<Exercise> exercises;
  final String title;
  final bool lightActivitiesOnly;
  final Future<Exercise?> Function(String name)? onCreateExercise;

  @override
  State<_ExercisePickerSheet> createState() => _ExercisePickerSheetState();
}

class _ExercisePickerSheetState extends State<_ExercisePickerSheet> {
  final TextEditingController _search = TextEditingController();
  final TextEditingController _customName = TextEditingController();
  bool _showAll = false;
  bool _creating = false;
  bool _saving = false;

  @override
  void dispose() {
    _search.dispose();
    _customName.dispose();
    super.dispose();
  }

  List<Exercise> get _visible {
    final String query = _search.text.trim().toLowerCase();
    Iterable<Exercise> list = widget.exercises;
    if (widget.lightActivitiesOnly && !_showAll) {
      list = list.where((Exercise e) => isLightActivity(e.name));
    }
    if (query.isNotEmpty) {
      list = list.where((Exercise e) => e.name.toLowerCase().contains(query));
    }
    return list.toList();
  }

  @override
  Widget build(BuildContext context) {
    final double maxHeight = MediaQuery.of(context).size.height * 0.85;
    final List<Exercise> visible = _visible;

    return ConstrainedBox(
      constraints: BoxConstraints(maxHeight: maxHeight),
      child: Container(
        decoration: const BoxDecoration(
          color: AppColors.surface,
          borderRadius: BorderRadius.vertical(
            top: Radius.circular(AppRadius.xl),
          ),
        ),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: <Widget>[
            Container(
              padding: const EdgeInsets.fromLTRB(18, 16, 12, 16),
              decoration: const BoxDecoration(
                border: Border(bottom: BorderSide(color: AppColors.border)),
              ),
              child: Row(
                children: <Widget>[
                  Expanded(
                    child: Text(
                      widget.title,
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
            ),
            Expanded(
              child: Column(
                children: <Widget>[
                  Padding(
                    padding: const EdgeInsets.fromLTRB(16, 12, 16, 8),
                    child: TextField(
                      controller: _search,
                      onChanged: (_) => setState(() {}),
                      decoration: const InputDecoration(
                        hintText: 'Search exercises...',
                        prefixIcon: Icon(Icons.search,
                            size: 20, color: AppColors.textMuted),
                      ),
                    ),
                  ),
                  if (widget.lightActivitiesOnly && !_showAll)
                    Padding(
                      padding: const EdgeInsets.symmetric(horizontal: 16),
                      child: Row(
                        children: <Widget>[
                          const Expanded(
                            child: Text(
                              'Showing light activities only',
                              style: TextStyle(
                                fontSize: 12,
                                color: AppColors.textMuted,
                              ),
                            ),
                          ),
                          TextButton(
                            onPressed: () => setState(() => _showAll = true),
                            child: const Text('Show all'),
                          ),
                        ],
                      ),
                    ),
                  Expanded(
                    child: visible.isEmpty
                        ? const Center(
                            child: Padding(
                              padding: EdgeInsets.all(24),
                              child: Text(
                                'No exercises match your search',
                                style: TextStyle(color: AppColors.textMuted),
                              ),
                            ),
                          )
                        : ListView.separated(
                            padding: const EdgeInsets.fromLTRB(16, 8, 16, 16),
                            itemCount: visible.length,
                            separatorBuilder:
                                (BuildContext context, int index) =>
                                    const SizedBox(height: 8),
                            itemBuilder: (BuildContext context, int index) {
                              final Exercise exercise = visible[index];
                              return GestureDetector(
                                onTap: () =>
                                    Navigator.of(context).pop(exercise),
                                child: Container(
                                  padding: const EdgeInsets.all(12),
                                  decoration: AppDecor.flat(),
                                  child: Row(
                                    children: <Widget>[
                                      Expanded(
                                        child: Column(
                                          crossAxisAlignment:
                                              CrossAxisAlignment.start,
                                          children: <Widget>[
                                            Text(
                                              exercise.name,
                                              style: const TextStyle(
                                                fontSize: 15,
                                                fontWeight: FontWeight.w600,
                                                color: AppColors.textPrimary,
                                              ),
                                            ),
                                            if (exercise.muscleGroup != null ||
                                                exercise.equipment != null)
                                              Text(
                                                <String>[
                                                  if (exercise.muscleGroup !=
                                                      null)
                                                    titleCase(
                                                        exercise.muscleGroup!),
                                                  if (exercise.equipment !=
                                                      null)
                                                    exercise.equipment!,
                                                ].join(' · '),
                                                style: const TextStyle(
                                                  fontSize: 11,
                                                  color: AppColors.textMuted,
                                                ),
                                              ),
                                          ],
                                        ),
                                      ),
                                      const Icon(
                                        Icons.add_circle_outline,
                                        size: 22,
                                        color: AppColors.textPrimary,
                                      ),
                                    ],
                                  ),
                                ),
                              );
                            },
                          ),
                  ),
                  if (widget.onCreateExercise != null)
                    Container(
                      decoration: const BoxDecoration(
                        border:
                            Border(top: BorderSide(color: AppColors.border)),
                      ),
                      padding: const EdgeInsets.fromLTRB(16, 12, 16, 20),
                      child: _creating
                          ? Row(
                              children: <Widget>[
                                Expanded(
                                  child: TextField(
                                    controller: _customName,
                                    autofocus: true,
                                    decoration: const InputDecoration(
                                      hintText: 'Custom exercise name',
                                    ),
                                  ),
                                ),
                                const SizedBox(width: 8),
                                SizedBox(
                                  height: 48,
                                  child: FilledButton(
                                    onPressed: _saving ? null : _create,
                                    style: FilledButton.styleFrom(
                                      backgroundColor: AppColors.textPrimary,
                                    ),
                                    child: _saving
                                        ? const SizedBox(
                                            width: 18,
                                            height: 18,
                                            child: CircularProgressIndicator(
                                              strokeWidth: 2,
                                              color: AppColors.textOnDark,
                                            ),
                                          )
                                        : const Text('Add'),
                                  ),
                                ),
                              ],
                            )
                          : TextButton.icon(
                              onPressed: () => setState(() => _creating = true),
                              icon: const Icon(Icons.add, size: 18),
                              label: const Text('Create custom exercise'),
                              style: TextButton.styleFrom(
                                foregroundColor: AppColors.textPrimary,
                              ),
                            ),
                    ),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }

  Future<void> _create() async {
    final String name = _customName.text.trim();
    if (name.isEmpty) return;
    setState(() => _saving = true);
    try {
      final Exercise? created = await widget.onCreateExercise!(name);
      if (!mounted) return;
      if (created != null) {
        Navigator.of(context).pop(created);
      } else {
        setState(() => _saving = false);
      }
    } on Object catch (_) {
      if (mounted) setState(() => _saving = false);
    }
  }
}
