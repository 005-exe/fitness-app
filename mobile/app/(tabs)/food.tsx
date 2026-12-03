import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Keyboard,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import type { PressableProps, StyleProp, ViewStyle } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from 'expo-router';
import { foodApi } from '../../src/services/api';
import type { Food, DailySummary, FoodLog } from '../../src/types';
import { today } from '../../src/utils/date';
import { useBreakpoint } from '../../src/design/useBreakpoint';
import { colors } from '../../src/design/tokens';

type SelectionMode = 'none' | 'deleteLogs' | 'logFoods';

type PressablePanelProps = Omit<PressableProps, 'style' | 'children'> & {
  style?: StyleProp<ViewStyle>;
  children: React.ReactNode;
  hoverEnabled?: boolean;
};

function PressablePanel({
  style,
  children,
  hoverEnabled = true,
  onHoverIn,
  onHoverOut,
  onFocus,
  onBlur,
  android_ripple,
  ...props
}: PressablePanelProps) {
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);

  return (
    <Pressable
      {...props}
      android_ripple={android_ripple ?? { color: colors.gridLine }}
      onHoverIn={(event) => {
        setHovered(true);
        onHoverIn?.(event);
      }}
      onHoverOut={(event) => {
        setHovered(false);
        onHoverOut?.(event);
      }}
      onFocus={(event) => {
        setFocused(true);
        onFocus?.(event);
      }}
      onBlur={(event) => {
        setFocused(false);
        onBlur?.(event);
      }}
      style={({ pressed }) => [
        style,
        hovered && hoverEnabled && styles.interactiveHover,
        focused && styles.interactiveFocus,
        pressed && styles.interactivePressed,
        props.disabled && styles.interactiveDisabled,
      ]}
    >
      {children}
    </Pressable>
  );
}

const mealOrder: FoodLog['meal_type'][] = ['breakfast', 'lunch', 'dinner', 'snack'];

const formatMacro = (value?: number) => {
  const numericValue = Number(value ?? 0);
  return numericValue.toFixed(1).replace(/\.0$/, '');
};

export default function FoodScreen() {
  // --- Data state ---
  const [foods, setFoods] = useState<Food[]>([]);
  const [summary, setSummary] = useState<DailySummary | null>(null);
  const [logs, setLogs] = useState<FoodLog[]>([]);
  const [loading, setLoading] = useState(true);

  // --- UI state ---
  const [searchQuery, setSearchQuery] = useState('');
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedFood, setSelectedFood] = useState<Food | null>(null);
  const [quantity, setQuantity] = useState(100);

  // --- Multi-select state (mutually exclusive) ---
  const [selectionMode, setSelectionMode] = useState<SelectionMode>('none');
  const [selectedLogIds, setSelectedLogIds] = useState<Set<number>>(new Set());
  const [selectedFoodIds, setSelectedFoodIds] = useState<Set<number>>(new Set());

  const selectingLogs = selectionMode === 'deleteLogs';
  const selectingFoods = selectionMode === 'logFoods';

  const todayStr = today();
  const { isDesktop, contentWidth, pageGutter } = useBreakpoint();
  const useFoodGrid = isDesktop && contentWidth >= 1200;

  // --- Data fetching ---
  const fetchAll = useCallback(async () => {
    setLoading(true);
    try {
      const [summaryRes, foodsRes, logsRes] = await Promise.all([
        foodApi.getDailySummary(todayStr),
        foodApi.list(),
        foodApi.getDailyLogs(todayStr),
      ]);
      setSummary(summaryRes);
      setFoods(foodsRes);
      setLogs(logsRes);
    } catch (e) {
      console.error('Failed to load food data:', e);
    } finally {
      setLoading(false);
    }
  }, [todayStr]);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  // Refresh data whenever Food tab comes into focus (e.g., after logging from Recipes tab)
  useFocusEffect(
    useCallback(() => {
      fetchAll();
      return () => {
        clearSelection();
      };
    }, [fetchAll])
  );

  const handleLogFood = async () => {
    if (!selectedFood) return;
    Keyboard.dismiss();
    try {
      await foodApi.log({
        food_id: selectedFood.id,
        quantity_grams: quantity,
        meal_type: 'breakfast',
        date: todayStr,
      });
      setModalVisible(false);
      setQuantity(100);
      const [freshSummary, freshLogs] = await Promise.all([
        foodApi.getDailySummary(todayStr),
        foodApi.getDailyLogs(todayStr),
      ]);
      setSummary(freshSummary);
      setLogs(freshLogs);
      alert('Meal logged');
    } catch (e) {
      console.error('Failed to log food:', e);
      alert('Failed to log food. Please try again.');
    }
  };

  const handleDeleteLog = async (logId: number) => {
    Alert.alert(
      'Delete food log?',
      "This will remove the entry from today's log.",
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await foodApi.deleteLog(logId);
              const [freshSummary, freshLogs] = await Promise.all([
                foodApi.getDailySummary(todayStr),
                foodApi.getDailyLogs(todayStr),
              ]);
              setSummary(freshSummary);
              setLogs(freshLogs);
            } catch (e) {
              console.error('Failed to delete food log:', e);
              alert('Failed to delete. Please try again.');
            }
          },
        },
      ]
    );
  };

  const openModal = (food: Food) => {
    setSelectedFood(food);
    setQuantity(100);
    setModalVisible(true);
  };

  const filteredFoods = foods.filter((food) =>
    food.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Multi-select handlers (mutually exclusive)
  const toggleLogSelection = (logId: number) => {
    setSelectedLogIds((prev) => {
      const next = new Set(prev);
      if (next.has(logId)) next.delete(logId);
      else next.add(logId);
      return next;
    });
  };

  const toggleFoodSelection = (foodId: number) => {
    setSelectedFoodIds((prev) => {
      const next = new Set(prev);
      if (next.has(foodId)) next.delete(foodId);
      else next.add(foodId);
      return next;
    });
  };

  const startLogSelection = (logId: number) => {
    if (selectionMode === 'logFoods') return;
    setSelectionMode('deleteLogs');
    setSelectedLogIds(new Set([logId]));
  };

  const startFoodSelection = (foodId: number) => {
    if (selectionMode === 'deleteLogs') return;
    setSelectionMode('logFoods');
    setSelectedFoodIds(new Set([foodId]));
  };

  const clearSelection = () => {
    setSelectionMode('none');
    setSelectedLogIds(new Set());
    setSelectedFoodIds(new Set());
  };

  const handleDeleteSelectedLogs = async () => {
    if (!selectedLogIds.size) return;
    try {
      for (const id of selectedLogIds) {
        await foodApi.deleteLog(id);
      }
      clearSelection();
      fetchAll();
      alert(`Deleted ${selectedLogIds.size} log${selectedLogIds.size > 1 ? 's' : ''}`);
    } catch (e) {
      console.error('Failed to delete logs:', e);
      alert('Failed to delete logs. Please try again.');
    }
  };

  const handleLogSelectedFoods = async () => {
    if (!selectedFoodIds.size) return;
    try {
      for (const id of selectedFoodIds) {
        await foodApi.log({ food_id: id, quantity_grams: 100, meal_type: 'breakfast', date: todayStr });
      }
      clearSelection();
      fetchAll();
      alert('Meal logged');
    } catch (e) {
      console.error('Failed to log foods:', e);
      alert('Failed to log foods. Please try again.');
    }
  };

  const renderMacroFigure = (
    label: string,
    value: string | number,
    unit: string,
    color: string,
    large = false
  ) => (
    <View style={styles.macroFigure}>
      <Text
        numberOfLines={1}
        style={[styles.macroFigureValue, large && styles.macroFigureValueLarge, { color }]}
      >
        {value}
        <Text style={styles.macroFigureUnit}>{unit}</Text>
      </Text>
      <Text numberOfLines={1} style={styles.macroFigureLabel}>{label}</Text>
    </View>
  );

  const renderFoodItem = ({ item }: { item: Food }) => {
    const isSelected = selectingFoods && selectedFoodIds.has(item.id);
    return (
      <PressablePanel
        accessibilityRole="button"
        accessibilityLabel={`${item.name}, ${Math.round(item.calories_per_100g)} calories per 100 grams`}
        style={[
          styles.foodRow,
          useFoodGrid && styles.foodRowGrid,
          isSelected && styles.rowSelected,
        ]}
        onPress={() => selectingFoods ? toggleFoodSelection(item.id) : openModal(item)}
        onLongPress={() => selectionMode === 'none' && startFoodSelection(item.id)}
      >
        <View style={styles.foodRowHeader}>
          {selectingFoods && (
            <Ionicons
              name={isSelected ? 'checkmark-circle' : 'ellipse-outline'}
              size={24}
              color={isSelected ? colors.primary : colors.textMuted}
              style={styles.selectionCheckbox}
            />
          )}
          <View style={styles.foodInfo}>
            <Text style={styles.foodName} numberOfLines={2}>{item.name}</Text>
            {item.category && <Text style={styles.foodCategory}>{item.category}</Text>}
          </View>
          {!selectingFoods && (
            <View style={styles.rowActionIcon}>
              <Ionicons name="add" size={22} color={colors.primary} />
            </View>
          )}
        </View>
        <View style={styles.macroFiguresRow}>
          {renderMacroFigure('Calories', Math.round(item.calories_per_100g), ' kcal', colors.accent)}
          {renderMacroFigure('Protein', formatMacro(item.protein_per_100g), ' g', colors.restDay)}
          {renderMacroFigure('Carbs', formatMacro(item.carbs_per_100g), ' g', colors.primaryCompleted)}
          {renderMacroFigure('Fat', formatMacro(item.fat_per_100g), ' g', colors.accent)}
        </View>
      </PressablePanel>
    );
  };

  const renderLogItem = ({ item }: { item: FoodLog }) => {
    const isSelected = selectingLogs && selectedLogIds.has(item.id);
    return (
      <PressablePanel
        accessibilityRole="button"
        style={[styles.logRow, isSelected && styles.rowSelected]}
        onPress={() => selectingLogs ? toggleLogSelection(item.id) : handleDeleteLog(item.id)}
        onLongPress={() => selectionMode === 'none' && startLogSelection(item.id)}
      >
        <View style={styles.logRowHeader}>
          {selectingLogs && (
            <Ionicons
              name={isSelected ? 'checkmark-circle' : 'ellipse-outline'}
              size={24}
              color={isSelected ? colors.primary : colors.textMuted}
              style={styles.selectionCheckbox}
            />
          )}
          <View style={styles.logInfo}>
            <Text style={styles.logName} numberOfLines={2}>{item.food_name || 'Logged Food'}</Text>
            <Text style={styles.logQuantity}>{formatMacro(item.quantity_grams)} g</Text>
          </View>
          {!selectingLogs && (
            <View style={styles.rowActionIcon}>
              <Ionicons name="trash-outline" size={20} color={colors.textMuted} />
            </View>
          )}
        </View>
        <View style={styles.macroFiguresRow}>
          {renderMacroFigure('Calories', Math.round(item.calories ?? 0), ' kcal', colors.accent)}
          {renderMacroFigure('Protein', formatMacro(item.protein), ' g', colors.restDay)}
          {renderMacroFigure('Carbs', formatMacro(item.carbs), ' g', colors.primaryCompleted)}
          {renderMacroFigure('Fat', formatMacro(item.fat), ' g', colors.accent)}
        </View>
      </PressablePanel>
    );
  };

  const renderModal = () => {
    if (!selectedFood) return null;

    return (
      <Modal visible={modalVisible} animationType="slide" transparent onRequestClose={() => setModalVisible(false)}>
        <Pressable
          accessibilityLabel="Close food logging sheet"
          onPress={() => setModalVisible(false)}
          style={styles.modalOverlay}
        />
        <View style={[styles.modalContainer, isDesktop && styles.modalContainerDesktop]}>
          <View style={[styles.modalContentWrapper, isDesktop && styles.modalContentDesktop]}>
            <View style={styles.modalHeader}>
              <View style={styles.modalHeading}>
                <Text style={styles.modalTitle}>Log {selectedFood.name}</Text>
                <Text style={styles.modalSubtitle}>Breakfast · today</Text>
              </View>
              <PressablePanel
                accessibilityRole="button"
                accessibilityLabel="Close"
                style={styles.iconButton}
                onPress={() => setModalVisible(false)}
              >
                <Ionicons name="close" size={24} color={colors.textSecondary} />
              </PressablePanel>
            </View>

            <ScrollView
              style={styles.modalContent}
              contentContainerStyle={styles.modalContentInner}
              keyboardShouldPersistTaps="handled"
            >
              <View style={styles.modalSection}>
                <Text style={styles.modalLabel}>Quantity</Text>
                <View style={styles.quantityInputWrap}>
                  <TextInput
                    style={styles.modalInput}
                    value={String(quantity)}
                    onChangeText={(text) => setQuantity(Math.max(1, parseInt(text) || 1))}
                    keyboardType="numeric"
                    placeholder="100"
                    placeholderTextColor={colors.textMuted}
                    selectionColor={colors.primary}
                    autoFocus
                  />
                  <Text style={styles.quantityInputUnit}>grams</Text>
                </View>
              </View>

              <View style={styles.modalSection}>
                <Text style={styles.modalLabel}>Nutrition preview · {quantity} g</Text>
                <View style={styles.previewPanel}>
                  <View style={styles.previewMacroRow}>
                    {renderMacroFigure('Calories', Math.round((selectedFood.calories_per_100g * quantity) / 100), ' kcal', colors.accent, isDesktop)}
                    {renderMacroFigure('Protein', ((selectedFood.protein_per_100g * quantity) / 100).toFixed(1), ' g', colors.restDay, isDesktop)}
                    {renderMacroFigure('Carbs', ((selectedFood.carbs_per_100g * quantity) / 100).toFixed(1), ' g', colors.primaryCompleted, isDesktop)}
                    {renderMacroFigure('Fat', ((selectedFood.fat_per_100g * quantity) / 100).toFixed(1), ' g', colors.accent, isDesktop)}
                  </View>
                </View>
              </View>
            </ScrollView>

            <View style={styles.modalFooter}>
              <PressablePanel hoverEnabled={false} style={styles.primaryButton} onPress={handleLogFood}>
                <Ionicons name="add" size={20} color={colors.ground} />
                <Text style={styles.primaryButtonText}>Log food</Text>
              </PressablePanel>
            </View>
          </View>
        </View>
      </Modal>
    );
  };

  const renderSearchBar = () => (
    <View style={styles.searchBar}>
      <Ionicons name="search" size={20} color={colors.textMuted} />
      <TextInput
        style={styles.searchInput}
        placeholder="Search the food library"
        value={searchQuery}
        onChangeText={setSearchQuery}
        placeholderTextColor={colors.textMuted}
        selectionColor={colors.primary}
        returnKeyType="search"
      />
      {searchQuery.length > 0 && (
        <PressablePanel
          accessibilityRole="button"
          accessibilityLabel="Clear food search"
          style={styles.searchClearButton}
          onPress={() => setSearchQuery('')}
        >
          <Ionicons name="close" size={19} color={colors.textSecondary} />
        </PressablePanel>
      )}
    </View>
  );

  const renderLoggedToday = () => (
    <View style={[styles.logsSection, isDesktop && styles.logsSectionDesktop]}>
      <View style={styles.sectionHeader}>
        <View>
          <Text style={styles.sectionTitle}>Today&apos;s log</Text>
          <Text style={styles.sectionSupporting}>Tap an entry to remove · hold to select</Text>
        </View>
        <Text style={[styles.sectionCount, selectingLogs && styles.sectionCountActive]}>
          {selectingLogs ? `${selectedLogIds.size} selected` : `${logs.length} ${logs.length === 1 ? 'entry' : 'entries'}`}
        </Text>
      </View>
      {logs.length === 0 ? (
        <View style={styles.emptyLogsState}>
          <Ionicons name="restaurant-outline" size={28} color={colors.textMuted} />
          <Text style={styles.emptyLogsTitle}>Nothing logged yet</Text>
          <Text style={styles.emptyLogsText}>Add a food below to start today&apos;s log.</Text>
        </View>
      ) : (
        <View style={styles.mealSections}>
          {mealOrder.map((meal) => {
            const mealLogs = logs.filter((log) => log.meal_type === meal);
            if (mealLogs.length === 0) return null;
            const mealCalories = mealLogs.reduce((total, log) => total + Number(log.calories ?? 0), 0);
            return (
              <View key={meal} style={styles.mealSection}>
                <View style={styles.mealHeader}>
                  <Text style={styles.mealTitle}>{meal}</Text>
                  <Text style={styles.mealTotal}>{Math.round(mealCalories)} kcal</Text>
                </View>
                <View style={styles.mealLogs}>
                  {mealLogs.map((log) => (
                    <React.Fragment key={log.id}>{renderLogItem({ item: log })}</React.Fragment>
                  ))}
                </View>
              </View>
            );
          })}
        </View>
      )}
    </View>
  );

  const renderDailyTotals = () => {
    if (!summary) return null;
    const calorieDifference = Math.round(summary.goals.calories - summary.calories);
    return (
      <View style={styles.totalsCard}>
        <View style={styles.totalsHeader}>
          <Text style={styles.sectionTitle}>Daily intake</Text>
          <Text style={styles.totalsDate}>Today</Text>
        </View>
        <View style={styles.calorieSummary}>
          <View style={styles.caloriePrimary}>
            <Text style={styles.totalsValue}>{Math.round(summary.calories)}</Text>
            <Text style={styles.totalsUnit}>/ {Math.round(summary.goals.calories)} kcal</Text>
          </View>
          <View style={styles.calorieBalance}>
            <Text style={[styles.calorieBalanceValue, calorieDifference < 0 && styles.calorieBalanceOver]}>
              {Math.abs(calorieDifference)}
            </Text>
            <Text style={styles.calorieBalanceLabel}>
              {calorieDifference < 0 ? 'kcal over' : 'kcal left'}
            </Text>
          </View>
        </View>
        <View style={styles.totalsMacroRow}>
          {([
            ['Protein', summary.protein, summary.goals.protein, colors.restDay],
            ['Carbs', summary.carbs, summary.goals.carbs, colors.primaryCompleted],
            ['Fat', summary.fat, summary.goals.fat, colors.accent],
          ] as const).map(([label, value, goal, color]) => (
            <View key={label} style={styles.totalsMacroItem}>
              <Text style={styles.totalsMacroLabel}>{label}</Text>
              <Text style={[styles.totalsMacroValue, { color }]}>
                {formatMacro(value)}<Text style={styles.totalsMacroUnit}> g</Text>
              </Text>
              <Text style={styles.totalsMacroGoal}>of {formatMacro(goal)} g</Text>
            </View>
          ))}
        </View>
      </View>
    );
  };

  const renderPageHeader = () => (
    <View style={[styles.pageHeader, isDesktop && styles.pageHeaderDesktop]}>
      <Text style={styles.pageTitle}>Food log</Text>
      <Text style={styles.pageSubtitle}>Search, portion, and log today&apos;s nutrition.</Text>
    </View>
  );

  const renderListHeader = () => (
    <View style={styles.listHeader}>
      {!isDesktop && renderDailyTotals()}
      {renderSearchBar()}
      {!isDesktop && renderLoggedToday()}
      <View style={styles.libraryHeader}>
        <View>
          <Text style={styles.sectionTitle}>Food library</Text>
          <Text style={styles.sectionSupporting}>Nutrition per 100 g · hold to multi-select</Text>
        </View>
        <Text style={[styles.sectionCount, selectingFoods && styles.sectionCountActive]}>
          {selectingFoods ? `${selectedFoodIds.size} selected` : `${filteredFoods.length} foods`}
        </Text>
      </View>
    </View>
  );

  const foodList = (
    <FlatList
      key={useFoodGrid ? 'food-grid' : 'food-list'}
      data={filteredFoods}
      keyExtractor={(item) => String(item.id)}
      renderItem={renderFoodItem}
      numColumns={useFoodGrid ? 2 : 1}
      columnWrapperStyle={useFoodGrid ? styles.foodGridRow : undefined}
      contentContainerStyle={[styles.listContent, isDesktop && styles.listContentDesktop]}
      ListHeaderComponent={renderListHeader}
      ItemSeparatorComponent={() => <View style={styles.listSeparator} />}
      keyboardShouldPersistTaps="handled"
      ListEmptyComponent={
        <View style={styles.emptyState}>
          <Ionicons name="search" size={36} color={colors.textMuted} />
          <Text style={styles.emptyTitle}>{searchQuery ? 'No matching foods' : 'No foods available'}</Text>
          <Text style={styles.emptyText}>
            {searchQuery ? 'Try a broader food name.' : 'Your food library will appear here.'}
          </Text>
        </View>
      }
    />
  );

  const renderLoadingSkeleton = () => (
    <View style={[styles.contentFrame, { maxWidth: contentWidth, paddingHorizontal: isDesktop ? pageGutter : 0 }]}>
      {renderPageHeader()}
      <View style={[styles.skeletonContainer, isDesktop && styles.skeletonContainerDesktop]}>
        <ActivityIndicator color={colors.primary} size="small" />
        <View style={styles.skeletonSummary} />
        {[0, 1, 2, 3].map((item) => <View key={item} style={styles.skeletonFoodRow} />)}
      </View>
    </View>
  );

  return (
    <SafeAreaView edges={['top']} style={styles.container}>
      {loading ? (
        renderLoadingSkeleton()
      ) : (
        <>
          <View style={[styles.contentFrame, { maxWidth: contentWidth, paddingHorizontal: isDesktop ? pageGutter : 0 }]}>
            {renderPageHeader()}
            {isDesktop ? (
              <View style={styles.desktopColumns}>
                <View style={styles.desktopMain}>{foodList}</View>
                <View style={styles.desktopSide}>
                  <ScrollView contentContainerStyle={styles.sideScrollContent} showsVerticalScrollIndicator={false}>
                    {renderDailyTotals()}
                    {renderLoggedToday()}
                  </ScrollView>
                </View>
              </View>
            ) : (
              foodList
            )}
          </View>

          {renderModal()}

          {selectionMode !== 'none' && (
            <View style={styles.selectionActionBar}>
              <View style={styles.selectionActionContent}>
                <Text style={styles.selectionActionStatus}>
                  {selectionMode === 'deleteLogs'
                    ? `${selectedLogIds.size} log ${selectedLogIds.size === 1 ? 'entry' : 'entries'} selected`
                    : `${selectedFoodIds.size} ${selectedFoodIds.size === 1 ? 'food' : 'foods'} selected`}
                </Text>
                <View style={styles.selectionActionButtons}>
                  <PressablePanel style={styles.secondaryButton} onPress={clearSelection}>
                    <Text style={styles.secondaryButtonText}>Cancel</Text>
                  </PressablePanel>
                  {selectionMode === 'deleteLogs' ? (
                    <PressablePanel style={styles.destructiveButton} onPress={handleDeleteSelectedLogs}>
                      <Ionicons name="trash-outline" size={18} color={colors.textPrimary} />
                      <Text style={styles.destructiveButtonText}>Delete selected</Text>
                    </PressablePanel>
                  ) : (
                    <PressablePanel hoverEnabled={false} style={styles.primaryButtonCompact} onPress={handleLogSelectedFoods}>
                      <Ionicons name="add" size={18} color={colors.ground} />
                      <Text style={styles.primaryButtonText}>Log selected</Text>
                    </PressablePanel>
                  )}
                </View>
              </View>
            </View>
          )}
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
  pageHeader: {
    paddingHorizontal: 16,
    paddingTop: 20,
    paddingBottom: 20,
  },
  pageHeaderDesktop: {
    paddingHorizontal: 0,
    paddingTop: 24,
    paddingBottom: 24,
  },
  pageTitle: {
    fontSize: 30,
    lineHeight: 36,
    fontWeight: '700',
    color: colors.textPrimary,
    letterSpacing: -0.6,
  },
  pageSubtitle: {
    marginTop: 4,
    fontSize: 15,
    lineHeight: 21,
    fontWeight: '400',
    color: colors.textMuted,
  },
  desktopColumns: {
    flex: 1,
    flexDirection: 'row',
    gap: 24,
  },
  desktopMain: {
    flex: 1,
    minWidth: 0,
  },
  desktopSide: {
    width: 372,
    flexShrink: 0,
  },
  sideScrollContent: {
    gap: 24,
    paddingBottom: 120,
  },
  listHeader: {
    gap: 24,
    paddingBottom: 16,
  },
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 128,
  },
  listContentDesktop: {
    paddingHorizontal: 0,
  },
  listSeparator: {
    height: 12,
  },
  foodGridRow: {
    gap: 16,
  },
  sectionHeader: {
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  sectionTitle: {
    fontSize: 17,
    lineHeight: 23,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  sectionSupporting: {
    marginTop: 2,
    fontSize: 12,
    lineHeight: 17,
    fontWeight: '400',
    color: colors.textMuted,
  },
  sectionCount: {
    flexShrink: 0,
    fontSize: 12,
    lineHeight: 18,
    fontWeight: '600',
    fontVariant: ['tabular-nums'],
    color: colors.textSecondary,
  },
  sectionCountActive: {
    color: colors.primary,
  },
  totalsCard: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    padding: 16,
  },
  totalsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  totalsDate: {
    fontSize: 12,
    fontWeight: '500',
    color: colors.textMuted,
  },
  calorieSummary: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    gap: 16,
    paddingVertical: 20,
  },
  caloriePrimary: {
    flexDirection: 'row',
    alignItems: 'baseline',
    flexWrap: 'wrap',
    flexShrink: 1,
    gap: 8,
  },
  totalsValue: {
    fontSize: 40,
    lineHeight: 46,
    fontWeight: '700',
    letterSpacing: -1,
    fontVariant: ['tabular-nums'],
    color: colors.textPrimary,
  },
  totalsUnit: {
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '400',
    fontVariant: ['tabular-nums'],
    color: colors.textSecondary,
  },
  calorieBalance: {
    alignItems: 'flex-end',
    paddingBottom: 3,
  },
  calorieBalanceValue: {
    fontSize: 20,
    lineHeight: 24,
    fontWeight: '600',
    fontVariant: ['tabular-nums'],
    color: colors.primary,
  },
  calorieBalanceOver: {
    color: colors.accent,
  },
  calorieBalanceLabel: {
    marginTop: 2,
    fontSize: 11,
    fontWeight: '500',
    color: colors.textMuted,
  },
  totalsMacroRow: {
    flexDirection: 'row',
    borderTopWidth: 1,
    borderTopColor: colors.gridLine,
    paddingTop: 16,
    gap: 12,
  },
  totalsMacroItem: {
    flex: 1,
    minWidth: 0,
  },
  totalsMacroLabel: {
    fontSize: 11,
    lineHeight: 15,
    fontWeight: '600',
    color: colors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
  totalsMacroValue: {
    marginTop: 5,
    fontSize: 20,
    lineHeight: 25,
    fontWeight: '600',
    fontVariant: ['tabular-nums'],
  },
  totalsMacroUnit: {
    fontSize: 12,
    fontWeight: '500',
    color: colors.textSecondary,
  },
  totalsMacroGoal: {
    marginTop: 2,
    fontSize: 11,
    lineHeight: 15,
    fontWeight: '400',
    fontVariant: ['tabular-nums'],
    color: colors.textMuted,
  },
  searchBar: {
    minHeight: 52,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    paddingLeft: 16,
    paddingRight: 2,
  },
  searchInput: {
    flex: 1,
    minWidth: 0,
    height: 50,
    paddingVertical: 0,
    fontSize: 16,
    fontWeight: '400',
    color: colors.textPrimary,
  },
  searchClearButton: {
    width: 48,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.surface,
    borderRadius: 8,
  },
  libraryHeader: {
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  foodRow: {
    minWidth: 0,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    padding: 16,
  },
  foodRowGrid: {
    flex: 1,
  },
  foodRowHeader: {
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  foodInfo: {
    flex: 1,
    minWidth: 0,
  },
  foodName: {
    fontSize: 16,
    lineHeight: 22,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  foodCategory: {
    marginTop: 3,
    fontSize: 12,
    lineHeight: 17,
    fontWeight: '400',
    color: colors.textMuted,
    textTransform: 'capitalize',
  },
  rowActionIcon: {
    width: 40,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  macroFiguresRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    borderTopWidth: 1,
    borderTopColor: colors.gridLine,
    marginTop: 12,
    paddingTop: 12,
  },
  macroFigure: {
    flex: 1,
    minWidth: 0,
    alignItems: 'flex-start',
  },
  macroFigureValue: {
    fontSize: 14,
    lineHeight: 19,
    fontWeight: '600',
    fontVariant: ['tabular-nums'],
  },
  macroFigureValueLarge: {
    fontSize: 18,
    lineHeight: 24,
    fontWeight: '700',
  },
  macroFigureUnit: {
    fontSize: 10,
    fontWeight: '500',
    color: colors.textSecondary,
  },
  macroFigureLabel: {
    marginTop: 3,
    fontSize: 10,
    lineHeight: 14,
    fontWeight: '500',
    color: colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
  selectionCheckbox: {
    width: 28,
    marginLeft: -4,
  },
  rowSelected: {
    backgroundColor: colors.primaryTint,
    borderColor: colors.primary,
  },
  logsSection: {
    gap: 12,
  },
  logsSectionDesktop: {
    marginHorizontal: 0,
  },
  mealSections: {
    gap: 24,
  },
  mealSection: {
    gap: 8,
  },
  mealHeader: {
    minHeight: 32,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  mealTitle: {
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '600',
    color: colors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.7,
  },
  mealTotal: {
    fontSize: 12,
    lineHeight: 18,
    fontWeight: '600',
    fontVariant: ['tabular-nums'],
    color: colors.accent,
  },
  mealLogs: {
    gap: 8,
  },
  logRow: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    padding: 12,
  },
  logRowHeader: {
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  logInfo: {
    flex: 1,
    minWidth: 0,
  },
  logName: {
    fontSize: 15,
    lineHeight: 20,
    fontWeight: '500',
    color: colors.textPrimary,
  },
  logQuantity: {
    marginTop: 3,
    fontSize: 12,
    lineHeight: 17,
    fontWeight: '400',
    fontVariant: ['tabular-nums'],
    color: colors.textMuted,
  },
  emptyLogsState: {
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingVertical: 24,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    backgroundColor: colors.surface,
  },
  emptyLogsTitle: {
    marginTop: 8,
    fontSize: 15,
    lineHeight: 21,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  emptyLogsText: {
    marginTop: 4,
    fontSize: 13,
    lineHeight: 19,
    fontWeight: '400',
    color: colors.textMuted,
    textAlign: 'center',
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
    paddingVertical: 48,
  },
  emptyTitle: {
    marginTop: 12,
    fontSize: 17,
    lineHeight: 23,
    fontWeight: '600',
    color: colors.textPrimary,
    textAlign: 'center',
  },
  emptyText: {
    marginTop: 4,
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '400',
    color: colors.textMuted,
    textAlign: 'center',
  },
  skeletonContainer: {
    paddingHorizontal: 16,
    gap: 12,
  },
  skeletonContainerDesktop: {
    paddingHorizontal: 0,
  },
  skeletonSummary: {
    height: 196,
    borderRadius: 12,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  skeletonFoodRow: {
    height: 132,
    borderRadius: 10,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  modalOverlay: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.72)',
  },
  modalContainer: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'transparent',
    pointerEvents: 'box-none',
  },
  modalContainerDesktop: {
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  modalContentWrapper: {
    width: '100%',
    maxHeight: '88%',
    backgroundColor: colors.surfaceElevated,
    borderTopLeftRadius: 12,
    borderTopRightRadius: 12,
    borderWidth: 1,
    borderBottomWidth: 0,
    borderColor: colors.border,
    pointerEvents: 'auto',
    overflow: 'hidden',
  },
  modalContentDesktop: {
    width: 560,
    maxWidth: '100%',
    maxHeight: '85%',
    borderRadius: 12,
    borderBottomWidth: 1,
  },
  modalHeader: {
    minHeight: 80,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingLeft: 16,
    paddingRight: 8,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  modalHeading: {
    flex: 1,
    minWidth: 0,
  },
  modalTitle: {
    fontSize: 20,
    lineHeight: 26,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  modalSubtitle: {
    marginTop: 2,
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '400',
    color: colors.textMuted,
  },
  iconButton: {
    width: 48,
    height: 48,
    flexShrink: 0,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    backgroundColor: colors.surfaceElevated,
  },
  modalContent: {
    flexGrow: 0,
  },
  modalContentInner: {
    padding: 16,
  },
  modalSection: {
    marginBottom: 24,
  },
  modalLabel: {
    marginBottom: 8,
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  quantityInputWrap: {
    minHeight: 52,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    paddingRight: 16,
  },
  modalInput: {
    flex: 1,
    minWidth: 0,
    height: 50,
    paddingHorizontal: 16,
    paddingVertical: 0,
    fontSize: 20,
    fontWeight: '600',
    fontVariant: ['tabular-nums'],
    color: colors.textPrimary,
  },
  quantityInputUnit: {
    fontSize: 14,
    fontWeight: '500',
    color: colors.textMuted,
  },
  previewPanel: {
    padding: 16,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
  },
  previewMacroRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
  },
  modalFooter: {
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    backgroundColor: colors.surfaceElevated,
  },
  primaryButton: {
    minHeight: 52,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingHorizontal: 20,
    backgroundColor: colors.primary,
    borderWidth: 1,
    borderColor: colors.primary,
    borderRadius: 8,
  },
  primaryButtonCompact: {
    minHeight: 48,
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingHorizontal: 16,
    backgroundColor: colors.primary,
    borderWidth: 1,
    borderColor: colors.primary,
    borderRadius: 8,
  },
  primaryButtonText: {
    fontSize: 15,
    lineHeight: 20,
    fontWeight: '600',
    color: colors.ground,
  },
  secondaryButton: {
    minHeight: 48,
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
    backgroundColor: colors.surfaceElevated,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
  },
  secondaryButtonText: {
    fontSize: 15,
    lineHeight: 20,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  destructiveButton: {
    minHeight: 48,
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingHorizontal: 16,
    backgroundColor: colors.destructiveTint,
    borderWidth: 1,
    borderColor: colors.destructive,
    borderRadius: 8,
  },
  destructiveButtonText: {
    fontSize: 15,
    lineHeight: 20,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  selectionActionBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: colors.surfaceElevated,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 16,
  },
  selectionActionContent: {
    width: '100%',
    maxWidth: 640,
    alignSelf: 'center',
    gap: 8,
  },
  selectionActionStatus: {
    fontSize: 12,
    lineHeight: 17,
    fontWeight: '500',
    fontVariant: ['tabular-nums'],
    color: colors.textSecondary,
    textAlign: 'center',
  },
  selectionActionButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  interactiveHover: {
    backgroundColor: colors.surfaceHover,
    borderColor: colors.borderStrong,
  },
  interactiveFocus: {
    borderColor: colors.textPrimary,
  },
  interactivePressed: {
    opacity: 0.86,
  },
  interactiveDisabled: {
    opacity: 0.45,
  },
});
