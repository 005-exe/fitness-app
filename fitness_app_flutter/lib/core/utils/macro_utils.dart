/// Macro calculation utilities matching the React Native app's macros.ts
/// All calculations based on per-100g values from food database.
library;

class Macros {
  final int calories;
  final double protein; // grams
  final double carbs;   // grams
  final double fat;     // grams

  const Macros({
    this.calories = 0,
    this.protein = 0,
    this.carbs = 0,
    this.fat = 0,
  });

  factory Macros.zero() => const Macros();

  Macros copyWith({
    int? calories,
    double? protein,
    double? carbs,
    double? fat,
  }) => Macros(
      calories: calories ?? this.calories,
      protein: protein ?? this.protein,
      carbs: carbs ?? this.carbs,
      fat: fat ?? this.fat,
    );

  @override
  String toString() => '$calories kcal | ${protein.toStringAsFixed(1)}g P / ${carbs.toStringAsFixed(1)}g C / ${fat.toStringAsFixed(1)}g F';
}

/// Safely coerce a value to a finite number, defaulting to 0
num _toNum(dynamic v) {
  if (v == null) return 0;
  if (v is num) return v;
  return num.tryParse(v.toString()) ?? 0;
}

/// Check if a Food object has valid macro fields
bool _hasValidMacros(Map<String, dynamic>? food) {
  if (food == null) return false;
  return _toNum(food['calories_per_100g']).isFinite &&
         _toNum(food['protein_per_100g']).isFinite &&
         _toNum(food['carbs_per_100g']).isFinite &&
         _toNum(food['fat_per_100g']).isFinite;
}

/// Calculate macros for a given food at a specific quantity (grams)
Macros calculateMacros(Map<String, dynamic> food, num quantityGrams) {
  if (!_hasValidMacros(food) || quantityGrams <= 0) {
    return Macros.zero();
  }
  final double factor = quantityGrams / 100;
  return Macros(
    calories: (_toNum(food['calories_per_100g']) * factor).round(),
    protein: (_toNum(food['protein_per_100g']) * factor * 10).round() / 10,
    carbs: (_toNum(food['carbs_per_100g']) * factor * 10).round() / 10,
    fat: (_toNum(food['fat_per_100g']) * factor * 10).round() / 10,
  );
}

/// Sum multiple macro objects
Macros sumMacros(List<Macros> macrosList) => macrosList.fold(
    Macros.zero(),
    (Macros acc, Macros m) => Macros(
      calories: acc.calories + m.calories,
      protein: acc.protein + m.protein,
      carbs: acc.carbs + m.carbs,
      fat: acc.fat + m.fat,
    ),
  );

/// Calculate macros for a recipe ingredient (with joined food data)
Macros calculateIngredientMacros(Map<String, dynamic> ingredient) {
  final Map<String, dynamic>? food = ingredient['food'] as Map<String, dynamic>?;
  if (!_hasValidMacros(food)) {
    return Macros.zero();
  }
  return calculateMacros(food!, _toNum(ingredient['quantity_grams']));
}

/// Calculate total macros for a recipe (all ingredients)
Macros calculateRecipeMacros(List<Map<String, dynamic>> ingredients) {
  final List<Map<String, dynamic>> validIngredients = ingredients.where(_hasValidFood).toList();
  return sumMacros(validIngredients.map(calculateIngredientMacros).toList());
}

bool _hasValidFood(Map<String, dynamic> ingredient) {
  final Map<String, dynamic>? food = ingredient['food'] as Map<String, dynamic>?;
  return _hasValidMacros(food);
}

/// Calculate per-serving macros from total recipe macros
Macros calculatePerServingMacros(Macros total, num servings) {
  if (servings <= 0) return Macros.zero();
  return Macros(
    calories: (total.calories / servings).round(),
    protein: (total.protein / servings * 10).round() / 10,
    carbs: (total.carbs / servings * 10).round() / 10,
    fat: (total.fat / servings * 10).round() / 10,
  );
}

/// Calculate percentage of daily goal achieved
int calculateGoalPercentage(num current, num goal) {
  if (goal <= 0) return 0;
  return ((current / goal) * 100).round().clamp(0, 100);
}

/// Format macros for display
String formatMacros(Macros m) => '${m.calories} kcal | ${m.protein.toStringAsFixed(1)}g P / ${m.carbs.toStringAsFixed(1)}g C / ${m.fat.toStringAsFixed(1)}g F';