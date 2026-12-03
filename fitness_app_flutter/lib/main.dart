/// Main entry point for the Flutter Fitness App.
/// Initializes Riverpod, Storage, and GoRouter.
library;

import 'package:flutter/material.dart';
import 'package:flutter/cupertino.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_localizations/flutter_localizations.dart';
import 'package:go_router/go_router.dart';
import 'app/router.dart';
import 'core/constants/design_tokens.dart';
import 'core/storage/storage_service.dart';
import 'presentation/providers/api_providers.dart';

void main() async {
  WidgetsFlutterBinding.ensureInitialized();

  final StorageService storage = await StorageService.init();

  runApp(ProviderScope(
    overrides: <Override>[
      storageServiceProvider.overrideWithValue(storage),
    ],
    child: const FitnessApp(),
  ));
}

/// Root app widget with Cupertino theme and GoRouter.
class FitnessApp extends ConsumerWidget {
  const FitnessApp({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final GoRouter router = ref.watch(routerProvider);

    return MaterialApp.router(
      title: 'Fitness Tracker',
      debugShowCheckedModeBanner: false,
      routerConfig: router,
      theme: AppThemeData.light(),
      darkTheme: AppThemeData.dark(),
      localizationsDelegates: const <LocalizationsDelegate<dynamic>>[
        GlobalMaterialLocalizations.delegate,
        GlobalWidgetsLocalizations.delegate,
        GlobalCupertinoLocalizations.delegate,
      ],
    );
  }
}
