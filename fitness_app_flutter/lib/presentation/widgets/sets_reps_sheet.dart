/// Sets × reps editor for a scheduled exercise. Uses minutes instead of sets
/// for rest days and cardio activities, matching the React Native sheet.
library;

import 'package:flutter/material.dart';

import 'controls.dart';
import 'sheet.dart';

Future<void> showSetsRepsSheet({
  required BuildContext context,
  required String exerciseName,
  required int sets,
  required int reps,
  required bool isMinutesMode,
  required void Function(int sets, int reps) onChange,
}) =>
    showAppSheet<void>(
      context: context,
      title: exerciseName,
      maxHeightFactor: 0.55,
      footer: const SizedBox.shrink(),
      builder: (BuildContext sheetContext) => _SetsRepsForm(
        sets: sets,
        reps: reps,
        isMinutesMode: isMinutesMode,
        onChange: onChange,
      ),
    );

class _SetsRepsForm extends StatefulWidget {
  const _SetsRepsForm({
    required this.sets,
    required this.reps,
    required this.isMinutesMode,
    required this.onChange,
  });

  final int sets;
  final int reps;
  final bool isMinutesMode;
  final void Function(int sets, int reps) onChange;

  @override
  State<_SetsRepsForm> createState() => _SetsRepsFormState();
}

class _SetsRepsFormState extends State<_SetsRepsForm> {
  late int _sets = widget.sets;
  late int _reps = widget.reps;

  void _update({int? sets, int? reps}) {
    setState(() {
      _sets = sets ?? _sets;
      _reps = reps ?? _reps;
    });
    widget.onChange(_sets, _reps);
  }

  @override
  Widget build(BuildContext context) => Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: <Widget>[
          if (!widget.isMinutesMode) ...<Widget>[
            const SheetLabel('Sets'),
            NumberStepper(
              value: _sets,
              max: 20,
              onDecrement: (int value) => _update(sets: value),
              onIncrement: (int value) => _update(sets: value),
            ),
            const SizedBox(height: 22),
          ],
          SheetLabel(widget.isMinutesMode ? 'Minutes' : 'Reps'),
          NumberStepper(
            value: _reps,
            max: widget.isMinutesMode ? 240 : 100,
            onDecrement: (int value) => _update(reps: value),
            onIncrement: (int value) => _update(reps: value),
          ),
          const SizedBox(height: 24),
          PrimaryButton(
            label: 'Done',
            onPressed: () => Navigator.of(context).pop(),
          ),
        ],
      );
}
