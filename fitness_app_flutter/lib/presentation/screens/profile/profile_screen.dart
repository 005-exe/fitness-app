/// Profile tab — weight tracking, settings, about, schedule reset.
/// Mirrors `mobile/app/(tabs)/profile.tsx` 1:1.
library;

import 'dart:convert';

import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:intl/intl.dart';
import 'package:package_info_plus/package_info_plus.dart';

import '../../../core/constants/design_tokens.dart';
import '../../../core/storage/storage_service.dart' show StorageService;
import '../../../core/utils/date_utils.dart' show dateFormat;
import '../../providers/api_providers.dart'
    show workoutRepositoryProvider, storageServiceProvider;
import '../../widgets/app_card.dart';
import '../../widgets/controls.dart';
import '../../widgets/page_scaffold.dart';
import '../../widgets/sheet.dart';

// Storage keys matching React Native
const String _kWeightHistory = 'profile_weight_history';
const String _kCurrentWeight = 'profile_current_weight';
const String _kUnitsMetric = 'profile_units_metric';
const String _kReducedMotion = 'profile_reduced_motion';

/// Weight entry stored in kg with ISO date string 'YYYY-MM-DD'
class _WeightEntry {
  const _WeightEntry({required this.weight, required this.date});

  final double weight; // kg
  final String date; // YYYY-MM-DD

  factory _WeightEntry.fromJson(Map<String, dynamic> json) =>
      _WeightEntry(weight: (json['weight'] as num).toDouble(), date: json['date'] as String);

  Map<String, dynamic> toJson() => <String, dynamic>{'weight': weight, 'date': date};
}

class ProfileScreen extends ConsumerStatefulWidget {
  const ProfileScreen({super.key});

  @override
  ConsumerState<ProfileScreen> createState() => _ProfileScreenState();
}

class _ProfileScreenState extends ConsumerState<ProfileScreen> {
  bool _loading = true;
  List<_WeightEntry> _weightHistory = <_WeightEntry>[];
  double? _currentWeightKg;
  String _weightInput = '';
  bool _isMetric = true;
  bool _reducedMotion = false;
  int? _totalWorkouts;
  String _appVersion = '';
  late final TextEditingController _weightController = TextEditingController();

  @override
  void initState() {
    super.initState();
    _weightController.addListener(() => setState(() => _weightInput = _weightController.text));
    _loadAll();
  }

  @override
  void dispose() {
    _weightController.dispose();
    super.dispose();
  }

  Future<void> _loadAll() async {
    if (mounted) setState(() => _loading = true);
    try {
      final StorageService storage = ref.read(storageServiceProvider);

      // Load from storage (parallel)
      final List<String?> stored = await Future.wait<String?>(<Future<String?>>[
        storage.getString(_kWeightHistory),
        storage.getString(_kCurrentWeight),
        storage.getString(_kUnitsMetric),
        storage.getString(_kReducedMotion),
      ]);

      if (stored[0] != null) {
        final List<dynamic> decoded = jsonDecode(stored[0]!) as List<dynamic>;
        _weightHistory = decoded
            .whereType<Map<String, dynamic>>()
            .map(_WeightEntry.fromJson)
            .toList()
          ..sort((_WeightEntry a, _WeightEntry b) =>
              b.date.compareTo(a.date)); // newest first
      }
      if (stored[1] != null) {
        _currentWeightKg = double.tryParse(stored[1]!);
      }
      if (stored[2] != null) {
        _isMetric = stored[2] == 'true';
      }
      if (stored[3] != null) {
        _reducedMotion = stored[3] == 'true';
      }

      // Fetch total workouts from API
      try {
        final List<dynamic> workouts = await ref.read(workoutRepositoryProvider).getWorkouts();
        _totalWorkouts = workouts.length;
      } on Object catch (_) {
        _totalWorkouts = 0;
      }

      // Get app version
      final PackageInfo info = await PackageInfo.fromPlatform()
          .timeout(const Duration(seconds: 1));
      _appVersion = info.version;

      if (mounted) setState(() => _loading = false);
    } on Object catch (e) {
      debugPrint('Failed to load profile data: $e');
      if (mounted) setState(() => _loading = false);
    }
  }

  Future<void> _persistWeight() async {
    final StorageService storage = ref.read(storageServiceProvider);
    await Future.wait<void>(<Future<void>>[
      storage.setString(_kWeightHistory, jsonEncode(_weightHistory.map((_WeightEntry e) => e.toJson()).toList())),
      storage.setString(_kCurrentWeight, _currentWeightKg!.toString()),
    ]);
  }

  Future<void> _handleLogWeight() async {
    final double? inputValue = double.tryParse(_weightInput);
    if (inputValue == null || inputValue <= 0) {
      if (!mounted) return;
      await infoDialog(context, title: 'Invalid weight', message: 'Please enter a valid weight');
      return;
    }

    final double weightKg = _isMetric ? inputValue : inputValue * 0.453592;
    final String todayStr = DateFormat(dateFormat).format(DateTime.now());

    final _WeightEntry newEntry = _WeightEntry(weight: weightKg, date: todayStr);

    // Update history: replace today's entry if exists, keep last 30 days
    _weightHistory = _weightHistory
        .where((_WeightEntry e) => e.date != todayStr)
        .toList()
      ..add(newEntry)
      ..sort((_WeightEntry a, _WeightEntry b) => b.date.compareTo(a.date))
      ..length = _weightHistory.length > 30 ? 30 : _weightHistory.length;

    _currentWeightKg = weightKg;
    _weightInput = '';

    await _persistWeight();

    if (mounted) {
      setState(() {});
      FocusScope.of(context).unfocus();
    }
  }

  String _formatWeight(double weightKg) {
    if (_isMetric) return '${weightKg.toStringAsFixed(1)} kg';
    final double lbs = weightKg * 2.20462;
    return '${lbs.toStringAsFixed(1)} lbs';
  }

  String _formatDate(String isoDate) {
    final DateTime date = DateFormat(dateFormat).parse(isoDate);
    return DateFormat('MMM d').format(date);
  }

  Future<void> _handleUnitsToggle(bool value) async {
    final StorageService storage = ref.read(storageServiceProvider);
    setState(() => _isMetric = value);
    await storage.setString(_kUnitsMetric, value.toString());
  }

  Future<void> _handleReducedMotionToggle(bool value) async {
    final StorageService storage = ref.read(storageServiceProvider);
    setState(() => _reducedMotion = value);
    await storage.setString(_kReducedMotion, value.toString());
  }

  Future<void> _handleResetSchedule() async {
    final bool confirmed = await confirmDialog(
      context,
      title: 'Reset Schedule to Default?',
      message: 'This will replace your current 7-day schedule with the premade '
          'Push/Legs/Pull + 4 Rest Days. Your custom days will be lost.',
      confirmLabel: 'Reset',
    );
    if (!confirmed || !mounted) return;

    await infoDialog(
      context,
      title: 'Reset Instructions',
      message: 'Go to the Workouts tab → tap the pencil icon (header) → tap '
          '"Reset to Default" to restore the premade schedule.',
    );
  }

  @override
  Widget build(BuildContext context) {
    if (_loading) {
      return const PageScaffold(
        title: 'Profile',
        scrollable: false,
        child: _ProfileSkeleton(),
      );
    }

    final double? displayWeight = _currentWeightKg;
    final List<_WeightEntry> recentHistory = _weightHistory.take(7).toList();
    final bool isDesktop =
        MediaQuery.sizeOf(context).width >= AppLayout.desktopBreakpoint;

    return PageScaffold(
      title: isDesktop ? 'Profile' : 'DeCal',
      titleStyle: isDesktop
          ? null
          : const TextStyle(
              fontSize: 26,
              fontWeight: FontWeight.w900,
              color: AppColors.primary,
              letterSpacing: 2,
              shadows: <Shadow>[
                Shadow(color: Color(0x59B8F24C), blurRadius: 10),
              ],
            ),
      actions: isDesktop
          ? const <Widget>[]
          : const <Widget>[
              Padding(
                padding: EdgeInsets.only(left: 8),
                child: Icon(Icons.fitness_center,
                    size: 24, color: AppColors.primary),
              ),
            ],
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: <Widget>[
          const Text('Track weight, preferences, and stats',
              style: TextStyle(fontSize: 14, color: AppColors.textSecondary)),
          const SizedBox(height: 24),

          // Weight Tracking
          _buildSection('Weight Tracking', _buildWeightTracking(displayWeight, recentHistory)),

          // Settings
          _buildSection('Settings', _buildSettings()),

          // About
          _buildSection('About', _buildAbout()),

          // Schedule Reset
          _buildSection('Schedule', _buildResetSchedule()),
        ],
      ),
    );
  }

  Widget _buildSection(String title, Widget child) => Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: <Widget>[
          Text(title, style: AppText.sectionTitle),
          const SizedBox(height: 12),
          child,
          const SizedBox(height: 24),
        ],
      );

  Widget _buildWeightTracking(double? displayWeight, List<_WeightEntry> recentHistory) => AppCard(
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: <Widget>[
            // Current weight display + input
            Column(
              crossAxisAlignment: CrossAxisAlignment.stretch,
              children: <Widget>[
                const Text('Current Weight', style: AppText.caption),
                const SizedBox(height: 2),
                Text(
                  displayWeight != null ? _formatWeight(displayWeight) : 'Not set',
                  style: AppText.metric.copyWith(fontSize: 28),
                ),
                const SizedBox(height: 12),
                Row(
                  children: <Widget>[
                    Expanded(
                      child: AppTextField(
                        controller: _weightController,
                        hint: _isMetric ? 'Enter kg' : 'Enter lbs',
                        keyboardType: TextInputType.number,
                      ),
                    ),
                    const SizedBox(width: 12),
                    SizedBox(
                      width: 88,
                      child: PrimaryButton(
                        label: 'Log',
                        onPressed: _handleLogWeight,
                        height: 48,
                      ),
                    ),
                  ],
                ),
              ],
            ),

            // Recent history
            if (recentHistory.isNotEmpty) ...<Widget>[
              const SizedBox(height: 20),
              const Divider(color: AppColors.border, height: 1),
              const SizedBox(height: 16),
              const Text('Recent (30 days)', style: AppText.caption),
              const SizedBox(height: 8),
              for (final _WeightEntry entry in recentHistory)
                Padding(
                  padding: const EdgeInsets.symmetric(vertical: 6),
                  child: Row(
                    children: <Widget>[
                      Text(_formatDate(entry.date), style: AppText.bodySmall),
                      const Spacer(),
                      Text(_formatWeight(entry.weight), style: AppText.body.copyWith(fontWeight: FontWeight.w600)),
                    ],
                  ),
                ),
            ],
          ],
        ),
      );

  Widget _buildSettings() => AppCard(
        child: Column(
          children: <Widget>[
            // Units toggle
            _SettingRow(
              title: 'Units',
              subtitle: _isMetric ? 'Metric (kg/g)' : 'Imperial (lbs/oz)',
              trailing: Switch(
                value: _isMetric,
                onChanged: _handleUnitsToggle,
                activeThumbColor: AppColors.primary,
                activeTrackColor: AppColors.primaryTint,
                inactiveThumbColor: AppColors.textSecondary,
                inactiveTrackColor: AppColors.border,
              ),
            ),
            const Divider(color: AppColors.border, height: 1),
            // Reduced Motion toggle
            _SettingRow(
              title: 'Reduced Motion',
              subtitle: 'Minimize animations and transitions',
              trailing: Switch(
                value: _reducedMotion,
                onChanged: _handleReducedMotionToggle,
                activeThumbColor: AppColors.primary,
                activeTrackColor: AppColors.primaryTint,
                inactiveThumbColor: AppColors.textSecondary,
                inactiveTrackColor: AppColors.border,
              ),
            ),
          ],
        ),
      );

  Widget _buildAbout() => AppCard(
        child: Column(
          children: <Widget>[
            _AboutRow(label: 'Total Workouts Logged', value: _totalWorkouts?.toString() ?? '—'),
            const Divider(color: AppColors.border, height: 1),
            _AboutRow(label: 'App Version', value: _appVersion.isEmpty ? '—' : _appVersion),
          ],
        ),
      );

  Widget _buildResetSchedule() => AppCard(
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: <Widget>[
            const Text(
              'Restore the premade 7-day schedule (Push / Legs / Pull + 4 Rest Days). '
              "This removes any custom days you've added.",
              style: TextStyle(fontSize: 14, height: 1.4, color: AppColors.textSecondary),
            ),
            const SizedBox(height: 16),
            OutlineButton(
              label: 'Reset Schedule to Default',
              onPressed: _handleResetSchedule,
            ),
          ],
        ),
      );
}

class _ProfileSkeleton extends StatelessWidget {
  const _ProfileSkeleton();

  @override
  Widget build(BuildContext context) => ListView(
        padding: const EdgeInsets.all(16),
        children: <Widget>[
          for (int i = 0; i < 4; i++)
            Padding(
              padding: const EdgeInsets.only(bottom: 16),
              child: Container(
                height: 120,
                decoration: BoxDecoration(
                  color: AppColors.trackEmpty,
                  borderRadius: BorderRadius.circular(AppRadius.card),
                ),
              ),
            ),
        ],
      );
}

class _SettingRow extends StatelessWidget {
  const _SettingRow({
    required this.title,
    required this.subtitle,
    required this.trailing,
  });

  final String title;
  final String subtitle;
  final Widget trailing;

  @override
  Widget build(BuildContext context) => Padding(
        padding: const EdgeInsets.symmetric(vertical: 16),
        child: Row(
          children: <Widget>[
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: <Widget>[
                  Text(title, style: AppText.body),
                  const SizedBox(height: 2),
                  Text(subtitle, style: AppText.bodySmall),
                ],
              ),
            ),
            trailing,
          ],
        ),
      );
}

class _AboutRow extends StatelessWidget {
  const _AboutRow({required this.label, required this.value});

  final String label;
  final String value;

  @override
  Widget build(BuildContext context) => Padding(
        padding: const EdgeInsets.symmetric(vertical: 16),
        child: Row(
          children: <Widget>[
            Expanded(child: Text(label, style: AppText.body.copyWith(color: AppColors.textSecondary))),
            Text(value, style: AppText.body.copyWith(fontWeight: FontWeight.w600)),
          ],
        ),
      );
}