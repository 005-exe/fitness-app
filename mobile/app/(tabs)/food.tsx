import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, FlatList, TextInput, Modal, TouchableOpacity, ScrollView, ActivityIndicator, Keyboard, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from 'expo-router';
import { foodApi } from '../../src/services/api';
import type { Food, DailySummary, FoodLog } from '../../src/types';
import { today } from '../../src/utils/date';
import { useBreakpoint } from '../../src/design/useBreakpoint';

// Selection mode type to enforce mutual exclusivity
type SelectionMode = 'none' | 'deleteLogs' | 'logFoods';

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
      // Refresh summary and logs after logging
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
      'This will remove the entry from today\'s log.',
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

  // --- Render helpers ---
  const renderLoadingSkeleton = () => (
    <View style={styles.skeletonContainer}>
      <View style={styles.searchBarCard}>
        <View style={styles.skeletonInput} />
      </View>
      <View style={styles.listContainer}>
        {[0, 1, 2, 3].map((i) => (
          <View key={i} style={styles.skeletonFoodRow} />
        ))}
      </View>
    </View>
  );

  // Multi-select handlers (mutually exclusive)
  const toggleLogSelection = (logId: number) => {
    setSelectedLogIds(prev => {
      const next = new Set(prev);
      if (next.has(logId)) next.delete(logId);
      else next.add(logId);
      return next;
    });
  };

  const toggleFoodSelection = (foodId: number) => {
    setSelectedFoodIds(prev => {
      const next = new Set(prev);
      if (next.has(foodId)) next.delete(foodId);
      else next.add(foodId);
      return next;
    });
  };

  const startLogSelection = (logId: number) => {
    if (selectionMode === 'logFoods') return; // Block if other mode active
    setSelectionMode('deleteLogs');
    setSelectedLogIds(new Set([logId]));
  };

  const startFoodSelection = (foodId: number) => {
    if (selectionMode === 'deleteLogs') return; // Block if other mode active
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

  const renderFoodItem = ({ item }: { item: Food }) => {
    const isSelected = selectingFoods && selectedFoodIds.has(item.id);
    return (
      <TouchableOpacity
        style={[styles.foodRow, isSelected && styles.foodRowSelected]}
        onPress={() => selectingFoods ? toggleFoodSelection(item.id) : openModal(item)}
        onLongPress={() => selectionMode === 'none' && startFoodSelection(item.id)}
        activeOpacity={0.7}
      >
        {selectingFoods && (
          <View style={styles.selectionCheckbox}>
            <Ionicons name={isSelected ? 'checkmark-circle' : 'ellipse-outline'} size={24} color={isSelected ? '#F2F6F7' : '#A9BAC4'} />
          </View>
        )}
        <View style={styles.foodInfo}>
          <Text style={styles.foodName}>{item.name}</Text>
          {item.category && <Text style={styles.foodCategory}>{item.category}</Text>}
        </View>
        <View style={styles.foodMacros}>
          <Text style={styles.macroItem}>
            <Text style={[styles.macroValue, { color: '#FFB020', fontWeight: '800' }]}>{item.calories_per_100g}</Text>
            <Text style={styles.macroUnit}> kcal</Text>
          </Text>
          <Text style={styles.macroItem}>
            <Text style={[styles.macroValue, { color: '#6BA8FF', fontWeight: '800' }]}>{item.protein_per_100g}</Text>
            <Text style={styles.macroUnit}> g P</Text>
          </Text>
          <Text style={styles.macroItem}>
            <Text style={[styles.macroValue, { color: '#57E08A', fontWeight: '800' }]}>{item.carbs_per_100g}</Text>
            <Text style={styles.macroUnit}> g C</Text>
          </Text>
          <Text style={styles.macroItem}>
            <Text style={[styles.macroValue, { color: '#FFB020', fontWeight: '800' }]}>{item.fat_per_100g}</Text>
            <Text style={styles.macroUnit}> g F</Text>
          </Text>
        </View>
        {!selectingFoods && <Ionicons name="chevron-forward" size={20} color="#A9BAC4" style={styles.chevron} />}
      </TouchableOpacity>
    );
  };

  const renderLogItem = ({ item }: { item: FoodLog }) => {
    const isSelected = selectingLogs && selectedLogIds.has(item.id);
    return (
      <TouchableOpacity
        style={[styles.logRow, isSelected && styles.logRowSelected, isDesktop && styles.logRowStacked]}
        onPress={() => selectingLogs ? toggleLogSelection(item.id) : handleDeleteLog(item.id)}
        onLongPress={() => selectionMode === 'none' && startLogSelection(item.id)}
        activeOpacity={0.7}
      >
        {selectingLogs && (
          <View style={styles.selectionCheckbox}>
            <Ionicons name={isSelected ? 'checkmark-circle' : 'ellipse-outline'} size={24} color={isSelected ? '#F2F6F7' : '#A9BAC4'} />
          </View>
        )}
        <View style={[styles.logInfo, isDesktop && styles.logInfoStacked]}>
          <Text style={styles.logName} numberOfLines={2}>{item.food_name || 'Logged Food'}</Text>
          <Text style={styles.logQuantity}>{item.quantity_grams}g</Text>
        </View>
        <View style={[styles.logMacros, isDesktop && styles.logMacrosStacked]}>
          <Text style={styles.logMacroItem}>
            <Text style={[styles.logMacroValue, { color: '#FFB020', fontWeight: '800', fontVariant: ['tabular-nums'] }]}>{item.calories}</Text>
            <Text style={styles.logMacroUnit}> kcal</Text>
          </Text>
          <Text style={styles.logMacroItem}>
            <Text style={[styles.logMacroValue, { color: '#6BA8FF', fontWeight: '800', fontVariant: ['tabular-nums'] }]}>{item.protein}</Text>
            <Text style={styles.logMacroUnit}> g P</Text>
          </Text>
          <Text style={styles.logMacroItem}>
            <Text style={[styles.logMacroValue, { color: '#57E08A', fontWeight: '800', fontVariant: ['tabular-nums'] }]}>{item.carbs}</Text>
            <Text style={styles.logMacroUnit}> g C</Text>
          </Text>
          <Text style={styles.logMacroItem}>
            <Text style={[styles.logMacroValue, { color: '#FFB020', fontWeight: '800', fontVariant: ['tabular-nums'] }]}>{item.fat}</Text>
            <Text style={styles.logMacroUnit}> g F</Text>
          </Text>
        </View>
        {!selectingLogs && <Ionicons name="trash" size={22} color="#FF6B5E" style={[styles.deleteIcon, isDesktop && styles.deleteIconStacked]} />}
      </TouchableOpacity>
    );
  };

  const renderModal = () => {
    if (!selectedFood) return null;

    return (
      <Modal visible={modalVisible} animationType="slide" transparent={true} onRequestClose={() => setModalVisible(false)}>
        <TouchableOpacity onPress={() => setModalVisible(false)} style={styles.modalOverlay} />
        <View style={[styles.modalContainer, isDesktop && styles.modalContainerDesktop]}>
          <View style={[styles.modalContentWrapper, isDesktop && styles.modalContentDesktop]}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Log {selectedFood.name}</Text>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <Ionicons name="close" size={24} color="#A9BAC4" />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalContent} contentContainerStyle={styles.modalContentInner}>
              {/* Quantity */}
              <View style={styles.modalSection}>
                <Text style={styles.modalLabel}>Quantity (grams)</Text>
                <TextInput
                  style={styles.modalInput}
                  value={String(quantity)}
                  onChangeText={(t) => setQuantity(Math.max(1, parseInt(t) || 1))}
                  keyboardType="numeric"
                  placeholder="100"
                  autoFocus
                />
              </View>

              {/* Macro preview for selected quantity */}
              <View style={styles.modalSection}>
                <Text style={styles.modalLabel}>Preview ({quantity}g)</Text>
                <View style={styles.previewMacros}>
                  <Text style={styles.previewMacro}>
                    <Text style={[styles.previewMacroValue, { color: '#FFB020', fontVariant: ['tabular-nums'] }]}>{Math.round((selectedFood.calories_per_100g * quantity) / 100)}</Text>
                    <Text style={styles.previewMacroUnit}> kcal</Text>
                  </Text>
                  <Text style={styles.previewMacro}>
                    <Text style={[styles.previewMacroValue, { color: '#6BA8FF', fontVariant: ['tabular-nums'] }]}>{((selectedFood.protein_per_100g * quantity) / 100).toFixed(1)}</Text>
                    <Text style={styles.previewMacroUnit}> g P</Text>
                  </Text>
                  <Text style={styles.previewMacro}>
                    <Text style={[styles.previewMacroValue, { color: '#57E08A', fontVariant: ['tabular-nums'] }]}>{((selectedFood.carbs_per_100g * quantity) / 100).toFixed(1)}</Text>
                    <Text style={styles.previewMacroUnit}> g C</Text>
                  </Text>
                  <Text style={styles.previewMacro}>
                    <Text style={[styles.previewMacroValue, { color: '#FFB020', fontVariant: ['tabular-nums'] }]}>{((selectedFood.fat_per_100g * quantity) / 100).toFixed(1)}</Text>
                    <Text style={styles.previewMacroUnit}> g F</Text>
                  </Text>
                </View>
              </View>
            </ScrollView>

            <TouchableOpacity style={styles.logButton} onPress={handleLogFood}>
              <Text style={styles.logButtonText}>Log Food</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    );
  };

  // --- Main render ---
  // Use FlatList as primary scroll container to avoid VirtualizedList nesting.
  // Search Bar + Logged Today section rendered via ListHeaderComponent.
  const renderSearchBar = () => (
    <View style={styles.searchBarCard}>
      <Ionicons name="search" size={20} color="#A9BAC4" style={styles.searchIcon} />
      <TextInput
        style={styles.searchInput}
        placeholder="Search foods..."
        value={searchQuery}
        onChangeText={setSearchQuery}
        placeholderTextColor="#8195A3"
      />
    </View>
  );

  const renderLoggedToday = () => (
    <View style={styles.logsSection}>
      <View style={styles.logsSectionHeader}>
        <Text style={styles.logsSectionTitle}>Logged Today</Text>
        {selectingLogs && (
          <Text style={styles.selectionCount}>{selectedLogIds.size} selected</Text>
        )}
      </View>
      {logs.length === 0 ? (
        <Text style={styles.emptyLogsText}>No foods logged yet</Text>
      ) : (
        // Use .map() instead of nested FlatList to avoid VirtualizedList nesting
        <View style={styles.logsListContent}>
          {logs.map((log) => (
            <React.Fragment key={log.id}>
              {renderLogItem({ item: log })}
            </React.Fragment>
          ))}
        </View>
      )}
    </View>
  );

  const renderDailyTotals = () => {
    if (!summary) return null;
    return (
      <View style={styles.totalsCard}>
        <Text style={styles.totalsTitle}>DAILY TOTALS</Text>
        <View style={styles.totalsRow}>
          <Text style={styles.totalsValue}>{summary.calories}</Text>
          <Text style={styles.totalsUnit}>kcal today</Text>
        </View>
        <View style={styles.totalsMacroRow}>
          <Text style={[styles.totalsMacro, { color: '#6BA8FF' }]}>{summary.protein}g P</Text>
          <Text style={[styles.totalsMacro, { color: '#57E08A' }]}>{summary.carbs}g C</Text>
          <Text style={[styles.totalsMacro, { color: '#FFB020' }]}>{summary.fat}g F</Text>
        </View>
      </View>
    );
  };

  const renderPageHeader = () => (
    <View style={styles.pageHeader}>
      <Text style={styles.pageTitle}>FOOD LOG</Text>
      <Text style={styles.pageSubtitle}>Search the library and log today's meals</Text>
    </View>
  );

  const renderListHeader = () => (
    <>
      {renderSearchBar()}
      {!isDesktop && renderLoggedToday()}
    </>
  );

  const foodList = (
    <FlatList
      data={filteredFoods}
      keyExtractor={(item) => String(item.id)}
      renderItem={renderFoodItem}
      contentContainerStyle={styles.listContent}
      ListHeaderComponent={renderListHeader}
      ListEmptyComponent={
        <View style={styles.emptyState}>
          <Ionicons name="search" size={48} color="#8195A3" />
          <Text style={styles.emptyText}>
            {searchQuery ? 'No foods match your search' : 'No foods available'}
          </Text>
        </View>
      }
    />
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
                  <ScrollView contentContainerStyle={styles.sideScrollContent}>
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

          {/* Selection Action Bar (mutually exclusive - only one shows at a time) */}
          {selectionMode === 'deleteLogs' && (
            <View style={styles.selectionActionBar}>
              <TouchableOpacity style={styles.selectionActionCancel} onPress={clearSelection}>
                <Text style={styles.selectionActionCancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.selectionActionDelete} onPress={handleDeleteSelectedLogs}>
                <Text style={styles.selectionActionDeleteText}>Delete Selected ({selectedLogIds.size})</Text>
              </TouchableOpacity>
            </View>
          )}
          {selectionMode === 'logFoods' && (
            <View style={styles.selectionActionBar}>
              <TouchableOpacity style={styles.selectionActionCancel} onPress={clearSelection}>
                <Text style={styles.selectionActionCancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.selectionActionLog} onPress={handleLogSelectedFoods}>
                <Text style={styles.selectionActionLogText}>Log Selected ({selectedFoodIds.size})</Text>
              </TouchableOpacity>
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
    backgroundColor: '#080B0F', // canvas token
    paddingTop: 16,
  },
  contentFrame: {
    flex: 1,
    width: '100%',
    alignSelf: 'center',
  },
  pageHeader: {
    paddingHorizontal: 16,
    paddingBottom: 14,
  },
  pageTitle: {
    fontSize: 28,
    fontWeight: '800',
    color: '#F2F6F7',
    letterSpacing: -0.5,
  },
  pageSubtitle: {
    fontSize: 14,
    color: '#A9BAC4',
    marginTop: 4,
  },
  desktopColumns: {
    flex: 1,
    flexDirection: 'row',
    gap: 24,
  },
  desktopMain: {
    flex: 2,
    minWidth: 0,
  },
  desktopSide: {
    width: 340,
    minWidth: 0,
  },
  sideScrollContent: {
    paddingBottom: 24,
  },
  totalsCard: {
    backgroundColor: '#111720',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#2A3948',
    padding: 16,
    marginHorizontal: 16,
    marginBottom: 12,
  },
  totalsTitle: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1.1,
    color: '#C2D0D8',
    marginBottom: 12,
  },
  totalsRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 8,
  },
  totalsValue: {
    fontSize: 34,
    fontWeight: '800',
    color: '#F2F6F7',
    fontVariant: ['tabular-nums'],
  },
  totalsUnit: {
    fontSize: 13,
    color: '#A9BAC4',
  },
  totalsMacroRow: {
    flexDirection: 'row',
    gap: 16,
    marginTop: 10,
  },
  totalsMacro: {
    fontSize: 14,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
  // Skeleton loading
  skeletonContainer: {
    flex: 1,
    padding: 16,
  },
  skeletonInput: {
    height: 44,
    borderRadius: 12,
    backgroundColor: '#2A3948',
  },
  skeletonFoodRow: {
    height: 72,
    marginBottom: 8,
    borderRadius: 12,
    backgroundColor: '#2A3948',
  },
  // Search bar card (moved inside ScrollView, styled as card)
  searchBarCard: {
    backgroundColor: '#111720', // surface token
    borderRadius: 16,
    marginHorizontal: 16,
    marginBottom: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
    borderWidth: 1,
    borderColor: '#2A3948', // cardBorder token
  },
  searchIcon: {
    marginRight: 10,
  },
  searchInput: {
    flex: 1,
    height: 44,
    fontSize: 16,
    color: '#F2F6F7', // textPrimary token
  },
  // Food list
  listContainer: {
    flex: 1,
  },
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 120, // extra space for action bar
    gap: 8,
  },
  foodRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#111720', // surface token
    borderRadius: 16,
    padding: 14,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
    borderWidth: 1,
    borderColor: '#2A3948', // cardBorder token
  },
  foodInfo: {
    flex: 1,
    marginRight: 12,
  },
  foodName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#F2F6F7', // textPrimary token
  },
  foodCategory: {
    fontSize: 12,
    color: '#C2D0D8', // textSecondary token
    marginTop: 2,
  },
  foodMacros: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  macroItem: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  macroValue: {
    fontSize: 13,
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
  },
  macroUnit: {
    fontSize: 10,
    fontWeight: '600',
    color: '#C2D0D8', // textSecondary token
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  chevron: {
    marginLeft: 8,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  emptyText: {
    fontSize: 15,
    color: '#C2D0D8', // textSecondary token
    marginTop: 12,
    textAlign: 'center',
  },
  // Modal (matching Dashboard style)
  modalOverlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(0, 0, 0, 0.65)', // textPrimary with opacity
  },
  modalContainerDesktop: {
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  modalContentDesktop: {
    width: 560,
    maxWidth: '100%',
    borderRadius: 16,
    borderBottomWidth: 1,
    maxHeight: '85%',
    minHeight: 0,
    flex: 0,
  },
  modalContainer: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'transparent',
    pointerEvents: 'box-none',
  },
  modalContentWrapper: {
    backgroundColor: '#111720', // surface token
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingBottom: 32,
    pointerEvents: 'auto',
    maxHeight: '90%',
    minHeight: 420,
    flex: 1,
    shadowColor: '#000000', // shadowColor token
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
    borderWidth: 1,
    borderColor: '#2A3948', // cardBorder token
    borderBottomWidth: 0,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 18,
    borderBottomWidth: 1,
    borderBottomColor: '#2A3948', // cardBorder token
  },
  modalTitle: {
    fontSize: 19,
    fontWeight: '700',
    color: '#F2F6F7', // textPrimary token
    flex: 1,
    flexShrink: 1,
  },
  modalContent: {
    maxHeight: 400,
    flexGrow: 0,
  },
  modalContentInner: {
    padding: 18,
    flexGrow: 1,
  },
  modalSection: {
    marginBottom: 20,
  },
  modalLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#F2F6F7', // textPrimary token
    marginBottom: 6,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  modalInput: {
    height: 48,
    borderWidth: 1,
    borderColor: '#2A3948', // cardBorder token
    borderRadius: 12,
    paddingHorizontal: 14,
    fontSize: 17,
    color: '#F2F6F7', // textPrimary token
    backgroundColor: '#111720', // surface token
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
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
  previewMacroUnit: {
    fontSize: 12,
    color: '#C2D0D8', // textSecondary token
    marginTop: 2,
  },
  logButton: {
    marginHorizontal: 18,
    marginTop: 6,
    paddingVertical: 14,
    backgroundColor: '#F2F6F7', // primary token
    borderRadius: 12,
    alignItems: 'center',
  },
  logButtonText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#080B0F',
  },
  // Logged Today section (card style matching Dashboard)
  logsSection: {
    backgroundColor: '#111720', // surface token
    borderRadius: 16,
    marginHorizontal: 16,
    marginBottom: 12,
    padding: 14,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
    borderWidth: 1,
    borderColor: '#2A3948', // cardBorder token
  },
  logsSectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  logsSectionTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: '#F2F6F7', // textPrimary token
  },
  logsListContent: {
    gap: 8,
    paddingBottom: 4,
  },
  emptyLogsText: {
    fontSize: 15,
    color: '#C2D0D8', // textSecondary token
    textAlign: 'center',
    paddingVertical: 20,
  },
  logRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#111720', // surface token
    borderRadius: 16,
    padding: 14,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
    borderWidth: 1,
    borderColor: '#2A3948', // cardBorder token
  },
  // Narrow desktop side panel: stack the row so names never collapse to
  // one character per line.
  logRowStacked: {
    flexDirection: 'column',
    alignItems: 'flex-start',
    gap: 8,
  },
  logInfoStacked: {
    width: '100%',
    marginRight: 0,
    paddingRight: 28,
  },
  logMacrosStacked: {
    flexWrap: 'wrap',
    rowGap: 4,
  },
  deleteIconStacked: {
    position: 'absolute',
    top: 12,
    right: 12,
  },
  logInfo: {
    flex: 1,
    marginRight: 12,
  },
  logName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#F2F6F7', // textPrimary token
    flex: 1,
    flexShrink: 1,
    flexWrap: 'wrap',
  },
  logQuantity: {
    fontSize: 12,
    color: '#C2D0D8', // textSecondary token
    marginTop: 2,
  },
  logMacros: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  logMacroItem: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  logMacroValue: {
    fontSize: 13,
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
  },
  logMacroUnit: {
    fontSize: 10,
    fontWeight: '600',
    color: '#C2D0D8', // textSecondary token
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  deleteIcon: {
    marginLeft: 8,
  },
  // Selection mode (primary color instead of blue)
  selectionCount: {
    fontSize: 15,
    color: '#F2F6F7', // primary token
    fontWeight: '600',
  },
  foodRowSelected: {
    backgroundColor: '#241A0A', // flameTint token
    borderWidth: 2,
    borderColor: '#F2F6F7', // primary token
  },
  logRowSelected: {
    backgroundColor: '#241A0A', // flameTint token
    borderWidth: 2,
    borderColor: '#F2F6F7', // primary token
  },
  selectionCheckbox: {
    width: 32,
    alignItems: 'center',
  },
  selectionActionBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    backgroundColor: '#111720', // surface token
    borderTopWidth: 1,
    borderTopColor: '#2A3948', // cardBorder token
    paddingHorizontal: 16,
    paddingVertical: 12,
    paddingBottom: 28,
    gap: 12,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  selectionActionCancel: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#2A3948', // cardBorder token
    backgroundColor: '#111720',
    alignItems: 'center',
  },
  selectionActionCancelText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#F2F6F7', // textPrimary token
  },
  selectionActionDelete: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    backgroundColor: '#FF6B5E', // destructive red
    alignItems: 'center',
  },
  selectionActionDeleteText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#080B0F',
  },
  selectionActionLog: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    backgroundColor: '#F2F6F7', // primary token
    alignItems: 'center',
  },
  selectionActionLogText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#080B0F',
  },
});