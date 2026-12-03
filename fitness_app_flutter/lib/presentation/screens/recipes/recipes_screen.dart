/// Recipes tab — saved recipes, premade recipes, recipe detail with serving
/// logging and a custom recipe builder.
/// Mirrors `mobile/app/(tabs)/recipes.tsx`.
library;

import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../../core/constants/design_tokens.dart';
import '../../../core/utils/date_utils.dart';
import '../../../core/utils/format_utils.dart';
import '../../../data/models/food.dart';
import '../../../data/models/recipe.dart';
import '../../providers/api_providers.dart';
import '../../widgets/app_card.dart';
import '../../widgets/controls.dart';
import '../../widgets/page_scaffold.dart';
import '../../widgets/recipe_card.dart';
import '../../widgets/sheet.dart';

class RecipesScreen extends ConsumerStatefulWidget {
  const RecipesScreen({super.key});

  @override
  ConsumerState<RecipesScreen> createState() => _RecipesScreenState();
}

class _RecipesScreenState extends ConsumerState<RecipesScreen> {
  bool _loading = true;
  List<Recipe> _recipes = <Recipe>[];
  List<Food> _foods = <Food>[];
  bool _foodsLoaded = false;

  @override
  void initState() {
    super.initState();
    _load();
  }

  Future<void> _load() async {
    if (mounted) setState(() => _loading = true);
    List<Recipe> recipes = <Recipe>[];
    try {
      recipes = await ref.read(recipeRepositoryProvider).getRecipes();
    } on Object catch (_) {}
    if (!mounted) return;
    setState(() {
      _recipes = recipes;
      _loading = false;
    });
  }

  Future<void> _ensureFoods() async {
    if (_foodsLoaded) return;
    try {
      _foods = await ref.read(foodRepositoryProvider).getFoods();
      _foodsLoaded = true;
    } on Object catch (_) {}
  }

  List<Recipe> get _savedRecipes =>
      _recipes.where((Recipe recipe) => recipe.isSaved).toList();

  List<Recipe> get _premadeRecipes =>
      _recipes.where((Recipe recipe) => !recipe.isSaved).toList();

  void _setSaved(int recipeId, bool saved) {
    setState(() {
      _recipes = _recipes
          .map((Recipe recipe) =>
              recipe.id == recipeId ? recipe.copyWith(isSaved: saved) : recipe)
          .toList();
    });
  }

  Future<void> _saveRecipe(Recipe recipe) async {
    try {
      await ref.read(recipeRepositoryProvider).saveRecipe(recipe.id);
      _setSaved(recipe.id, true);
    } on Object catch (_) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(content: Text('Failed to save recipe.')),
        );
      }
    }
  }

  Future<void> _unsaveRecipe(Recipe recipe) async {
    try {
      await ref.read(recipeRepositoryProvider).unsaveRecipe(recipe.id);
      _setSaved(recipe.id, false);
    } on Object catch (_) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(content: Text('Failed to unsave recipe.')),
        );
      }
    }
  }

  Future<void> _logRecipe(Recipe recipe, double servings) async {
    try {
      await ref.read(recipeRepositoryProvider).logRecipe(
            recipeId: recipe.id,
            servings: servings,
            date: today(),
            mealType: 'breakfast',
          );
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(
            content: Text(
              'Meal logged: ${recipe.name} ($servings serving${servings > 1 ? 's' : ''})',
            ),
          ),
        );
      }
    } on Object catch (_) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(content: Text('Failed to log recipe.')),
        );
      }
    }
  }

  Future<void> _openDetail(Recipe recipe) async {
    await _ensureFoods();
    if (!mounted) return;
    final Map<int, Food> foodLookup = <int, Food>{for (final Food f in _foods) f.id: f};
    await showModalBottomSheet<void>(
      context: context,
      isScrollControlled: true,
      backgroundColor: Colors.transparent,
      barrierColor: AppColors.scrim,
      builder: (BuildContext sheetContext) => _RecipeDetailSheet(
        recipe: recipe,
        foodLookup: foodLookup,
        onSave: () => _saveRecipe(recipe),
        onUnsave: () => _unsaveRecipe(recipe),
        onLog: (double servings) => _logRecipe(recipe, servings),
      ),
    );
  }

  Future<void> _openCreate() async {
    await _ensureFoods();
    if (!mounted) return;
    await showModalBottomSheet<void>(
      context: context,
      isScrollControlled: true,
      backgroundColor: Colors.transparent,
      barrierColor: AppColors.scrim,
      builder: (BuildContext sheetContext) => _CreateRecipeSheet(
        foods: _foods,
        onCreate: ({
          required String name,
          required String description,
          required String instructions,
          required int servings,
          required List<RecipeDraftIngredient> ingredients,
        }) async {
          await ref.read(recipeRepositoryProvider).createRecipe(
                name: name,
                description: description.isEmpty ? null : description,
                instructions: instructions,
                servings: servings,
                ingredients: ingredients,
              );
          await _load();
        },
      ),
    );
  }

  Future<void> _openPremade() async {
    await showModalBottomSheet<void>(
      context: context,
      isScrollControlled: true,
      backgroundColor: Colors.transparent,
      barrierColor: AppColors.scrim,
      builder: (BuildContext sheetContext) => _PremadeRecipesSheet(
        recipes: _premadeRecipes,
        onOpen: (Recipe recipe) async {
          Navigator.of(sheetContext).pop();
          await _openDetail(recipe);
        },
        onSave: _saveRecipe,
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    if (_loading) {
      return const PageScaffold(
          scrollable: false, child: SkeletonList(height: 150));
    }

    final List<Recipe> saved = _savedRecipes;

    return PageScaffold(
      scrollable: false,
      title: 'Recipes',
      actions: <Widget>[
        FilledButton.icon(
          onPressed: _openCreate,
          icon: const Icon(Icons.add, size: 20),
          label: const Text('Custom'),
        ),
      ],
      child: ListView(
        padding: const EdgeInsets.only(bottom: 100),
        children: <Widget>[
          Row(
            children: <Widget>[
              const Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: <Widget>[
                    Text('Saved recipes', style: AppText.sectionTitle),
                    SizedBox(height: 4),
                    Text(
                      'Nutrition per serving · tap to log',
                      style: AppText.caption,
                    ),
                  ],
                ),
              ),
              TextButton(
                onPressed: _openPremade,
                child: const Text(
                  'Premade recipes',
                  style: TextStyle(
                    fontSize: 13,
                    fontWeight: FontWeight.w600,
                    color: AppColors.primary,
                  ),
                ),
              ),
            ],
          ),
          const SizedBox(height: 6),
          if (saved.isEmpty)
            const Padding(
              padding: EdgeInsets.symmetric(vertical: 40),
              child: Column(
                children: <Widget>[
                  Icon(
                    Icons.bookmark_border,
                    size: 48,
                    color: AppColors.textMuted,
                  ),
                  SizedBox(height: 12),
                  Text(
                    'No saved recipes',
                    style: TextStyle(
                      fontSize: 18,
                      fontWeight: FontWeight.w600,
                      color: AppColors.textPrimary,
                    ),
                  ),
                  SizedBox(height: 4),
                  Text(
                    'Tap "+ Custom" or browse premade recipes',
                    textAlign: TextAlign.center,
                    style: TextStyle(fontSize: 14, color: AppColors.textMuted),
                  ),
                ],
              ),
            )
          else
            LayoutBuilder(
              builder: (BuildContext context, BoxConstraints constraints) {
                final bool twoColumns = MediaQuery.sizeOf(context).width >=
                    AppLayout.desktopBreakpoint;
                return Wrap(
                  spacing: 16,
                  runSpacing: 12,
                  alignment: WrapAlignment.spaceBetween,
                  children: <Widget>[
                    for (final Recipe recipe in saved)
                      ConstrainedBox(
                        constraints: BoxConstraints(
                          minWidth: twoColumns ? 280 : constraints.maxWidth,
                          maxWidth: twoColumns
                              ? (constraints.maxWidth - 16) / 2
                              : constraints.maxWidth,
                        ),
                        child: RecipeCard(
                          recipe: recipe,
                          onTap: () => _openDetail(recipe),
                        ),
                      ),
                  ],
                );
              },
            ),
        ],
      ),
    );
  }
}

// ---------------------------------------------------------------------------
// RECIPE DETAIL
// ---------------------------------------------------------------------------
class _RecipeDetailSheet extends StatefulWidget {
  const _RecipeDetailSheet({
    required this.recipe,
    required this.foodLookup,
    required this.onSave,
    required this.onUnsave,
    required this.onLog,
  });

  final Recipe recipe;
  final Map<int, Food> foodLookup;
  final Future<void> Function() onSave;
  final Future<void> Function() onUnsave;
  final Future<void> Function(double servings) onLog;

  @override
  State<_RecipeDetailSheet> createState() => _RecipeDetailSheetState();
}

class _RecipeDetailSheetState extends State<_RecipeDetailSheet> {
  static const List<double> _servingOptions = <double>[0.5, 1, 1.5, 2, 3];
  late bool _saved = widget.recipe.isSaved;
  double _servings = 1;
  bool _busy = false;

  @override
  void initState() {
    super.initState();
    _servings = widget.recipe.servings < 1 ? 0.5 : 1;
  }

  String _ingredientName(RecipeIngredient ingredient) {
    // Use foodLookup as primary, fallback to ingredient.food?.name, then 'Ingredient'
    if (widget.foodLookup.containsKey(ingredient.foodId)) {
      return widget.foodLookup[ingredient.foodId]!.name;
    }
    return ingredient.food?.name ?? 'Ingredient';
  }

  @override
  Widget build(BuildContext context) {
    final Recipe recipe = widget.recipe;

    return DraggableScrollableSheet(
      expand: false,
      initialChildSize: 0.85,
      minChildSize: 0.5,
      maxChildSize: 0.95,
      builder: (BuildContext context, ScrollController controller) => Container(
        decoration: const BoxDecoration(
          color: AppColors.surface,
          borderRadius: BorderRadius.vertical(
            top: Radius.circular(AppRadius.xl),
          ),
        ),
        child: Column(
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
                      recipe.name,
                      style: const TextStyle(
                        fontSize: 19,
                        fontWeight: FontWeight.w700,
                        color: AppColors.textPrimary,
                      ),
                    ),
                  ),
                  IconButton(
                    onPressed: _busy
                        ? null
                        : () async {
                            setState(() => _busy = true);
                            if (_saved) {
                              await widget.onUnsave();
                            } else {
                              await widget.onSave();
                            }
                            if (mounted) {
                              setState(() {
                                _saved = !_saved;
                                _busy = false;
                              });
                            }
                          },
                    splashRadius: 22,
                    icon: Icon(
                      _saved ? Icons.bookmark : Icons.bookmark_border,
                      size: 22,
                      color: AppColors.textPrimary,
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
              child: ListView(
                controller: controller,
                padding: const EdgeInsets.fromLTRB(18, 16, 18, 24),
                children: <Widget>[
                  if (recipe.description != null) ...<Widget>[
                    const SheetLabel('Description'),
                    Text(
                      recipe.description!,
                      style: const TextStyle(
                        fontSize: 14,
                        height: 1.45,
                        color: AppColors.textSecondary,
                      ),
                    ),
                    const SizedBox(height: 20),
                  ],
                  SheetLabel('Ingredients (${recipe.ingredients.length})'),
                  for (final RecipeIngredient ingredient in recipe.ingredients)
                    Padding(
                      padding: const EdgeInsets.only(bottom: 10),
                      child: Row(
                        children: <Widget>[
                          Expanded(
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: <Widget>[
                                Text(
                                  _ingredientName(ingredient),
                                  style: const TextStyle(
                                    fontSize: 15,
                                    fontWeight: FontWeight.w600,
                                    color: AppColors.textPrimary,
                                  ),
                                ),
                                Text(
                                  '${fmtNum(ingredient.quantityGrams)}g',
                                  style: const TextStyle(
                                    fontSize: 12,
                                    color: AppColors.textMuted,
                                  ),
                                ),
                              ],
                            ),
                          ),
                          Text(
                            '${fmtNum(ingredient.calories)} kcal',
                            style: const TextStyle(
                              fontSize: 12,
                              fontWeight: FontWeight.w600,
                              color: AppColors.calories,
                            ),
                          ),
                        ],
                      ),
                    ),
                  const SizedBox(height: 14),
                  const SheetLabel('Instructions'),
                  Text(
                    recipe.instructions,
                    style: const TextStyle(
                      fontSize: 14,
                      height: 1.45,
                      color: AppColors.textSecondary,
                    ),
                  ),
                  const SizedBox(height: 22),
                  const SheetLabel('Per Serving'),
                  _MacroGrid(
                    calories: recipe.caloriesPerServing,
                    protein: recipe.proteinPerServing,
                    carbs: recipe.carbsPerServing,
                    fat: recipe.fatPerServing,
                  ),
                  const SizedBox(height: 22),
                  const SheetLabel('Servings Eaten'),
                  Wrap(
                    spacing: 8,
                    children: <Widget>[
                      for (final double option in _servingOptions)
                        GestureDetector(
                          onTap: () => setState(() => _servings = option),
                          child: Container(
                            padding: const EdgeInsets.symmetric(
                              horizontal: 14,
                              vertical: 8,
                            ),
                            decoration: BoxDecoration(
                              color: _servings == option
                                  ? AppColors.textPrimary
                                  : AppColors.surfaceMuted,
                              borderRadius:
                                  BorderRadius.circular(AppRadius.pill),
                              border: Border.all(color: AppColors.border),
                            ),
                            child: Text(
                              fmtNum(option),
                              style: TextStyle(
                                fontSize: 14,
                                fontWeight: FontWeight.w700,
                                color: _servings == option
                                    ? AppColors.textOnDark
                                    : AppColors.textPrimary,
                              ),
                            ),
                          ),
                        ),
                    ],
                  ),
                  const SizedBox(height: 18),
                  Container(
                    padding: const EdgeInsets.all(14),
                    decoration: BoxDecoration(
                      color: AppColors.surfaceSubtle,
                      borderRadius: BorderRadius.circular(AppRadius.lg),
                      border: Border.all(color: AppColors.border),
                    ),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: <Widget>[
                        Text(
                          'You will log ${fmtNum(_servings)} serving${_servings > 1 ? 's' : ''}',
                          style: const TextStyle(
                            fontSize: 12,
                            fontWeight: FontWeight.w600,
                            color: AppColors.textMuted,
                          ),
                        ),
                        const SizedBox(height: 8),
                        _MacroGrid(
                          calories: recipe.caloriesPerServing * _servings,
                          protein: recipe.proteinPerServing * _servings,
                          carbs: recipe.carbsPerServing * _servings,
                          fat: recipe.fatPerServing * _servings,
                        ),
                      ],
                    ),
                  ),
                ],
              ),
            ),
            Container(
              decoration: const BoxDecoration(
                border: Border(top: BorderSide(color: AppColors.border)),
              ),
              padding: const EdgeInsets.fromLTRB(18, 16, 18, 24),
              child: PrimaryButton(
                label: 'Log Recipe',
                onPressed: () async {
                  final NavigatorState navigator = Navigator.of(context);
                  await widget.onLog(_servings);
                  navigator.pop();
                },
              ),
            ),
          ],
        ),
      ),
    );
  }
}

class _MacroGrid extends StatelessWidget {
  const _MacroGrid({
    required this.calories,
    required this.protein,
    required this.carbs,
    required this.fat,
  });

  final double calories;
  final double protein;
  final double carbs;
  final double fat;

  @override
  Widget build(BuildContext context) => Wrap(
        spacing: 18,
        runSpacing: 8,
        children: <Widget>[
          _item(calories, 'kcal', AppColors.calories),
          _item(protein, 'P', AppColors.protein),
          _item(carbs, 'C', AppColors.carbs),
          _item(fat, 'F', AppColors.fat),
        ],
      );

  Widget _item(double value, String unit, Color color) => Text.rich(
        TextSpan(
          children: <InlineSpan>[
            TextSpan(
              text: fmtNum(value),
              style: TextStyle(
                fontSize: 17,
                fontWeight: FontWeight.w700,
                color: color,
              ),
            ),
            TextSpan(
              text: ' $unit',
              style: const TextStyle(
                fontSize: 12,
                color: AppColors.textSecondary,
              ),
            ),
          ],
        ),
      );
}

// ---------------------------------------------------------------------------
// CREATE RECIPE
// ---------------------------------------------------------------------------
class _CreateRecipeSheet extends StatefulWidget {
  const _CreateRecipeSheet({required this.foods, required this.onCreate});

  final List<Food> foods;
  final Future<void> Function({
    required String name,
    required String description,
    required String instructions,
    required int servings,
    required List<RecipeDraftIngredient> ingredients,
  }) onCreate;

  @override
  State<_CreateRecipeSheet> createState() => _CreateRecipeSheetState();
}

class _CreateRecipeSheetState extends State<_CreateRecipeSheet> {
  final TextEditingController _name = TextEditingController();
  final TextEditingController _description = TextEditingController();
  final TextEditingController _instructions = TextEditingController();
  final TextEditingController _search = TextEditingController();
  final List<RecipeDraftIngredient> _ingredients = <RecipeDraftIngredient>[];
  int _servings = 1;
  bool _saving = false;

  @override
  void dispose() {
    _name.dispose();
    _description.dispose();
    _instructions.dispose();
    _search.dispose();
    super.dispose();
  }

  Future<void> _submit() async {
    if (_name.text.trim().isEmpty) {
      await infoDialog(context, title: 'Recipe name is required');
      return;
    }
    if (_ingredients.isEmpty) {
      await infoDialog(context, title: 'Add at least one ingredient');
      return;
    }
    setState(() => _saving = true);
    try {
      await widget.onCreate(
        name: _name.text.trim(),
        description: _description.text.trim(),
        instructions: _instructions.text.trim().isEmpty
            ? 'No instructions provided.'
            : _instructions.text.trim(),
        servings: _servings,
        ingredients: _ingredients,
      );
      if (mounted) Navigator.of(context).pop();
    } on Object catch (_) {
      if (!mounted) return;
      setState(() => _saving = false);
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('Failed to create recipe.')),
      );
    }
  }

  List<Food> get _filteredFoods {
    final String query = _search.text.trim().toLowerCase();
    if (query.isEmpty) return <Food>[];
    return widget.foods
        .where((Food food) => food.name.toLowerCase().contains(query))
        .take(8)
        .toList();
  }

  @override
  Widget build(BuildContext context) => DraggableScrollableSheet(
        expand: false,
        initialChildSize: 0.9,
        minChildSize: 0.5,
        maxChildSize: 0.95,
        builder: (BuildContext context, ScrollController controller) =>
            Container(
          decoration: const BoxDecoration(
            color: AppColors.surface,
            borderRadius: BorderRadius.vertical(
              top: Radius.circular(AppRadius.xl),
            ),
          ),
          child: Column(
            children: <Widget>[
              Container(
                padding: const EdgeInsets.fromLTRB(18, 16, 12, 16),
                decoration: const BoxDecoration(
                  border: Border(bottom: BorderSide(color: AppColors.border)),
                ),
                child: Row(
                  children: <Widget>[
                    const Expanded(
                      child: Text(
                        'Create Recipe',
                        style: TextStyle(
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
                child: ListView(
                  controller: controller,
                  padding: const EdgeInsets.fromLTRB(18, 16, 18, 24),
                  children: <Widget>[
                    const SheetLabel('Name'),
                    TextField(
                      controller: _name,
                      style: const TextStyle(
                        fontSize: 16,
                        color: AppColors.textPrimary,
                      ),
                    ),
                    const SizedBox(height: 18),
                    const SheetLabel('Description'),
                    TextField(
                      controller: _description,
                      style: const TextStyle(
                        fontSize: 16,
                        color: AppColors.textPrimary,
                      ),
                    ),
                    const SizedBox(height: 18),
                    const SheetLabel('Instructions'),
                    TextField(
                      controller: _instructions,
                      maxLines: 3,
                      style: const TextStyle(
                        fontSize: 16,
                        color: AppColors.textPrimary,
                      ),
                    ),
                    const SizedBox(height: 18),
                    const SheetLabel('Servings'),
                    NumberStepper(
                      value: _servings,
                      max: 20,
                      onDecrement: (int value) =>
                          setState(() => _servings = value),
                      onIncrement: (int value) =>
                          setState(() => _servings = value),
                    ),
                    const SizedBox(height: 22),
                    const SheetLabel('Add Ingredient'),
                    TextField(
                      controller: _search,
                      onChanged: (_) => setState(() {}),
                      decoration: const InputDecoration(
                        hintText: 'Search foods...',
                        prefixIcon: Icon(
                          Icons.search,
                          size: 20,
                          color: AppColors.textMuted,
                        ),
                      ),
                    ),
                    const SizedBox(height: 8),
                    for (final Food food in _filteredFoods)
                      ListTile(
                        dense: true,
                        contentPadding: EdgeInsets.zero,
                        title: Text(
                          food.name,
                          style: const TextStyle(
                            fontSize: 15,
                            fontWeight: FontWeight.w600,
                            color: AppColors.textPrimary,
                          ),
                        ),
                        subtitle: Text(
                          '${fmtNum(food.caloriesPer100g)} kcal / 100g',
                          style: const TextStyle(
                            fontSize: 12,
                            color: AppColors.textMuted,
                          ),
                        ),
                        trailing: const Icon(
                          Icons.add_circle_outline,
                          size: 22,
                          color: AppColors.textPrimary,
                        ),
                        onTap: () {
                          setState(() {
                            _ingredients
                              ..add(RecipeDraftIngredient(
                                foodId: food.id,
                                quantityGrams: 100,
                                food: food,
                              ))
                              ..sort((RecipeDraftIngredient a,
                                      RecipeDraftIngredient b) =>
                                  a.foodId.compareTo(b.foodId));
                            _search.clear();
                          });
                        },
                      ),
                    if (_ingredients.isNotEmpty) ...<Widget>[
                      const SizedBox(height: 16),
                      const SheetLabel('Ingredients'),
                      for (int index = 0; index < _ingredients.length; index++)
                        Padding(
                          padding: const EdgeInsets.only(bottom: 10),
                          child: Row(
                            children: <Widget>[
                              Expanded(
                                child: Text(
                                  _ingredients[index].food?.name ??
                                      'Ingredient ${_ingredients[index].foodId}',
                                  style: const TextStyle(
                                    fontSize: 15,
                                    fontWeight: FontWeight.w600,
                                    color: AppColors.textPrimary,
                                  ),
                                ),
                              ),
                              SizedBox(
                                width: 84,
                                child: TextField(
                                  controller: TextEditingController(
                                    text: fmtNum(
                                      _ingredients[index].quantityGrams,
                                    ),
                                  ),
                                  keyboardType: TextInputType.number,
                                  textAlign: TextAlign.right,
                                  style: const TextStyle(
                                    fontSize: 15,
                                    color: AppColors.textPrimary,
                                  ),
                                  onChanged: (String value) {
                                    final double? grams =
                                        double.tryParse(value.trim());
                                    if (grams != null && grams > 0) {
                                      _ingredients[index].quantityGrams = grams;
                                    }
                                  },
                                ),
                              ),
                              const Padding(
                                padding: EdgeInsets.only(left: 4),
                                child: Text(
                                  'g',
                                  style: TextStyle(
                                    fontSize: 13,
                                    color: AppColors.textMuted,
                                  ),
                                ),
                              ),
                              IconButton(
                                onPressed: () => setState(
                                  () => _ingredients.removeAt(index),
                                ),
                                splashRadius: 18,
                                icon: const Icon(
                                  Icons.delete_outline,
                                  size: 20,
                                  color: AppColors.destructive,
                                ),
                              ),
                            ],
                          ),
                        ),
                    ],
                  ],
                ),
              ),
              Container(
                decoration: const BoxDecoration(
                  border: Border(top: BorderSide(color: AppColors.border)),
                ),
                padding: const EdgeInsets.fromLTRB(18, 16, 18, 24),
                child: PrimaryButton(
                  label: _saving ? 'Creating...' : 'Create Recipe',
                  onPressed: _saving ? null : _submit,
                ),
              ),
            ],
          ),
        ),
      );
}

// ---------------------------------------------------------------------------
// PREMADE RECIPES
// ---------------------------------------------------------------------------
class _PremadeRecipesSheet extends StatelessWidget {
  const _PremadeRecipesSheet({
    required this.recipes,
    required this.onOpen,
    required this.onSave,
  });

  final List<Recipe> recipes;
  final Future<void> Function(Recipe recipe) onOpen;
  final Future<void> Function(Recipe recipe) onSave;

  @override
  Widget build(BuildContext context) => DraggableScrollableSheet(
        expand: false,
        initialChildSize: 0.8,
        minChildSize: 0.5,
        maxChildSize: 0.95,
        builder: (BuildContext context, ScrollController controller) =>
            Container(
          decoration: const BoxDecoration(
            color: AppColors.surface,
            borderRadius: BorderRadius.vertical(
              top: Radius.circular(AppRadius.xl),
            ),
          ),
          child: Column(
            children: <Widget>[
              Container(
                padding: const EdgeInsets.fromLTRB(18, 16, 12, 16),
                decoration: const BoxDecoration(
                  border: Border(bottom: BorderSide(color: AppColors.border)),
                ),
                child: Row(
                  children: <Widget>[
                    const Expanded(
                      child: Text(
                        'Premade Recipes',
                        style: TextStyle(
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
                child: recipes.isEmpty
                    ? const Padding(
                        padding: EdgeInsets.all(32),
                        child: Column(
                          mainAxisAlignment: MainAxisAlignment.center,
                          children: <Widget>[
                            Icon(
                              Icons.restaurant_outlined,
                              size: 48,
                              color: AppColors.textMuted,
                            ),
                            SizedBox(height: 12),
                            Text(
                              'No premade recipes',
                              style: TextStyle(
                                fontSize: 18,
                                fontWeight: FontWeight.w600,
                                color: AppColors.textPrimary,
                              ),
                            ),
                            SizedBox(height: 4),
                            Text(
                              'All recipes are saved',
                              style: TextStyle(
                                fontSize: 14,
                                color: AppColors.textMuted,
                              ),
                            ),
                          ],
                        ),
                      )
                    : ListView.separated(
                        controller: controller,
                        padding: const EdgeInsets.fromLTRB(18, 16, 18, 24),
                        itemCount: recipes.length,
                        separatorBuilder: (BuildContext context, int index) =>
                            const SizedBox(height: 10),
                        itemBuilder: (BuildContext context, int index) {
                          final Recipe recipe = recipes[index];
                          return AppCard(
                            onTap: () => onOpen(recipe),
                            child: Row(
                              children: <Widget>[
                                Expanded(
                                  child: Column(
                                    crossAxisAlignment:
                                        CrossAxisAlignment.start,
                                    children: <Widget>[
                                      Row(
                                        children: <Widget>[
                                          Expanded(
                                            child: Text(
                                              recipe.name,
                                              style: const TextStyle(
                                                fontSize: 16,
                                                fontWeight: FontWeight.w700,
                                                color: AppColors.textPrimary,
                                              ),
                                            ),
                                          ),
                                          Text(
                                            plural(recipe.servings, 'serving'),
                                            style: const TextStyle(
                                              fontSize: 12,
                                              color: AppColors.textMuted,
                                            ),
                                          ),
                                        ],
                                      ),
                                      const SizedBox(height: 2),
                                      Text(
                                        recipe.description ?? 'No description',
                                        maxLines: 2,
                                        overflow: TextOverflow.ellipsis,
                                        style: const TextStyle(
                                          fontSize: 13,
                                          color: AppColors.textSecondary,
                                        ),
                                      ),
                                      const SizedBox(height: 8),
                                      Text(
                                        '${fmtNum(recipe.caloriesPerServing)} kcal · ${fmtNum(recipe.proteinPerServing)} P · ${fmtNum(recipe.carbsPerServing)} C · ${fmtNum(recipe.fatPerServing)} F',
                                        style: const TextStyle(
                                          fontSize: 11,
                                          fontWeight: FontWeight.w600,
                                          color: AppColors.textMuted,
                                        ),
                                      ),
                                    ],
                                  ),
                                ),
                                IconButton(
                                  onPressed: () => onSave(recipe),
                                  splashRadius: 20,
                                  icon: const Icon(
                                    Icons.bookmark_border,
                                    size: 22,
                                    color: AppColors.textPrimary,
                                  ),
                                ),
                              ],
                            ),
                          );
                        },
                      ),
              ),
            ],
          ),
        ),
      );
}
