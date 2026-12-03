/// Recipes screen - browse, create, save/unsave, and log recipes.
/// Matches the React Native Recipes tab (mobile/app/(tabs)/recipes.tsx).
library;

import 'package:flutter/material.dart';
import 'package:flutter/cupertino.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import '../../../core/constants/design_tokens.dart'
    show AppColors, AppSpacing, AppTypography, AppShape;
import '../../widgets/grid_substrate.dart';
import '../../../data/models/recipe.dart';
import '../../providers/recipe_providers.dart';
import '../../widgets/recipe_card.dart';

class RecipesScreen extends ConsumerStatefulWidget {
  const RecipesScreen({super.key});

  @override
  ConsumerState<RecipesScreen> createState() => _RecipesScreenState();
}

class _RecipesScreenState extends ConsumerState<RecipesScreen>
    with SingleTickerProviderStateMixin {
  late TabController _tabController;

  @override
  void initState() {
    super.initState();
    _tabController = TabController(length: 2, vsync: this);
  }

  @override
  void dispose() {
    _tabController.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final AsyncValue<List<Recipe>> savedRecipesAsync = ref.watch(savedRecipesProvider);
    final AsyncValue<List<Recipe>> premadeRecipesAsync = ref.watch(premadeRecipesProvider);
    final Set<int> recipeSelectionMode = ref.watch(recipeSelectionModeProvider);
    final bool isSelectionMode = recipeSelectionMode.isNotEmpty;

    return CupertinoPageScaffold(
      navigationBar: CupertinoNavigationBar(
        middle: const Text('Recipes'),
        backgroundColor: Theme.of(context).scaffoldBackgroundColor,
        border: null,
        trailing: isSelectionMode
            ? Row(
                mainAxisSize: MainAxisSize.min,
                children: <Widget>[
                  Text('${recipeSelectionMode.length} selected'),
                  const SizedBox(width: 16),
                  CupertinoButton(
                    padding: EdgeInsets.zero,
                    onPressed: () {
                      ref.read(recipeSelectionModeProvider.notifier).clear();
                    },
                    child: const Text('Cancel'),
                  ),
                ],
              )
            : CupertinoButton(
                padding: EdgeInsets.zero,
                onPressed: () => context.push('/recipes/create'),
                child: const Icon(
                  CupertinoIcons.plus,
                  color: CupertinoColors.activeBlue,
                ),
              ),
      ),
      child: GridSubstrate(
        child: Column(
          children: <Widget>[
            // Tab bar (matches RN style)
            Container(
              color: Theme.of(context).scaffoldBackgroundColor,
              child: TabBar(
                controller: _tabController,
                indicatorColor: AppColors.accent,
                indicatorWeight: 3,
                labelColor: AppColors.accent,
                unselectedLabelColor: AppColors.textMuted,
                labelStyle: AppTypography.labelLarge,
                unselectedLabelStyle: AppTypography.labelLarge,
                tabs: const <Widget>[
                  Tab(text: 'My Recipes'),
                  Tab(text: 'Discover'),
                ],
              ),
            ),

            // Tab content
            Expanded(
              child: TabBarView(
                controller: _tabController,
                children: <Widget>[
                  // My Recipes (Saved)
                  _RecipeList(
                    recipesAsync: savedRecipesAsync,
                    emptyMessage: 'No saved recipes yet',
                    emptyAction: () => context.push('/recipes/create'),
                    emptyActionLabel: 'Create Recipe',
                    showSaveButton: false,
                  ),

                  // Discover (Premade)
                  _RecipeList(
                    recipesAsync: premadeRecipesAsync,
                    emptyMessage: 'No premade recipes available',
                    showSaveButton: true,
                  ),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }
}

class _RecipeList extends ConsumerWidget {
  final AsyncValue<List<Recipe>> recipesAsync;
  final String emptyMessage;
  final VoidCallback? emptyAction;
  final String? emptyActionLabel;
  final bool showSaveButton;

  const _RecipeList({
    required this.recipesAsync,
    required this.emptyMessage,
    required this.showSaveButton,
    this.emptyAction,
    this.emptyActionLabel,
  });

  @override
  Widget build(BuildContext context, WidgetRef ref) => RefreshIndicator(
      onRefresh: () async {
        ref.invalidate(recipesListProvider);
      },
      child: recipesAsync.when(
        data: (List<Recipe> recipes) {
          if (recipes.isEmpty) {
            return _EmptyState(
              message: emptyMessage,
              action: emptyAction,
              actionLabel: emptyActionLabel ?? 'Create Recipe',
            );
          }

          return ListView.builder(
            padding: EdgeInsets.fromLTRB(
              AppSpacing.screenPadding,
              AppSpacing.space2,
              AppSpacing.screenPadding,
              100,
            ),
            itemCount: recipes.length,
            itemBuilder: (BuildContext context, int index) {
              final Recipe recipe = recipes[index];
              return RecipeCard(
                recipe: recipe,
                showSaveButton: showSaveButton,
                onTap: () => _showRecipeDetail(context, ref, recipe),
                onLog: () => _logRecipe(context, ref, recipe),
                onSaveToggle: () => _toggleSave(context, ref, recipe),
                onSelect: () => _toggleSelection(ref, recipe),
              );
            },
          );
        },
        loading: () => const Center(child: CupertinoActivityIndicator()),
        error: (Object err, StackTrace stack) => Center(
          child: Column(
            mainAxisSize: MainAxisSize.min,
            children: <Widget>[
              const Icon(
                CupertinoIcons.exclamationmark_triangle,
                size: 48,
                color: CupertinoColors.systemRed,
              ),
              const SizedBox(height: 16),
              const Text('Failed to load recipes',
                  style: TextStyle(color: CupertinoColors.systemRed)),
              const SizedBox(height: 16),
              CupertinoButton(
                onPressed: () => ref.invalidate(recipesListProvider),
                child: const Text('Retry'),
              ),
            ],
          ),
        ),
      ),
    );

  void _showRecipeDetail(BuildContext context, WidgetRef ref, Recipe recipe) {
    ref.read(premadeRecipeDetailProvider.notifier).select(recipe);
    ref.read(premadeLogServingsProvider.notifier).reset(recipe.servings.toDouble());
    context.push('/recipes/detail/${recipe.id}');
  }

  void _logRecipe(BuildContext context, WidgetRef ref, Recipe recipe) {
    ref.read(premadeRecipeDetailProvider.notifier).select(recipe);
    ref.read(premadeLogServingsProvider.notifier).reset(recipe.servings.toDouble());
    context.push('/recipes/detail/${recipe.id}');
  }

  void _toggleSave(BuildContext context, WidgetRef ref, Recipe recipe) {
    final bool isSaved = recipe.isSaved ?? false;
    ScaffoldMessenger.of(context).showSnackBar(
      SnackBar(
        content: Text(isSaved ? 'Removed from saved' : 'Saved to My Recipes'),
        behavior: SnackBarBehavior.floating,
      ),
    );
  }

  void _toggleSelection(WidgetRef ref, Recipe recipe) {
    ref.read(recipeSelectionModeProvider.notifier).toggle(recipe.id);
  }
}

class _EmptyState extends StatelessWidget {
  final String message;
  final VoidCallback? action;
  final String? actionLabel;

  const _EmptyState({
    required this.message,
    this.action,
    this.actionLabel,
  });

  @override
  Widget build(BuildContext context) {
    final bool isDark = Theme.of(context).brightness == Brightness.dark;

    return Center(
      child: Padding(
        padding: const EdgeInsets.all(32),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: <Widget>[
            Container(
              padding: const EdgeInsets.all(24),
              decoration: BoxDecoration(
                color: AppColors.primary.withValues(alpha: isDark ? 0.2 : 0.1),
                shape: BoxShape.circle,
              ),
              child: const Icon(
                CupertinoIcons.book,
                size: 48,
                color: AppColors.primary,
              ),
            ),
            const SizedBox(height: 24),
            Text(
              message,
              style: AppTypography.titleLarge.copyWith(
                fontWeight: FontWeight.bold,
                color: isDark
                    ? AppColors.textPrimaryDark
                    : AppColors.textPrimary,
              ),
              textAlign: TextAlign.center,
            ),
            if (action != null) ...<Widget>[
              const SizedBox(height: 24),
              CupertinoButton.filled(
                onPressed: action,
                borderRadius: BorderRadius.circular(AppShape.button),
                child: Text(actionLabel ?? 'Create Recipe'),
              ),
            ],
          ],
        ),
      ),
    );
  }
}