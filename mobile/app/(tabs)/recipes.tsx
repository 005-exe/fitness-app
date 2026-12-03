import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useFocusEffect } from 'expo-router';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Modal,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  Keyboard,
  Alert,
  RefreshControl,
  Pressable,
  TextInput,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { recipeApi, foodApi } from '../../src/services/api';
import type { Recipe, RecipeIngredient, Food } from '../../src/types';
import { today } from '../../src/utils/date';
import { calculateRecipeMacros, calculatePerServingMacros, calculateMacros } from '../../src/utils/macros';
import { useBreakpoint } from '../../src/design/useBreakpoint';
import { colors } from '../../src/design/tokens';
import { Interactive } from '../../src/design/Primitives';

export default function RecipesScreen() {
  // --- Data state ---
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [foodLookup, setFoodLookup] = useState<Map<number, Food>>(new Map());

  // --- UI state ---
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedRecipe, setSelectedRecipe] = useState<Recipe | null>(null);
  const [logServings, setLogServings] = useState(0.5);

  // --- Multi-select state ---
  const [selectingRecipes, setSelectingRecipes] = useState(false);
  const [selectedRecipeIds, setSelectedRecipeIds] = useState<Set<number>>(new Set());

  // --- Create Recipe modal state ---
  const [createModalVisible, setCreateModalVisible] = useState(false);
  const [createName, setCreateName] = useState('');
  const [createDescription, setCreateDescription] = useState('');
  const [createInstructions, setCreateInstructions] = useState('');
  const [createServings, setCreateServings] = useState(1);
  const [createIngredients, setCreateIngredients] = useState<{ food_id: number; quantity_grams: number; food?: Food }[]>([]);
  const [createFoodSearch, setCreateFoodSearch] = useState('');
  const [createFoods, setCreateFoods] = useState<Food[]>([]);
  const [createLoadingFoods, setCreateLoadingFoods] = useState(false);
  // Create Recipe multi-select for food picker
  const [createSelectingFoods, setCreateSelectingFoods] = useState(false);
  const [createSelectedFoodIds, setCreateSelectedFoodIds] = useState<Set<number>>(new Set());

  // --- Premade Recipes modal state ---
  const [premadeModalVisible, setPremadeModalVisible] = useState(false);
  const [premadeSelectedRecipe, setPremadeSelectedRecipe] = useState<Recipe | null>(null);
  const [premadeLogServings, setPremadeLogServings] = useState(0.5);

  const todayStr = today();
  const { isDesktop, contentWidth, pageGutter } = useBreakpoint();

  // Derived: saved vs premade recipes
  const savedRecipes = useMemo(() => recipes.filter((r) => r.is_saved), [recipes]);
  const premadeRecipes = useMemo(() => recipes.filter((r) => !r.is_saved), [recipes]);

  // --- Data fetching ---
  const fetchRecipes = useCallback(async () => {
    try {
      const data = await recipeApi.list();
      setRecipes(data);
    } catch (e) {
      console.error('Failed to load recipes:', e);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  // Fetch all foods for ingredient name lookup
  useEffect(() => {
    let cancelled = false;
    foodApi.list({ limit: 500 }).then((foods) => {
      if (!cancelled) {
        const map = new Map<number, Food>();
        foods.forEach((f) => map.set(f.id, f));
        setFoodLookup(map);
      }
    }).catch((e) => console.error('Failed to load foods for lookup:', e));
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    fetchRecipes();
  }, [fetchRecipes]);

  // Clear multi-select when leaving the screen (switching tabs)
  useFocusEffect(
    useCallback(() => {
      return () => {
        setSelectingRecipes(false);
        setSelectedRecipeIds(new Set());
      };
    }, [])
  );

  const handleRefresh = () => {
    setRefreshing(true);
    fetchRecipes();
  };

  const handleSaveRecipe = async (recipeId: number) => {
    try {
      await recipeApi.save(recipeId);
      setRecipes((prev) =>
        prev.map((r) => (r.id === recipeId ? { ...r, is_saved: true } : r))
      );
      if (selectedRecipe?.id === recipeId) {
        setSelectedRecipe((prev) => (prev ? { ...prev, is_saved: true } : null));
      }
    } catch (e) {
      console.error('Failed to save recipe:', e);
      alert('Failed to save recipe. Please try again.');
    }
  };

  const handleUnsaveRecipe = async (recipeId: number) => {
    try {
      await recipeApi.unsave(recipeId);
      setRecipes((prev) =>
        prev.map((r) => (r.id === recipeId ? { ...r, is_saved: false } : r))
      );
      if (selectedRecipe?.id === recipeId) {
        setSelectedRecipe((prev) => (prev ? { ...prev, is_saved: false } : null));
      }
    } catch (e) {
      console.error('Failed to unsave recipe:', e);
      alert('Failed to unsave recipe. Please try again.');
    }
  };

  const handleLogRecipe = async () => {
    if (!selectedRecipe) return;
    Keyboard.dismiss();
    try {
      await recipeApi.log(selectedRecipe.id, {
        servings: logServings,
        date: todayStr,
        meal_type: 'breakfast',
      });
      setModalVisible(false);
      setLogServings(0.5);
      alert(
        `Meal logged: ${selectedRecipe.name} (${logServings} serving${
          logServings > 1 ? 's' : ''
        })`
      );
    } catch (e) {
      console.error('Failed to log recipe:', e);
      const msg = e instanceof Error ? e.message : 'Failed to log recipe. Please try again.';
      alert(msg);
    }
  };

  const openModal = (recipe: Recipe) => {
    setSelectedRecipe(recipe);
    setLogServings(recipe.servings < 1 ? 0.5 : 1);
    setModalVisible(true);
  };

  // --- Multi-select handlers for recipe list ---
  const handleRecipeLongPress = (recipe: Recipe) => {
    if (selectingRecipes) return; // Already in selection mode
    // Ensure mutual exclusivity: exit create recipe food selection mode
    if (createSelectingFoods) {
      setCreateSelectingFoods(false);
      setCreateSelectedFoodIds(new Set());
    }
    setSelectingRecipes(true);
    setSelectedRecipeIds(new Set([recipe.id]));
  };

  const toggleRecipeSelection = (recipeId: number) => {
    setSelectedRecipeIds((prev) => {
      const next = new Set(prev);
      if (next.has(recipeId)) {
        next.delete(recipeId);
      } else {
        next.add(recipeId);
      }
      return next;
    });
  };

  const handleSaveSelected = async () => {
    if (selectedRecipeIds.size === 0) return;
    try {
      for (const id of selectedRecipeIds) {
        await recipeApi.save(id);
      }
      setRecipes((prev) =>
        prev.map((r) => (selectedRecipeIds.has(r.id) ? { ...r, is_saved: true } : r))
      );
      setSelectingRecipes(false);
      setSelectedRecipeIds(new Set());
    } catch (e) {
      console.error('Failed to save recipes:', e);
      alert('Failed to save some recipes. Please try again.');
    }
  };

  const handleLogSelected = async () => {
    if (selectedRecipeIds.size === 0) return;
    try {
      for (const id of selectedRecipeIds) {
        await recipeApi.log(id, {
          servings: 1,
          date: todayStr,
          meal_type: 'breakfast',
        });
      }
      setSelectingRecipes(false);
      setSelectedRecipeIds(new Set());
      alert(`Meal logged: ${selectedRecipeIds.size} recipe${selectedRecipeIds.size > 1 ? 's' : ''}`);
    } catch (e) {
      console.error('Failed to log recipes:', e);
      alert('Failed to log some recipes. Please try again.');
    }
  };

  const handleCancelSelection = () => {
    setSelectingRecipes(false);
    setSelectedRecipeIds(new Set());
  };

  // --- Create Recipe modal handlers ---
  const searchFoods = useCallback(async (query: string) => {
    if (!query.trim()) {
      setCreateFoods([]);
      return;
    }
    setCreateLoadingFoods(true);
    try {
      const data = await foodApi.list({ search: query });
      setCreateFoods(data);
    } catch (e) {
      console.error('Failed to search foods:', e);
    } finally {
      setCreateLoadingFoods(false);
    }
  }, []);

  useEffect(() => {
    const timeout = setTimeout(() => {
      searchFoods(createFoodSearch);
    }, 300);
    return () => clearTimeout(timeout);
  }, [createFoodSearch, searchFoods]);

  const handleCreateFoodSelect = (foodId: number) => {
    setCreateSelectedFoodIds((prev) => {
      const next = new Set(prev);
      if (next.has(foodId)) {
        next.delete(foodId);
      } else {
        next.add(foodId);
      }
      return next;
    });
  };

  const handleAddSelectedFoods = () => {
    if (createSelectedFoodIds.size === 0) return;
    const newIngredients = Array.from(createSelectedFoodIds).map((foodId) => {
      const food = createFoods.find((f) => f.id === foodId);
      return { food_id: foodId, quantity_grams: 100, food };
    });
    setCreateIngredients((prev) => [...prev, ...newIngredients]);
    setCreateSelectedFoodIds(new Set());
    setCreateFoodSearch('');
    setCreateFoods([]);
    setCreateSelectingFoods(false);
  };

  const handleUpdateIngredientQuantity = (index: number, quantity: number) => {
    setCreateIngredients((prev) =>
      prev.map((ing, i) =>
        i === index ? { ...ing, quantity_grams: Math.max(1, Math.round(quantity)) } : ing
      )
    );
  };

  const handleDeleteIngredient = (index: number) => {
    setCreateIngredients((prev) => prev.filter((_, i) => i !== index));
  };

  const handleCreateRecipe = async () => {
    if (!createName.trim()) {
      alert('Please enter a recipe name');
      return;
    }
    if (createIngredients.length === 0) {
      alert('Please add at least one ingredient');
      return;
    }

    Keyboard.dismiss();
    try {
      const createData = {
        name: createName.trim(),
        description: createDescription.trim(),
        instructions: createInstructions.trim() || 'No instructions',
        servings: createServings,
        ingredients: createIngredients.map((ing) => ({
          food_id: ing.food_id,
          quantity_grams: ing.quantity_grams,
        })),
      } as Parameters<typeof recipeApi.create>[0];
      await recipeApi.create(createData);
      // Reset form
      setCreateName('');
      setCreateDescription('');
      setCreateInstructions('');
      setCreateServings(1);
      setCreateIngredients([]);
      setCreateFoodSearch('');
      setCreateFoods([]);
      setCreateSelectedFoodIds(new Set());
      setCreateSelectingFoods(false);
      setCreateModalVisible(false);
      fetchRecipes();
      alert('Recipe created!');
    } catch (e) {
      console.error('Failed to create recipe:', e);
      const msg = e instanceof Error ? e.message : 'Failed to create recipe. Please try again.';
      alert(msg);
    }
  };

  // --- Live macro calculations for Create Recipe modal ---
  const createTotalMacros = useMemo(() => {
    return calculateRecipeMacros(
      createIngredients.map((ing) => {
        const food = ing.food;
        return {
          food_id: ing.food_id,
          quantity_grams: ing.quantity_grams,
          calories: food?.calories_per_100g,
          protein: food?.protein_per_100g,
          carbs: food?.carbs_per_100g,
          fat: food?.fat_per_100g,
          id: 0,
          recipe_id: 0,
        } as RecipeIngredient & { food: Food };
      })
    );
  }, [createIngredients]);

  const createPerServingMacros = useMemo(() => {
    return calculatePerServingMacros(createTotalMacros, createServings);
  }, [createTotalMacros, createServings]);

  const formatMacro = (value?: number, unit = 'g') => {
    if (value === undefined) return '—';
    return `${value.toFixed(1)} ${unit}`;
  };

  // --- Render helpers ---
  const renderLoadingSkeleton = () => (
    <View style={styles.skeletonContainer}>
      {[0, 1, 2].map((i) => (
        <View key={i} style={styles.skeletonCard} />
      ))}
    </View>
  );

  const renderRecipeCard = ({ item }: { item: Recipe }) => {
    const isSelected = selectedRecipeIds.has(item.id);

    if (selectingRecipes) {
      return (
        <Interactive
          style={[
            styles.recipeCard,
            styles.recipeCardSelecting,
            isSelected && styles.recipeCardSelected,
          ]}
          onPress={() => toggleRecipeSelection(item.id)}
          onLongPress={() => handleRecipeLongPress(item)}
          accessibilityRole="button"
          accessibilityState={{ selected: isSelected }}
        >
          <View style={styles.recipeCardSelectCheckbox}>
            <Ionicons
              name={isSelected ? 'checkbox' : 'checkbox-outline'}
              size={24}
              color={isSelected ? colors.primary : colors.textMuted}
            />
          </View>
          <View style={styles.recipeCardContent}>
            <View style={styles.recipeCardHeader}>
              <View style={styles.recipeCardTitleRow}>
                <Text style={styles.recipeName}>{item.name}</Text>
                {item.is_saved && (
                  <Ionicons name="bookmark" size={20} color={colors.primary} style={styles.bookmarkIcon} />
                )}
              </View>
              <Text style={styles.recipeServings}>
                {item.servings} serving{item.servings > 1 ? 's' : ''}
              </Text>
            </View>

            {/* Per-serving macros (primary) */}
            <View style={styles.macroRow}>
              <View style={styles.macroItem}>
                <Text style={styles.macroValueCalories}>
                  {Math.round(item.calories_per_serving || 0)}
                </Text>
                <Text style={styles.macroLabel}>kcal</Text>
              </View>
              <View style={styles.macroItem}>
                <Text style={styles.macroValueProtein}>
                  {formatMacro(item.protein_per_serving, 'P')}
                </Text>
              </View>
              <View style={styles.macroItem}>
                <Text style={styles.macroValueCarbs}>
                  {formatMacro(item.carbs_per_serving, 'C')}
                </Text>
              </View>
              <View style={styles.macroItem}>
                <Text style={styles.macroValueFat}>
                  {formatMacro(item.fat_per_serving, 'F')}
                </Text>
              </View>
            </View>

            {/* Total macros (secondary, smaller) */}
            <View style={styles.totalMacroRow}>
              <Text style={styles.totalMacroLabel}>Total:</Text>
              <View style={{flexDirection: 'row', flexWrap: 'wrap', gap: 8, flex: 1}}>
                <Text style={styles.totalMacroValueCalories}>
                  {Math.round(item.total_calories || 0)} kcal
                </Text>
                <Text style={styles.totalMacroValueProtein}>
                  {formatMacro(item.total_protein, 'P')}
                </Text>
                <Text style={styles.totalMacroValueCarbs}>
                  {formatMacro(item.total_carbs, 'C')}
                </Text>
                <Text style={styles.totalMacroValueFat}>
                  {formatMacro(item.total_fat, 'F')}
                </Text>
              </View>
            </View>
          </View>
        </Interactive>
      );
    }

    return (
      <Interactive
        style={[
          styles.recipeCard,
          item.is_saved && styles.recipeCardSaved,
          isDesktop && styles.recipeCardDesktop,
        ]}
        onPress={() => openModal(item)}
        onLongPress={() => handleRecipeLongPress(item)}
        delayLongPress={450}
        accessibilityRole="button"
        accessibilityLabel={`${item.name}. Open recipe. Long press to select.`}
      >
        <View style={styles.recipeCardHeader}>
          <View style={styles.recipeCardTitleRow}>
            <Text style={styles.recipeName}>{item.name}</Text>
            {item.is_saved && (
              <Ionicons name="bookmark" size={20} color={colors.primary} style={styles.bookmarkIcon} />
            )}
          </View>
          <Text style={styles.recipeServings}>
            {item.servings} serving{item.servings > 1 ? 's' : ''}
          </Text>
        </View>

        {/* Per-serving macros (primary) */}
        <View style={styles.macroRow}>
          <View style={styles.macroItem}>
            <Text style={styles.macroValueCalories}>
              {Math.round(item.calories_per_serving || 0)}
            </Text>
            <Text style={styles.macroLabel}>kcal</Text>
          </View>
          <View style={styles.macroItem}>
            <Text style={styles.macroValueProtein}>
              {formatMacro(item.protein_per_serving, 'P')}
            </Text>
          </View>
          <View style={styles.macroItem}>
            <Text style={styles.macroValueCarbs}>
              {formatMacro(item.carbs_per_serving, 'C')}
            </Text>
          </View>
          <View style={styles.macroItem}>
            <Text style={styles.macroValueFat}>
              {formatMacro(item.fat_per_serving, 'F')}
            </Text>
          </View>
        </View>

        {/* Total macros (secondary, smaller) */}
        <View style={styles.totalMacroRow}>
          <Text style={styles.totalMacroLabel}>Total:</Text>
          <View style={{flexDirection: 'row', flexWrap: 'wrap', gap: 8, flex: 1}}>
            <Text style={styles.totalMacroValueCalories}>
              {Math.round(item.total_calories || 0)} kcal
            </Text>
            <Text style={styles.totalMacroValueProtein}>
              {formatMacro(item.total_protein, 'P')}
            </Text>
            <Text style={styles.totalMacroValueCarbs}>
              {formatMacro(item.total_carbs, 'C')}
            </Text>
            <Text style={styles.totalMacroValueFat}>
              {formatMacro(item.total_fat, 'F')}
            </Text>
          </View>
        </View>
      </Interactive>
    );
  };

  const renderModal = () => {
    if (!selectedRecipe) return null;

    const ing = selectedRecipe.ingredients || [];

    return (
      <Modal
        visible={modalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setModalVisible(false)}
      >
        <TouchableOpacity
          onPress={() => setModalVisible(false)}
          style={styles.modalOverlay}
        />
        <View style={[styles.modalContainer, isDesktop && styles.modalContainerDesktop]}>
          <View style={[styles.modalContentWrapper, isDesktop && styles.modalContentDesktop]}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>{selectedRecipe.name}</Text>
              <TouchableOpacity style={styles.modalCloseButton} onPress={() => setModalVisible(false)} accessibilityLabel="Close recipe">
                <Ionicons name="close" size={24} color={colors.textSecondary} />
              </TouchableOpacity>
            </View>

            <ScrollView
              style={styles.modalContent}
              contentContainerStyle={styles.modalContentInner}
            >
              {/* Description */}
              {selectedRecipe.description && (
                <View style={styles.modalSection}>
                  <Text style={styles.modalLabel}>Description</Text>
                  <Text style={styles.modalDescription}>{selectedRecipe.description}</Text>
                </View>
              )}

              {/* Ingredients */}
              <View style={styles.modalSection}>
                <Text style={styles.modalLabel}>Ingredients ({ing.length})</Text>
                {ing.map((ingredient, index) => (
                  <View key={index} style={styles.ingredientRow}>
                    <View style={styles.ingredientInfo}>
                      <Text style={styles.ingredientName}>
                        {foodLookup.get(ingredient.food_id)?.name || ingredient.food?.name || `Food #${ingredient.food_id}`}
                      </Text>
                      <Text style={styles.ingredientQuantity}>{ingredient.quantity_grams}g</Text>
                    </View>
                    {ingredient.calories !== undefined && (
                      <View style={styles.ingredientMacros}>
                        <Text style={styles.ingredientMacroItem}>
                          <Text style={styles.ingredientMacroValueCalories}>
                            {Math.round(ingredient.calories)}
                          </Text>
                          <Text style={styles.ingredientMacroUnit}> kcal</Text>
                        </Text>
                        <Text style={styles.ingredientMacroItem}>
                          <Text style={styles.ingredientMacroValueProtein}>
                            {formatMacro(ingredient.protein, 'P')}
                          </Text>
                        </Text>
                        <Text style={styles.ingredientMacroItem}>
                          <Text style={styles.ingredientMacroValueCarbs}>
                            {formatMacro(ingredient.carbs, 'C')}
                          </Text>
                        </Text>
                        <Text style={styles.ingredientMacroItem}>
                          <Text style={styles.ingredientMacroValueFat}>
                            {formatMacro(ingredient.fat, 'F')}
                          </Text>
                        </Text>
                      </View>
                    )}
                  </View>
                ))}
              </View>

              {/* Instructions */}
              <View style={styles.modalSection}>
                <Text style={styles.modalLabel}>Instructions</Text>
                <Text style={styles.modalDescription}>{selectedRecipe.instructions}</Text>
              </View>

              {/* Per-serving macros */}
              <View style={styles.modalSection}>
                <Text style={styles.modalLabel}>
                  Per Serving ({selectedRecipe.servings} serving{selectedRecipe.servings > 1 ? 's' : ''})
                </Text>
                <View style={styles.previewMacros}>
                  <Text style={styles.previewMacro}>
                    <Text style={styles.previewMacroValueCalories}>
                      {Math.round(selectedRecipe.calories_per_serving || 0)}
                    </Text>
                    <Text style={styles.previewMacroUnit}> kcal</Text>
                  </Text>
                  <Text style={styles.previewMacro}>
                    <Text style={styles.previewMacroValueProtein}>
                      {formatMacro(selectedRecipe.protein_per_serving, 'g P')}
                    </Text>
                  </Text>
                  <Text style={styles.previewMacro}>
                    <Text style={styles.previewMacroValueCarbs}>
                      {formatMacro(selectedRecipe.carbs_per_serving, 'g C')}
                    </Text>
                  </Text>
                  <Text style={styles.previewMacro}>
                    <Text style={styles.previewMacroValueFat}>
                      {formatMacro(selectedRecipe.fat_per_serving, 'g F')}
                    </Text>
                  </Text>
                </View>
              </View>

              {/* Servings eaten selector + live preview */}
              <View style={styles.modalSection}>
                <Text style={styles.modalLabel}>Servings Eaten</Text>
                <View style={styles.servingPills}>
                  {[
                    { value: 0.5, label: 'Half' },
                    ...Array.from({ length: Math.floor(selectedRecipe.servings) }, (_, i) => ({
                      value: i + 1,
                      label: String(i + 1),
                    })),
                  ].map((option) => (
                    <Pressable
                      key={String(option.value)}
                      style={[
                        styles.servingPill,
                        logServings === option.value && styles.servingPillActive,
                      ]}
                      onPress={() => setLogServings(option.value)}
                    >
                      <Text
                        style={[
                          styles.servingPillText,
                          logServings === option.value && styles.servingPillTextActive,
                        ]}
                      >
                        {option.label}
                      </Text>
                    </Pressable>
                  ))}
                </View>

                {/* Live preview for selected servings */}
                <View style={styles.livePreview}>
                  <Text style={styles.livePreviewLabel}>
                    Preview for {logServings === 0.5 ? 'Half serving' : `${logServings} serving${logServings > 1 ? 's' : ''}`}:
                  </Text>
                  <View style={styles.previewMacros}>
                    <Text style={styles.previewMacro}>
                      <Text style={styles.previewMacroValueCalories}>
                        {Math.round((selectedRecipe.calories_per_serving || 0) * logServings)}
                      </Text>
                      <Text style={styles.previewMacroUnit}> kcal</Text>
                    </Text>
                    <Text style={styles.previewMacro}>
                      <Text style={styles.previewMacroValueProtein}>
                        {formatMacro((selectedRecipe.protein_per_serving || 0) * logServings, 'g P')}
                      </Text>
                    </Text>
                    <Text style={styles.previewMacro}>
                      <Text style={styles.previewMacroValueCarbs}>
                        {formatMacro((selectedRecipe.carbs_per_serving || 0) * logServings, 'g C')}
                      </Text>
                    </Text>
                    <Text style={styles.previewMacro}>
                      <Text style={styles.previewMacroValueFat}>
                        {formatMacro((selectedRecipe.fat_per_serving || 0) * logServings, 'g F')}
                      </Text>
                    </Text>
                  </View>
                </View>
              </View>

              {/* Total Recipe Macros */}
              <View style={styles.modalSection}>
                <Text style={styles.modalLabel}>Total Recipe</Text>
                <View style={styles.previewMacros}>
                  <Text style={styles.previewMacro}>
                    <Text style={styles.previewMacroValueCalories}>
                      {Math.round(selectedRecipe.total_calories || 0)}
                    </Text>
                    <Text style={styles.previewMacroUnit}> kcal</Text>
                  </Text>
                  <Text style={styles.previewMacro}>
                    <Text style={styles.previewMacroValueProtein}>
                      {formatMacro(selectedRecipe.total_protein, 'g P')}
                    </Text>
                  </Text>
                  <Text style={styles.previewMacro}>
                    <Text style={styles.previewMacroValueCarbs}>
                      {formatMacro(selectedRecipe.total_carbs, 'g C')}
                    </Text>
                  </Text>
                  <Text style={styles.previewMacro}>
                    <Text style={styles.previewMacroValueFat}>
                      {formatMacro(selectedRecipe.total_fat, 'g F')}
                    </Text>
                  </Text>
                </View>
              </View>
            </ScrollView>

            {/* Docked footer */}
            <View style={styles.modalFooter}>
              <View style={styles.modalFooterDivider} />
              <View style={styles.modalFooterContent}>
                <TouchableOpacity
                  style={[
                    styles.footerActionButton,
                    selectedRecipe.is_saved
                      ? styles.footerActionButtonSaved
                      : styles.footerActionButtonPrimary,
                  ]}
                  onPress={() =>
                    selectedRecipe.is_saved
                      ? handleUnsaveRecipe(selectedRecipe.id)
                      : handleSaveRecipe(selectedRecipe.id)
                  }
                >
                  <Ionicons
                    name={selectedRecipe.is_saved ? 'bookmark' : 'bookmark-outline'}
                    size={22}
                    color={selectedRecipe.is_saved ? '#080B0F' : '#F2F6F7'}
                  />
                  <Text
                    style={[
                      styles.footerActionButtonText,
                      selectedRecipe.is_saved
                        ? styles.footerActionButtonTextSaved
                        : styles.footerActionButtonTextPrimary,
                    ]}
                  >
                    {selectedRecipe.is_saved ? 'Unsave' : 'Save Recipe'}
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity style={styles.footerLogButton} onPress={handleLogRecipe}>
                  <Text style={styles.footerLogButtonText}>
                    Log Recipe ({logServings === 0.5 ? 'Half' : logServings} serving{logServings > 1 ? 's' : ''})
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </View>
      </Modal>
    );
  };

  // --- Create Recipe Modal ---
  const renderCreateModal = () => {
    return (
      <Modal
        visible={createModalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => {
          setCreateModalVisible(false);
          setCreateSelectingFoods(false);
          setCreateSelectedFoodIds(new Set());
        }}
      >
        <TouchableOpacity
          onPress={() => {
            setCreateModalVisible(false);
            setCreateSelectingFoods(false);
            setCreateSelectedFoodIds(new Set());
          }}
          style={styles.modalOverlay}
        />
        <View style={[styles.modalContainer, isDesktop && styles.modalContainerDesktop]}>
          <View style={[styles.modalContentWrapper, isDesktop && styles.modalContentDesktop]}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Create Recipe</Text>
              <TouchableOpacity style={styles.modalCloseButton} accessibilityLabel="Close create recipe" onPress={() => {
                  setCreateModalVisible(false);
                  // Clean up food selection state on close
                  setCreateSelectingFoods(false);
                  setCreateSelectedFoodIds(new Set());
                }}>
                <Ionicons name="close" size={24} color="#A9BAC4" />
              </TouchableOpacity>
            </View>

            <ScrollView
              style={styles.modalContent}
              contentContainerStyle={styles.modalContentInner}
              keyboardShouldPersistTaps="handled"
            >
              {/* Recipe Name */}
              <View style={styles.createField}>
                <Text style={styles.createLabel}>Recipe Name *</Text>
                <TextInput
                  style={styles.createInput}
                  value={createName}
                  onChangeText={setCreateName}
                  placeholder="e.g., Chicken Stir Fry"
                  autoCapitalize="words"
                />
              </View>

              {/* Description */}
              <View style={styles.createField}>
                <Text style={styles.createLabel}>Description</Text>
                <TextInput
                  style={styles.createInput}
                  value={createDescription}
                  onChangeText={setCreateDescription}
                  placeholder="Optional description"
                  autoCapitalize="sentences"
                />
              </View>

              {/* Instructions */}
              <View style={styles.createField}>
                <Text style={styles.createLabel}>Instructions</Text>
                <TextInput
                  style={[styles.createInput, styles.createInputMultiline]}
                  value={createInstructions}
                  onChangeText={setCreateInstructions}
                  placeholder="Optional instructions (defaults to 'No instructions')"
                  autoCapitalize="sentences"
                  multiline
                  numberOfLines={4}
                />
              </View>

              {/* Total Servings */}
              <View style={styles.createField}>
                <Text style={styles.createLabel}>Total Servings *</Text>
                <View style={styles.stepper}>
                  <TouchableOpacity
                    style={styles.stepperButton}
                    onPress={() => setCreateServings((prev) => Math.max(1, prev - 1))}
                    disabled={createServings <= 1}
                  >
                    <Ionicons name="remove" size={24} color={createServings <= 1 ? '#8195A3' : '#F2F6F7'} />
                  </TouchableOpacity>
                  <Text style={styles.stepperValue}>{createServings}</Text>
                  <TouchableOpacity
                    style={styles.stepperButton}
                    onPress={() => setCreateServings((prev) => prev + 1)}
                  >
                    <Ionicons name="add" size={24} color="#F2F6F7" />
                  </TouchableOpacity>
                </View>
              </View>

              {/* Add Ingredients Section */}
              <View style={styles.createSection}>
                <View style={styles.createSectionHeader}>
                  <Text style={styles.createSectionTitle}>Ingredients</Text>
                  {createIngredients.length > 0 && (
                    <Text style={styles.createSectionCount}>{createIngredients.length} added</Text>
                  )}
                </View>

                {/* Food Search */}
                <View style={styles.foodSearchContainer}>
                  <TextInput
                    style={styles.foodSearchInput}
                    value={createFoodSearch}
                    onChangeText={setCreateFoodSearch}
                    placeholder="Search foods..."
                    autoCapitalize="words"
                  />
                  {createLoadingFoods && (
                    <ActivityIndicator size="small" color="#A9BAC4" style={styles.foodSearchLoading} />
                  )}
                </View>

                {/* Food Search Results */}
                {createFoods.length > 0 && (
                  <View style={styles.foodResults}>
                    {createFoods.map((food) => {
                      const isSelected = createSelectedFoodIds.has(food.id);
                      return (
                        <Pressable
                          key={food.id}
                          style={[
                            styles.foodResultItem,
                            isSelected && styles.foodResultItemSelected,
                          ]}
                          onPress={() => {
                            handleCreateFoodSelect(food.id);
                            // Ensure mutual exclusivity: exit recipe selection mode
                            if (selectingRecipes) {
                              setSelectingRecipes(false);
                              setSelectedRecipeIds(new Set());
                            }
                            setCreateSelectingFoods(true);
                          }}
                          onLongPress={() => {
                            handleCreateFoodSelect(food.id);
                            // Ensure mutual exclusivity: exit recipe selection mode
                            if (selectingRecipes) {
                              setSelectingRecipes(false);
                              setSelectedRecipeIds(new Set());
                            }
                            setCreateSelectingFoods(true);
                          }}
                        >
                          <View style={styles.foodResultInfo}>
                            <Text style={styles.foodResultName}>{food.name}</Text>
                            <View style={{flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 2}}>
                              <Text style={[styles.foodResultMacros, {color: '#FFB020'}]}>
                                {Math.round(food.calories_per_100g)} kcal
                              </Text>
                              <Text style={[styles.foodResultMacros, {color: '#6BA8FF'}]}>
                                P:{food.protein_per_100g.toFixed(1)}g
                              </Text>
                              <Text style={[styles.foodResultMacros, {color: '#57E08A'}]}>
                                C:{food.carbs_per_100g.toFixed(1)}g
                              </Text>
                              <Text style={[styles.foodResultMacros, {color: '#FFB020'}]}>
                                F:{food.fat_per_100g.toFixed(1)}g
                              </Text>
                              <Text style={styles.foodResultMacros}> (per 100g)</Text>
                            </View>
                          </View>
                          {createSelectingFoods && (
                            <Ionicons
                              name={isSelected ? 'checkbox' : 'checkbox-outline'}
                              size={24}
                              color={isSelected ? colors.primary : colors.textMuted}
                              style={styles.foodResultCheckbox}
                            />
                          )}
                        </Pressable>
                      );
                    })}
                    {createSelectingFoods && createSelectedFoodIds.size > 0 && (
                      <TouchableOpacity
                        style={styles.addSelectedButton}
                        onPress={handleAddSelectedFoods}
                      >
                        <Text style={styles.addSelectedButtonText}>
                          Add {createSelectedFoodIds.size} Selected @ 100g each
                        </Text>
                      </TouchableOpacity>
                    )}
                  </View>
                )}

                {/* Added Ingredients List */}
                {createIngredients.length > 0 && (
                  <View style={styles.addedIngredientsList}>
                    <Text style={styles.addedIngredientsTitle}>Your Ingredients</Text>
                    {createIngredients.map((ing, index) => {
                      const food = ing.food;
                      const macros = food
                        ? calculateMacros(food, ing.quantity_grams)
                        : { calories: 0, protein: 0, carbs: 0, fat: 0 };
                      return (
                        <View key={index} style={styles.ingredientCard}>
                          {/* Row 1: Name + Delete */}
                          <View style={styles.ingredientCardRow1}>
                            <View style={styles.ingredientCardName}>
                              <Text style={styles.ingredientCardFoodName}>
                                {ing.food?.name || `Food #${ing.food_id}`}
                              </Text>
                            </View>
                            <TouchableOpacity
                              style={styles.ingredientCardDelete}
                              onPress={() => handleDeleteIngredient(index)}
                            >
                              <Ionicons name="trash-outline" size={20} color="#FF8A7F" />
                            </TouchableOpacity>
                          </View>

                          {/* Row 2: Macros + Quantity Stepper with TextInput */}
                          <View style={styles.ingredientCardRow2}>
                            <View style={styles.ingredientCardMacros}>
                              <Text style={styles.ingredientCardMacroCalories}>
                                {Math.round(macros.calories)} kcal
                              </Text>
                              <Text style={styles.ingredientCardMacroProtein}>
                                P:{macros.protein.toFixed(1)}g
                              </Text>
                              <Text style={styles.ingredientCardMacroCarbs}>
                                C:{macros.carbs.toFixed(1)}g
                              </Text>
                              <Text style={styles.ingredientCardMacroFat}>
                                F:{macros.fat.toFixed(1)}g
                              </Text>
                            </View>

                            <View style={styles.ingredientCardQuantity}>
                              <TouchableOpacity
                                style={styles.ingredientQtyButton}
                                onPress={() => handleUpdateIngredientQuantity(index, ing.quantity_grams - 10)}
                                disabled={ing.quantity_grams <= 10}
                              >
                                <Ionicons name="remove" size={18} color={ing.quantity_grams <= 10 ? '#8195A3' : '#F2F6F7'} />
                              </TouchableOpacity>
                              <TextInput
                                style={styles.ingredientQtyInput}
                                value={String(ing.quantity_grams)}
                                onChangeText={(text) => {
                                  const val = parseInt(text, 10);
                                  if (!isNaN(val) && val >= 1) {
                                    handleUpdateIngredientQuantity(index, val);
                                  }
                                }}
                                keyboardType="numeric"
                                maxLength={4}
                              />
                              <TouchableOpacity
                                style={styles.ingredientQtyButton}
                                onPress={() => handleUpdateIngredientQuantity(index, ing.quantity_grams + 10)}
                              >
                                <Ionicons name="add" size={18} color="#F2F6F7" />
                              </TouchableOpacity>
                              <Text style={styles.ingredientQtyUnit}>g</Text>
                            </View>
                          </View>
                        </View>
                      );
                    })}
                  </View>
                )}

                {/* Live Macro Preview */}
                <View style={styles.createPreview}>
                  <Text style={styles.createPreviewLabel}>Total Recipe</Text>
                  <View style={styles.createPreviewMacros}>
                    <Text style={styles.createPreviewMacro}>
                      <Text style={styles.createPreviewValueCalories}>
                        {Math.round(createTotalMacros.calories || 0)}
                      </Text>
                      <Text style={styles.createPreviewUnit}> kcal</Text>
                    </Text>
                    <Text style={styles.createPreviewMacro}>
                      <Text style={styles.createPreviewValueProtein}>
                        {formatMacro(createTotalMacros.protein, 'g P')}
                      </Text>
                    </Text>
                    <Text style={styles.createPreviewMacro}>
                      <Text style={styles.createPreviewValueCarbs}>
                        {formatMacro(createTotalMacros.carbs, 'g C')}
                      </Text>
                    </Text>
                    <Text style={styles.createPreviewMacro}>
                      <Text style={styles.createPreviewValueFat}>
                        {formatMacro(createTotalMacros.fat, 'g F')}
                      </Text>
                    </Text>
                  </View>

                  <Text style={styles.createPreviewLabel}>Per Serving ({createServings} serving{createServings > 1 ? 's' : ''})</Text>
                  <View style={styles.createPreviewMacros}>
                    <Text style={styles.createPreviewMacro}>
                      <Text style={styles.createPreviewValueCalories}>
                        {Math.round(createPerServingMacros.calories || 0)}
                      </Text>
                      <Text style={styles.createPreviewUnit}> kcal</Text>
                    </Text>
                    <Text style={styles.createPreviewMacro}>
                      <Text style={styles.createPreviewValueProtein}>
                        {formatMacro(createPerServingMacros.protein, 'g P')}
                      </Text>
                    </Text>
                    <Text style={styles.createPreviewMacro}>
                      <Text style={styles.createPreviewValueCarbs}>
                        {formatMacro(createPerServingMacros.carbs, 'g C')}
                      </Text>
                    </Text>
                    <Text style={styles.createPreviewMacro}>
                      <Text style={styles.createPreviewValueFat}>
                        {formatMacro(createPerServingMacros.fat, 'g F')}
                      </Text>
                    </Text>
                  </View>
                </View>
              </View>
            </ScrollView>

            {/* Docked footer */}
            <View style={styles.modalFooter}>
              <View style={styles.modalFooterDivider} />
              <View style={styles.modalFooterContent}>
                <TouchableOpacity style={styles.footerActionButtonSecondary} onPress={() => setCreateModalVisible(false)}>
                  <Text style={styles.footerActionButtonTextSecondary}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.footerLogButton} onPress={handleCreateRecipe}>
                  <Text style={styles.footerLogButtonText}>Create Recipe</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </View>
      </Modal>
    );
  };

  // --- Premade Recipes Modal ---
  const renderPremadeModal = () => {
    return (
      <Modal
        visible={premadeModalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setPremadeModalVisible(false)}
      >
        <TouchableOpacity
          onPress={() => setPremadeModalVisible(false)}
          style={styles.modalOverlay}
        />
        <View style={[styles.modalContainer, isDesktop && styles.modalContainerDesktop]}>
          <View style={[styles.modalContentWrapper, isDesktop && styles.modalContentDesktop]}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Premade Recipes</Text>
              <TouchableOpacity style={styles.modalCloseButton} onPress={() => setPremadeModalVisible(false)} accessibilityLabel="Close premade recipes">
                <Ionicons name="close" size={24} color={colors.textSecondary} />
              </TouchableOpacity>
            </View>

            <FlatList
              data={premadeRecipes}
              keyExtractor={(item) => String(item.id)}
              renderItem={renderPremadeRecipeItem}
              contentContainerStyle={styles.modalContentInner}
              ListEmptyComponent={
                <View style={styles.emptyState}>
                  <Ionicons name="restaurant-outline" size={48} color="#A9BAC4" />
                  <Text style={styles.emptyText}>No premade recipes</Text>
                  <Text style={styles.emptySubtext}>All recipes are saved</Text>
                </View>
              }
            />
          </View>
        </View>
      </Modal>
    );
  };

  // --- Premade Recipe Item (for modal) ---
  const renderPremadeRecipeItem = ({ item }: { item: Recipe }) => (
    <TouchableOpacity
      style={styles.premadeRecipeItem}
      onPress={() => {
        setPremadeSelectedRecipe(item);
        setPremadeLogServings(item.servings < 1 ? 0.5 : 1);
        setPremadeModalVisible(false);
        setTimeout(() => setModalVisible(true), 300);
      }}
    >
      <View style={styles.premadeRecipeContent}>
        <View style={styles.premadeRecipeHeader}>
          <Text style={styles.premadeRecipeName}>{item.name}</Text>
          <Text style={styles.premadeRecipeServings}>
            {item.servings} serving{item.servings > 1 ? 's' : ''}
          </Text>
        </View>
        <Text style={styles.premadeRecipeDescription}>
          {item.description || 'No description'}
        </Text>
        <View style={styles.premadeRecipeMacros}>
          <View style={styles.premadeMacroItem}>
            <Text style={styles.premadeMacroValueCalories}>
              {Math.round(item.calories_per_serving || 0)}
            </Text>
            <Text style={styles.premadeMacroLabel}>kcal/serving</Text>
          </View>
          <View style={styles.premadeMacroItem}>
            <Text style={styles.premadeMacroValueProtein}>
              {formatMacro(item.protein_per_serving, 'P')}
            </Text>
          </View>
          <View style={styles.premadeMacroItem}>
            <Text style={styles.premadeMacroValueCarbs}>
              {formatMacro(item.carbs_per_serving, 'C')}
            </Text>
          </View>
          <View style={styles.premadeMacroItem}>
            <Text style={styles.premadeMacroValueFat}>
              {formatMacro(item.fat_per_serving, 'F')}
            </Text>
          </View>
        </View>
      </View>
      <TouchableOpacity
        style={styles.premadeSaveButton}
        onPress={(e) => {
          e.stopPropagation();
          handleSaveRecipe(item.id);
        }}
      >
        <Ionicons name="bookmark-outline" size={22} color="#F2F6F7" />
      </TouchableOpacity>
    </TouchableOpacity>
  );

  // --- Main render ---
  return (
    <SafeAreaView style={styles.container}>
      {loading ? (
        renderLoadingSkeleton()
      ) : (
        <>
          {/* Multi-select action bar (shows at top when in selection mode) */}
          {selectingRecipes && (
            <View style={styles.actionBar}>
              <Text style={styles.actionBarText}>
                {selectedRecipeIds.size} selected
              </Text>
              <View style={styles.actionBarButtons}>
                <Interactive style={styles.actionBarButton} onPress={handleSaveSelected} accessibilityRole="button">
                  <Text style={styles.actionBarButtonText} numberOfLines={1}>Save</Text>
                </Interactive>
                <Interactive style={styles.actionBarButtonPrimary} hoverStyle={styles.primaryControlHover} onPress={handleLogSelected} accessibilityRole="button">
                  <Text style={styles.actionBarButtonTextPrimary} numberOfLines={1}>Log</Text>
                </Interactive>
                <Interactive style={styles.actionBarButton} onPress={handleCancelSelection} accessibilityRole="button">
                  <Text style={styles.actionBarButtonText} numberOfLines={1}>Cancel</Text>
                </Interactive>
              </View>
            </View>
          )}

          <View style={[styles.contentFrame, { maxWidth: contentWidth, paddingHorizontal: isDesktop ? pageGutter : 0 }]}>
          <View style={styles.listHeader}>
            <View style={styles.listHeaderRow}>
              <View style={styles.listHeaderCopy}>
                <Text style={styles.listHeaderTitle}>Recipes</Text>
                <Text style={styles.listHeaderSubtitle}>Saved meals with nutrition ready to log.</Text>
              </View>
              <Interactive
                style={styles.headerAddButton}
                hoverStyle={styles.primaryControlHover}
                onPress={() => {
                  // Ensure mutual exclusivity: exit recipe selection mode
                  if (selectingRecipes) {
                    setSelectingRecipes(false);
                    setSelectedRecipeIds(new Set());
                  }
                  setCreateModalVisible(true);
                }}
                accessibilityRole="button"
              >
                <Ionicons name="add" size={20} color={colors.textInverse} />
                <Text style={styles.headerAddButtonText}>Custom</Text>
              </Interactive>
            </View>
          </View>

          {/* Saved Recipes Section */}
          <View style={styles.listContent}>
            <View style={styles.sectionHeader}>
              <View style={styles.sectionHeaderCopy}>
                <Text style={styles.sectionTitle}>Saved recipes</Text>
                <Text style={styles.sectionSupporting}>Per serving · hold to multi-select</Text>
              </View>
              <Interactive
                style={styles.addCustomButton}
                onPress={() => {
                  if (selectingRecipes) {
                    setSelectingRecipes(false);
                    setSelectedRecipeIds(new Set());
                  }
                  setPremadeModalVisible(true);
                }}
                accessibilityRole="button"
              >
                <Ionicons name="library-outline" size={18} color={colors.primary} />
                <Text style={styles.addCustomButtonText}>Premade</Text>
              </Interactive>
            </View>
            {savedRecipes.length === 0 ? (
              <View style={styles.emptyState}>
                <Ionicons name="bookmark-outline" size={40} color={colors.textMuted} />
                <Text style={styles.emptyText}>No saved recipes</Text>
                <Text style={styles.emptySubtext}>Create a custom recipe or browse the premade library.</Text>
              </View>
            ) : (
              <FlatList
                key={isDesktop ? 'recipes-desktop' : 'recipes-mobile'}
                data={savedRecipes}
                keyExtractor={(item) => String(item.id)}
                renderItem={renderRecipeCard}
                numColumns={isDesktop ? 2 : 1}
                columnWrapperStyle={isDesktop ? styles.recipeGridRow : undefined}
                contentContainerStyle={styles.recipeListContent}
              />
            )}
          </View>
          </View>

          {renderModal()}
          {renderCreateModal()}
          {renderPremadeModal()}
        </>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.ground,
  },
  contentFrame: {
    flex: 1,
    width: '100%',
    alignSelf: 'center',
  },
  recipeListContent: {
    paddingBottom: 100,
  },
  recipeGridRow: {
    gap: 16,
    marginBottom: 16,
  },
  recipeCardDesktop: {
    flex: 1,
    marginBottom: 0,
    minHeight: 186,
  },
  // Skeleton loading
  skeletonContainer: {
    flex: 1,
    padding: 16,
  },
  skeletonCard: {
    height: 160,
    marginBottom: 12,
    borderRadius: 12,
    backgroundColor: colors.gridLine,
    borderWidth: 1,
    borderColor: colors.border,
  },
  // List
  listHeader: {
    paddingHorizontal: 16,
    paddingTop: 20,
    paddingBottom: 20,
  },
  listHeaderCopy: {
    flex: 1,
    minWidth: 0,
    paddingRight: 12,
  },
  listHeaderTitle: {
    fontSize: 30,
    lineHeight: 36,
    fontWeight: '700',
    letterSpacing: -0.6,
    color: colors.textPrimary,
  },
  listHeaderSubtitle: {
    marginTop: 4,
    fontSize: 14,
    lineHeight: 20,
    color: colors.textMuted,
  },
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 100,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#F2F6F7',
    marginTop: 12,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#A9BAC4',
    marginTop: 4,
  },
  // Recipe card
  recipeCard: {
    backgroundColor: colors.surface,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: colors.border,
  },
  recipeCardSaved: {
    borderColor: colors.border,
    borderWidth: 1,
  },
  recipeCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  recipeCardTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flex: 1,
  },
  recipeName: {
    fontSize: 17,
    fontWeight: '600',
    color: '#F2F6F7',
    flex: 1,
  },
  bookmarkIcon: {
    marginLeft: 4,
  },
  recipeServings: {
    fontSize: 13,
    fontVariant: ['tabular-nums'],
    color: '#C2D0D8',
    backgroundColor: '#2A3948',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  macroRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
    gap: 8,
  },
  macroItem: {
    alignItems: 'flex-start',
    flex: 1,
    minWidth: 0,
  },
  macroValue: {
    fontSize: 18,
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
    color: '#F2F6F7',
  },
  macroLabel: {
    fontSize: 10,
    fontWeight: '600',
    letterSpacing: 0.6,
    textTransform: 'uppercase',
    color: colors.textSecondary,
    marginTop: 2,
  },
  // Macro-specific value colors
  macroValueCalories: {
    fontSize: 18,
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
    color: '#FFB020',
  },
  macroValueProtein: {
    fontSize: 18,
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
    color: '#6BA8FF',
  },
  macroValueCarbs: {
    fontSize: 18,
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
    color: '#57E08A',
  },
  macroValueFat: {
    fontSize: 18,
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
    color: '#FFB020',
  },
  // Total macro row - per-macro colors
  totalMacroValueCalories: {
    fontSize: 12,
    fontVariant: ['tabular-nums'],
    color: '#FFB020',
    fontWeight: '600',
  },
  totalMacroValueProtein: {
    fontSize: 12,
    fontVariant: ['tabular-nums'],
    color: '#6BA8FF',
    fontWeight: '600',
  },
  totalMacroValueCarbs: {
    fontSize: 12,
    fontVariant: ['tabular-nums'],
    color: '#57E08A',
    fontWeight: '600',
  },
  totalMacroValueFat: {
    fontSize: 12,
    fontVariant: ['tabular-nums'],
    color: '#FFB020',
    fontWeight: '600',
  },
  totalMacroRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#2A3948',
  },
  totalMacroLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#C2D0D8',
  },
  totalMacroValue: {
    fontSize: 12,
    fontVariant: ['tabular-nums'],
    color: '#C2D0D8',
    flex: 1,
  },
  // Modal
  modalOverlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(15,23,42,0.4)',
  },
  modalContainerDesktop: {
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  modalContentDesktop: {
    width: 720,
    maxWidth: '100%',
    borderRadius: 16,
    borderBottomWidth: 1,
    maxHeight: '85%',
  },
  modalContainer: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'transparent',
    pointerEvents: 'box-none',
  },
  modalContentWrapper: {
    backgroundColor: '#111720',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingBottom: 32,
    pointerEvents: 'auto',
    maxHeight: '90%',
    borderWidth: 1,
    borderColor: '#2A3948',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#2A3948',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.textPrimary,
    flex: 1,
  },
  modalCloseButton: {
    width: 48,
    height: 48,
    margin: -8,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 10,
  },
  modalContent: {
    maxHeight: 500,
  },
  modalContentInner: {
    padding: 20,
  },
  modalSection: {
    marginBottom: 24,
  },
  modalLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#C2D0D8',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 8,
  },
  modalDescription: {
    fontSize: 15,
    color: '#F2F6F7',
    lineHeight: 22,
  },
  previewMacros: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 16,
  },
  previewMacro: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  previewMacroValue: {
    fontSize: 18,
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
    color: '#F2F6F7',
  },
  // Modal macro per-macro colors
  previewMacroValueCalories: {
    fontSize: 18,
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
    color: '#FFB020',
  },
  previewMacroValueProtein: {
    fontSize: 18,
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
    color: '#6BA8FF',
  },
  previewMacroValueCarbs: {
    fontSize: 18,
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
    color: '#57E08A',
  },
  previewMacroValueFat: {
    fontSize: 18,
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
    color: '#FFB020',
  },
  previewMacroUnit: {
    fontSize: 13,
    color: '#C2D0D8',
    marginTop: 2,
  },
  ingredientRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#2A3948',
  },
  ingredientInfo: {
    flex: 1,
    marginRight: 12,
  },
  ingredientName: {
    fontSize: 15,
    fontWeight: '500',
    color: '#F2F6F7',
  },
  ingredientQuantity: {
    fontSize: 13,
    color: '#C2D0D8',
    marginTop: 2,
  },
  ingredientMacros: {
    flexDirection: 'row',
    gap: 12,
    flexWrap: 'wrap',
  },
  ingredientMacroItem: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  ingredientMacroValue: {
    fontSize: 13,
    fontWeight: '600',
    fontVariant: ['tabular-nums'],
    color: '#F2F6F7',
  },
  // Ingredient macro per-macro colors
  ingredientMacroValueCalories: {
    fontSize: 13,
    fontWeight: '600',
    fontVariant: ['tabular-nums'],
    color: '#FFB020',
  },
  ingredientMacroValueProtein: {
    fontSize: 13,
    fontWeight: '600',
    fontVariant: ['tabular-nums'],
    color: '#6BA8FF',
  },
  ingredientMacroValueCarbs: {
    fontSize: 13,
    fontWeight: '600',
    fontVariant: ['tabular-nums'],
    color: '#57E08A',
  },
  ingredientMacroValueFat: {
    fontSize: 13,
    fontWeight: '600',
    fontVariant: ['tabular-nums'],
    color: '#FFB020',
  },
  ingredientMacroUnit: {
    fontSize: 11,
    color: '#C2D0D8',
    marginTop: 1,
  },
  // Docked footer
  modalFooter: {
    backgroundColor: '#111720',
    borderTopWidth: 1,
    borderTopColor: '#2A3948',
    paddingBottom: 32,
  },
  modalFooterDivider: {
    height: 1,
    backgroundColor: '#2A3948',
  },
  modalFooterContent: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 16,
    gap: 12,
  },
  footerActionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 1,
  },
  footerActionButtonPrimary: {
    backgroundColor: '#111720',
    borderColor: '#F2F6F7',
  },
  footerActionButtonSaved: {
    backgroundColor: '#F2F6F7',
    borderColor: '#F2F6F7',
  },
  footerActionButtonTextPrimary: {
    fontSize: 16,
    fontWeight: '600',
    color: '#F2F6F7',
  },
  footerActionButtonTextSaved: {
    fontSize: 16,
    fontWeight: '600',
    color: '#080B0F',
  },
  footerActionButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
  footerLogButton: {
    minHeight: 50,
    paddingVertical: 14,
    backgroundColor: colors.primary,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  footerLogButtonText: {
    fontSize: 17,
    fontWeight: '700',
    color: '#080B0F',
  },
  // Serving pills
  servingPills: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 8,
  },
  servingPill: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#111720',
    borderWidth: 1,
    borderColor: '#2A3948',
  },
  servingPillActive: {
    backgroundColor: '#F2F6F7',
    borderColor: '#F2F6F7',
  },
  servingPillText: {
    fontSize: 15,
    fontWeight: '600',
    fontVariant: ['tabular-nums'],
    color: '#F2F6F7',
  },
  servingPillTextActive: {
    color: '#080B0F',
  },
  // Live preview
  livePreview: {
    backgroundColor: '#111720',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#2A3948',
    marginTop: 12,
  },
  livePreviewLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#C2D0D8',
    marginBottom: 10,
  },
  // Multi-select action bar
  actionBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#111720',
    borderBottomWidth: 1,
    borderBottomColor: '#2A3948',
  },
  actionBarText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#F2F6F7',
  },
  actionBarButtons: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  actionBarButton: {
    minWidth: 48,
    minHeight: 48,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 8,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionBarButtonPrimary: {
    minWidth: 48,
    minHeight: 48,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 8,
    backgroundColor: colors.primary,
    borderWidth: 1,
    borderColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionBarButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  actionBarButtonTextPrimary: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.textInverse,
  },
  // List header with add button
  listHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerAddButton: {
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    paddingHorizontal: 14,
    paddingVertical: 10,
    backgroundColor: colors.primary,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.primary,
  },
  headerAddButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.textInverse,
  },
  primaryControlHover: {
    backgroundColor: colors.primaryLight,
    borderColor: colors.primaryLight,
  },
  // Recipe card selecting state
  recipeCardSelecting: {
    backgroundColor: colors.surfaceElevated,
  },
  recipeCardSelected: {
    borderColor: colors.primary,
    borderWidth: 1,
    backgroundColor: colors.primaryTint,
  },
  recipeCardSelectCheckbox: {
    padding: 8,
  },
  recipeCardContent: {
    flex: 1,
  },
  // Create Recipe modal styles
  createField: {
    marginBottom: 20,
  },
  createLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#C2D0D8',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 8,
  },
  createInput: {
    backgroundColor: '#111720',
    borderWidth: 1,
    borderColor: '#2A3948',
    borderRadius: 12,
    padding: 14,
    fontSize: 16,
    color: '#F2F6F7',
  },
  createInputMultiline: {
    minHeight: 100,
    textAlignVertical: 'top',
  },
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  stepperButton: {
    width: 48,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  stepperValue: {
    fontSize: 20,
    fontWeight: '600',
    fontVariant: ['tabular-nums'],
    color: '#F2F6F7',
    minWidth: 40,
    textAlign: 'center',
  },
  createSection: {
    marginTop: 8,
  },
  createSectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  createSectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#F2F6F7',
  },
  createSectionCount: {
    fontSize: 14,
    color: '#A9BAC4',
  },
  foodSearchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#111720',
    borderWidth: 1,
    borderColor: '#2A3948',
    borderRadius: 12,
    paddingHorizontal: 12,
    marginBottom: 12,
  },
  foodSearchInput: {
    flex: 1,
    paddingVertical: 12,
    fontSize: 16,
    color: '#F2F6F7',
  },
  foodSearchLoading: {
    marginLeft: 8,
  },
  foodResults: {
    maxHeight: 300,
    backgroundColor: '#111720',
    borderWidth: 1,
    borderColor: '#2A3948',
    borderRadius: 12,
    marginBottom: 16,
  },
  foodResultItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#2A3948',
  },
  foodResultItemSelected: {
    backgroundColor: colors.primaryTint,
  },
  foodResultInfo: {
    flex: 1,
    marginRight: 12,
  },
  foodResultName: {
    fontSize: 15,
    fontWeight: '500',
    color: '#F2F6F7',
  },
  foodResultMacros: {
    fontSize: 12,
    color: '#C2D0D8',
    marginTop: 2,
  },
  foodResultCheckbox: {
    padding: 4,
  },
  addSelectedButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 14,
    backgroundColor: '#111720',
    borderTopWidth: 1,
    borderTopColor: '#2A3948',
  },
  addSelectedButtonText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#C2D0D8',
  },
  addedIngredientsList: {
    marginTop: 16,
  },
  addedIngredientsTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#F2F6F7',
    marginBottom: 12,
  },
  ingredientCard: {
    backgroundColor: '#111720',
    borderWidth: 1,
    borderColor: '#2A3948',
    borderRadius: 12,
    padding: 12,
    marginBottom: 10,
  },
  ingredientCardRow1: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  ingredientCardName: {
    flex: 1,
  },
  ingredientCardFoodName: {
    fontSize: 15,
    fontWeight: '500',
    color: '#F2F6F7',
  },
  ingredientCardDelete: {
    padding: 4,
  },
  ingredientCardRow2: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 8,
  },
  ingredientCardMacros: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  ingredientCardMacro: {
    fontSize: 12,
    fontWeight: '600',
    fontVariant: ['tabular-nums'],
    color: '#F2F6F7',
  },
  // Ingredient card per-macro colors
  ingredientCardMacroCalories: {
    fontSize: 12,
    fontWeight: '600',
    fontVariant: ['tabular-nums'],
    color: '#FFB020',
  },
  ingredientCardMacroProtein: {
    fontSize: 12,
    fontWeight: '600',
    fontVariant: ['tabular-nums'],
    color: '#6BA8FF',
  },
  ingredientCardMacroCarbs: {
    fontSize: 12,
    fontWeight: '600',
    fontVariant: ['tabular-nums'],
    color: '#57E08A',
  },
  ingredientCardMacroFat: {
    fontSize: 12,
    fontWeight: '600',
    fontVariant: ['tabular-nums'],
    color: '#FFB020',
  },
  ingredientCardQuantity: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  ingredientQtyButton: {
    width: 48,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.border,
  },
  ingredientQtyInput: {
    width: 60,
    height: 36,
    backgroundColor: '#111720',
    borderWidth: 1,
    borderColor: '#2A3948',
    borderRadius: 8,
    paddingHorizontal: 8,
    fontSize: 15,
    fontWeight: '600',
    fontVariant: ['tabular-nums'],
    color: '#F2F6F7',
    textAlign: 'center',
  },
  ingredientQtyUnit: {
    fontSize: 15,
    fontWeight: '500',
    color: '#A9BAC4',
  },
  createPreview: {
    marginTop: 20,
    padding: 16,
    backgroundColor: '#111720',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#2A3948',
  },
  createPreviewLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#C2D0D8',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 10,
  },
  createPreviewMacros: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 16,
    marginBottom: 16,
  },
  createPreviewMacro: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  createPreviewValue: {
    fontSize: 18,
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
    color: '#F2F6F7',
  },
  // Create preview per-macro colors
  createPreviewValueCalories: {
    fontSize: 18,
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
    color: '#FFB020',
  },
  createPreviewValueProtein: {
    fontSize: 18,
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
    color: '#6BA8FF',
  },
  createPreviewValueCarbs: {
    fontSize: 18,
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
    color: '#57E08A',
  },
  createPreviewValueFat: {
    fontSize: 18,
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
    color: '#FFB020',
  },
  createPreviewUnit: {
    fontSize: 13,
    color: '#C2D0D8',
    marginTop: 2,
  },
  footerActionButtonSecondary: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 1,
    backgroundColor: '#111720',
    borderColor: '#2A3948',
  },
  footerActionButtonTextSecondary: {
    fontSize: 16,
    fontWeight: '600',
    color: '#F2F6F7',
  },
  // Section header for saved recipes
  sectionHeader: {
    minHeight: 56,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 8,
    marginBottom: 12,
  },
  sectionHeaderCopy: {
    flex: 1,
    minWidth: 0,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  sectionSupporting: {
    marginTop: 2,
    fontSize: 12,
    color: colors.textMuted,
  },
  addCustomButton: {
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: colors.surface,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.border,
  },
  addCustomButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  // Premade recipe item (in modal)
  premadeRecipeItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#111720',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    marginHorizontal: 16,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
    borderWidth: 1,
    borderColor: '#2A3948',
  },
  premadeRecipeContent: {
    flex: 1,
    marginRight: 12,
  },
  premadeRecipeHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  premadeRecipeName: {
    fontSize: 17,
    fontWeight: '600',
    color: '#F2F6F7',
    flex: 1,
  },
  premadeRecipeServings: {
    fontSize: 13,
    fontVariant: ['tabular-nums'],
    color: '#C2D0D8',
    backgroundColor: '#2A3948',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  premadeRecipeDescription: {
    fontSize: 14,
    color: '#C2D0D8',
    marginBottom: 10,
    lineHeight: 20,
  },
  premadeRecipeMacros: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    gap: 8,
  },
  premadeMacroItem: {
    alignItems: 'center',
    flex: 1,
  },
  premadeMacroValue: {
    fontSize: 15,
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
    color: '#F2F6F7',
  },
  // Premade macro per-macro colors
  premadeMacroValueCalories: {
    fontSize: 15,
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
    color: '#FFB020',
  },
  premadeMacroValueProtein: {
    fontSize: 15,
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
    color: '#6BA8FF',
  },
  premadeMacroValueCarbs: {
    fontSize: 15,
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
    color: '#57E08A',
  },
  premadeMacroValueFat: {
    fontSize: 15,
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
    color: '#FFB020',
  },
  premadeMacroLabel: {
    fontSize: 10,
    color: '#C2D0D8',
    marginTop: 2,
  },
  premadeSaveButton: {
    width: 48,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.border,
  },
});