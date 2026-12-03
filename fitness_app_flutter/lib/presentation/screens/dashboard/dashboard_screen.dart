/// Dashboard tab — streak hero, today's nutrition, today's workout and the
/// 30-day activity grid. Mirrors `mobile/app/(tabs)/index.tsx`.
library;

import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../../../core/constants/design_tokens.dart';
import '../../../core/constants/schedule_constants.dart';
import '../../../core/utils/date_utils.dart';
import '../../../core/utils/schedule_store.dart';
import '../../../data/models/food.dart';
import '../../../data/models/streak.dart';
import '../../../data/models/workout.dart';
import '../../providers/api_providers.dart';
import '../../widgets/activity_grid.dart';
import '../../widgets/controls.dart';
import '../../widgets/nutrition_summary_card.dart';
import '../../widgets/page_scaffold.dart';
import '../../widgets/sheet.dart';
import '../../widgets/streak_summary_card.dart';
import '../../widgets/workout_summary_card.dart';

class DashboardScreen extends ConsumerStatefulWidget {
  const DashboardScreen({super.key});

  @override
  ConsumerState<DashboardScreen> createState() => _DashboardScreenState();
}

class _DashboardScreenState extends ConsumerState<DashboardScreen> {
  bool _loading = true;
  DailySummary? _summary;
  DailyGoals _goals = const DailyGoals();
  Workout? _workout;
  StreakData? _streak;
  final Map<String, DayStatus> _activity = <String, DayStatus>{};

  List<ScheduleDay> _schedule = buildInitialSchedule();
  String _programStart = '';

  @override
  void initState() {
    super.initState();
    _loadAll();
  }

  Future<void> _loadAll() async {
    if (mounted) setState(() => _loading = true);

    final String date = today();
    final String from30 = subDays(date, 29);

    DailySummary? summary;
    DailyGoals goals = const DailyGoals();
    Workout? workout;
    StreakData? streak;
    List<Workout> recent = <Workout>[];
    List<String> restDays = <String>[];

    try {
      summary = await ref.read(foodRepositoryProvider).getDailySummary(date);
    } on Object catch (_) {}
    try {
      goals = await ref.read(foodRepositoryProvider).getGoals();
    } on Object catch (_) {}
    try {
      final List<Workout> todays = await ref
          .read(workoutRepositoryProvider)
          .getWorkouts(dateFrom: date, dateTo: date);
      if (todays.isNotEmpty) workout = todays.first;
    } on Object catch (_) {}
    try {
      streak = await ref.read(streakRepositoryProvider).getStreak();
    } on Object catch (_) {}
    try {
      recent = await ref
          .read(workoutRepositoryProvider)
          .getWorkouts(dateFrom: from30, dateTo: date);
    } on Object catch (_) {}
    try {
      restDays =
          await ref.read(streakRepositoryProvider).getRestDays(from30, date);
    } on Object catch (_) {}

    final Map<String, DayStatus> activity = <String, DayStatus>{};
    for (int i = 29; i >= 0; i--) {
      activity[subDays(date, i)] = DayStatus.none;
    }
    for (final Workout w in recent) {
      if (w.date.isNotEmpty) activity[w.date] = DayStatus.workout;
    }
    for (final String restDate in restDays) {
      activity[restDate] = DayStatus.rest;
    }

    final List<ScheduleDay> schedule =
        await loadSchedule(ref.read(storageServiceProvider));
    final String startDate =
        await loadProgramStartDate(ref.read(storageServiceProvider));

    if (!mounted) return;
    setState(() {
      _summary = summary;
      _goals = goals;
      _workout = workout;
      _streak = streak;
      _activity
        ..clear()
        ..addAll(activity);
      _schedule = schedule;
      _programStart = startDate;
      _loading = false;
    });
  }

  ScheduleDay get _todaySchedule {
    final int index = programDayIndex(_programStart);
    if (index < _schedule.length) return _schedule[index];
    return buildInitialSchedule()[index];
  }

  Future<void> _openGoals() async {
    final DailyGoals? result = await showGoalsSheet(
      context,
      goals: _goals,
      onSave: (DailyGoals goals) async {
        await ref.read(foodRepositoryProvider).updateGoals(goals);
      },
    );
    if (result != null) await _loadAll();
  }

  @override
  Widget build(BuildContext context) {
    if (_loading) {
      return const PageScaffold(scrollable: false, child: SkeletonList());
    }

    final DailySummary summary =
        _summary ?? DailySummary.empty(today(), _goals);
    final ScheduleDay scheduled = _todaySchedule;
    final StreakData streak =
        _streak ?? const StreakData(currentStreak: 0, longestStreak: 0);
    final bool isDesktop =
        MediaQuery.sizeOf(context).width >= AppLayout.desktopBreakpoint;

    return RefreshIndicator(
      onRefresh: _loadAll,
      color: AppColors.textPrimary,
      child: PageScaffold(
        scrollable: false,
        child: SingleChildScrollView(
          physics: const AlwaysScrollableScrollPhysics(),
          padding: const EdgeInsets.only(bottom: 28),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: <Widget>[
              _boardHeader(scheduled),
              _streakCard(streak, expanded: isDesktop),
              if (isDesktop)
                Row(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: <Widget>[
                    Expanded(child: _nutritionCard(summary)),
                    const SizedBox(width: AppSpacing.lg),
                    Expanded(child: _workoutCard(scheduled)),
                  ],
                )
              else ...<Widget>[
                _nutritionCard(summary),
                _workoutCard(scheduled),
              ],
              _section(ActivityGrid(activityByDate: _activity)),
            ],
          ),
        ),
      ),
    );
  }

  Widget _streakCard(StreakData streak, {required bool expanded}) => Padding(
        padding: const EdgeInsets.only(bottom: 16),
        child: StreakSummaryCard(
          currentStreak: streak.currentStreak,
          longestStreak: streak.longestStreak,
          activityByDate: _activity,
          expanded: expanded,
        ),
      );

  Widget _nutritionCard(DailySummary summary) => _section(
        NutritionSummaryCard(
          calories: summary.calories,
          protein: summary.protein,
          carbs: summary.carbs,
          fat: summary.fat,
          goalCalories: _goals.calories.toDouble(),
          goalProtein: _goals.protein.toDouble(),
          goalCarbs: _goals.carbs.toDouble(),
          goalFat: _goals.fat.toDouble(),
          onEditGoals: _openGoals,
        ),
      );

  Widget _workoutCard(ScheduleDay scheduled) => _section(
        WorkoutSummaryCard(
          workout: _workout,
          dayLabel: scheduled.label,
          focus: scheduled.focus,
          isRestDay: scheduled.isRestDay,
          onTap: () => context.go('/workouts'),
        ),
      );

  /// Status-first board header: what today is, and whether it is on schedule.
  Widget _boardHeader(ScheduleDay scheduled) {
    final String focusLine = scheduled.isRestDay
        ? 'Recovery day'
        : scheduled.focus;
    final bool isDesktop =
        MediaQuery.sizeOf(context).width >= AppLayout.desktopBreakpoint;

    return Container(
      margin: const EdgeInsets.only(bottom: 16),
      padding: const EdgeInsets.only(bottom: 16),
      decoration: const BoxDecoration(
        border: Border(bottom: BorderSide(color: AppColors.border)),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: <Widget>[
          Row(
            crossAxisAlignment: CrossAxisAlignment.baseline,
            textBaseline: TextBaseline.alphabetic,
            children: <Widget>[
              Text(
                isDesktop ? 'Today' : 'DeCal',
                style: isDesktop
                    ? AppText.pageTitle
                    : AppText.pageTitle.copyWith(
                        fontSize: 26,
                        fontWeight: FontWeight.w900,
                        color: AppColors.primary,
                        letterSpacing: 2,
                        shadows: const <Shadow>[
                          Shadow(color: Color(0x59B8F24C), blurRadius: 10),
                        ],
                      ),
              ),
              const SizedBox(width: 12),
              Expanded(
                child: Text(
                  formatFull(today()),
                  style: AppText.date,
                  overflow: TextOverflow.ellipsis,
                  textAlign: TextAlign.right,
                ),
              ),
            ],
          ),
          const SizedBox(height: 8),
          Row(
            crossAxisAlignment: CrossAxisAlignment.baseline,
            textBaseline: TextBaseline.alphabetic,
            children: <Widget>[
              Text(
                scheduled.label,
                style: AppText.body.copyWith(
                  fontWeight: FontWeight.w700,
                  fontSize: 20,
                ),
              ),
              const Padding(
                padding: EdgeInsets.symmetric(horizontal: 10),
                child: Text(
                  '/',
                  style: TextStyle(fontSize: 18, color: AppColors.textMuted),
                ),
              ),
              Expanded(
                child: Text(
                  focusLine,
                  style: AppText.body.copyWith(
                    fontSize: 20,
                    color: AppColors.textSecondary,
                  ),
                  overflow: TextOverflow.ellipsis,
                ),
              ),
            ],
          ),
        ],
      ),
    );
  }

  Widget _section(Widget child) => Padding(
        padding: const EdgeInsets.only(bottom: 16),
        child: child,
      );
}

/// Goals editor sheet. Returns the saved goals, or `null` if cancelled.
Future<DailyGoals?> showGoalsSheet(
  BuildContext context, {
  required DailyGoals goals,
  required Future<void> Function(DailyGoals goals) onSave,
}) =>
    showAppSheet<DailyGoals>(
      context: context,
      title: 'Daily Goals',
      maxHeightFactor: 0.75,
      builder: (BuildContext sheetContext) =>
          _GoalsForm(goals: goals, onSave: onSave),
    );

class _GoalsForm extends StatefulWidget {
  const _GoalsForm({required this.goals, required this.onSave});

  final DailyGoals goals;
  final Future<void> Function(DailyGoals goals) onSave;

  @override
  State<_GoalsForm> createState() => _GoalsFormState();
}

class _GoalsFormState extends State<_GoalsForm> {
  late final TextEditingController _calories =
      TextEditingController(text: '${widget.goals.calories}');
  late final TextEditingController _protein =
      TextEditingController(text: '${widget.goals.protein}');
  late final TextEditingController _carbs =
      TextEditingController(text: '${widget.goals.carbs}');
  late final TextEditingController _fat =
      TextEditingController(text: '${widget.goals.fat}');
  bool _saving = false;

  @override
  void dispose() {
    _calories.dispose();
    _protein.dispose();
    _carbs.dispose();
    _fat.dispose();
    super.dispose();
  }

  int _value(TextEditingController controller, int fallback) {
    final int? parsed = int.tryParse(controller.text.trim());
    return parsed ?? fallback;
  }

  Future<void> _save() async {
    setState(() => _saving = true);
    final DailyGoals goals = DailyGoals(
      calories: _value(_calories, 2000).clamp(500, 10000).toInt(),
      protein: _value(_protein, 150).clamp(20, 1000).toInt(),
      carbs: _value(_carbs, 200).clamp(20, 1000).toInt(),
      fat: _value(_fat, 70).clamp(10, 1000).toInt(),
    );
    try {
      await widget.onSave(goals);
      if (mounted) Navigator.of(context).pop(goals);
    } on Object catch (_) {
      if (mounted) setState(() => _saving = false);
    }
  }

  @override
  Widget build(BuildContext context) => Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: <Widget>[
          _field('Calories (kcal)', _calories, '2000'),
          _field('Protein (g)', _protein, '150'),
          _field('Carbs (g)', _carbs, '200'),
          _field('Fat (g)', _fat, '70'),
          const SizedBox(height: 8),
          PrimaryButton(
            label: _saving ? 'Saving...' : 'Save Goals',
            onPressed: _saving ? null : _save,
          ),
        ],
      );

  Widget _field(String label, TextEditingController controller, String hint) =>
      Padding(
        padding: const EdgeInsets.only(bottom: 18),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: <Widget>[
            SheetLabel(label),
            TextField(
              controller: controller,
              keyboardType: TextInputType.number,
              style:
                  const TextStyle(fontSize: 17, color: AppColors.textPrimary),
              decoration: InputDecoration(hintText: hint),
            ),
          ],
        ),
      );
}
