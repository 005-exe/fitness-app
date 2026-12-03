import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, FlatList, TextInput, Modal, TouchableOpacity, ScrollView, ActivityIndicator, Keyboard, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from 'expo-router';
import { foodApi } from '../../src/services/api';
import type { Food, DailySummary, FoodLog } from '../../src/types';
import { today } from '../../src/utils/date';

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
      <View style={styles.searchBar}>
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
            <Ionicons name={isSelected ? 'checkmark-circle' : 'ellipse-outline'} size={24} color={isSelected ? '#007AFF' : '#C7C7CC'} />
          </View>
        )}
        <View style={styles.foodInfo}>
          <Text style={styles.foodName}>{item.name}</Text>
          {item.category && <Text style={styles.foodCategory}>{item.category}</Text>}
        </View>
        <View style={styles.foodMacros}>
          <Text style={styles.macroItem}>
            <Text style={styles.macroValue}>{item.calories_per_100g}</Text>
            <Text style={styles.macroUnit}> kcal</Text>
          </Text>
          <Text style={styles.macroItem}>
            <Text style={styles.macroValue}>{item.protein_per_100g}</Text>
            <Text style={styles.macroUnit}> P</Text>
          </Text>
          <Text style={styles.macroItem}>
            <Text style={styles.macroValue}>{item.carbs_per_100g}</Text>
            <Text style={styles.macroUnit}> C</Text>
          </Text>
          <Text style={styles.macroItem}>
            <Text style={styles.macroValue}>{item.fat_per_100g}</Text>
            <Text style={styles.macroUnit}> F</Text>
          </Text>
        </View>
        {!selectingFoods && <Ionicons name="chevron-forward" size={20} color="#8E8E93" style={styles.chevron} />}
      </TouchableOpacity>
    );
  };

  const renderLogItem = ({ item }: { item: FoodLog }) => {
    const isSelected = selectingLogs && selectedLogIds.has(item.id);
    return (
      <TouchableOpacity
        style={[styles.logRow, isSelected && styles.logRowSelected]}
        onPress={() => selectingLogs ? toggleLogSelection(item.id) : handleDeleteLog(item.id)}
        onLongPress={() => selectionMode === 'none' && startLogSelection(item.id)}
        activeOpacity={0.7}
      >
        {selectingLogs && (
          <View style={styles.selectionCheckbox}>
            <Ionicons name={isSelected ? 'checkmark-circle' : 'ellipse-outline'} size={24} color={isSelected ? '#007AFF' : '#C7C7CC'} />
          </View>
        )}
        <View style={styles.logInfo}>
          <Text style={styles.logName}>{item.food_name || 'Logged Food'}</Text>
          <Text style={styles.logQuantity}>{item.quantity_grams}g</Text>
        </View>
        <View style={styles.logMacros}>
          <Text style={styles.logMacroItem}>
            <Text style={styles.logMacroValue}>{item.calories}</Text>
            <Text style={styles.logMacroUnit}> kcal</Text>
          </Text>
          <Text style={styles.logMacroItem}>
            <Text style={styles.logMacroValue}>{item.protein}</Text>
            <Text style={styles.logMacroUnit}> P</Text>
          </Text>
          <Text style={styles.logMacroItem}>
            <Text style={styles.logMacroValue}>{item.carbs}</Text>
            <Text style={styles.logMacroUnit}> C</Text>
          </Text>
          <Text style={styles.logMacroItem}>
            <Text style={styles.logMacroValue}>{item.fat}</Text>
            <Text style={styles.logMacroUnit}> F</Text>
          </Text>
        </View>
        {!selectingLogs && <Ionicons name="trash" size={22} color="#FF3B30" style={styles.deleteIcon} />}
      </TouchableOpacity>
    );
  };

  const renderModal = () => {
    if (!selectedFood) return null;

    return (
      <Modal visible={modalVisible} animationType="slide" transparent={true} onRequestClose={() => setModalVisible(false)}>
        <TouchableOpacity onPress={() => setModalVisible(false)} style={styles.modalOverlay} />
        <View style={styles.modalContainer}>
          <View style={styles.modalContentWrapper}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Log {selectedFood.name}</Text>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <Ionicons name="close" size={24} color="#8E8E93" />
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
                    <Text style={styles.previewMacroValue}>{Math.round((selectedFood.calories_per_100g * quantity) / 100)}</Text>
                    <Text style={styles.previewMacroUnit}> kcal</Text>
                  </Text>
                  <Text style={styles.previewMacro}>
                    <Text style={styles.previewMacroValue}>{((selectedFood.protein_per_100g * quantity) / 100).toFixed(1)}</Text>
                    <Text style={styles.previewMacroUnit}> g P</Text>
                  </Text>
                  <Text style={styles.previewMacro}>
                    <Text style={styles.previewMacroValue}>{((selectedFood.carbs_per_100g * quantity) / 100).toFixed(1)}</Text>
                    <Text style={styles.previewMacroUnit}> g C</Text>
                  </Text>
                  <Text style={styles.previewMacro}>
                    <Text style={styles.previewMacroValue}>{((selectedFood.fat_per_100g * quantity) / 100).toFixed(1)}</Text>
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
  return (
    <SafeAreaView edges={['top']} style={styles.container}>
      {loading ? (
        renderLoadingSkeleton()
      ) : (
        <>
          <View style={styles.searchBar}>
            <Ionicons name="search" size={20} color="#8E8E93" style={styles.searchIcon} />
            <TextInput
              style={styles.searchInput}
              placeholder="Search foods..."
              value={searchQuery}
              onChangeText={setSearchQuery}
              placeholderTextColor="#8E8E93"
            />
          </View>

          {/* Logged Today Section */}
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
              <FlatList
                data={logs}
                keyExtractor={(item) => String(item.id)}
                renderItem={renderLogItem}
                contentContainerStyle={styles.logsListContent}
              />
            )}
          </View>

          <FlatList
            data={filteredFoods}
            keyExtractor={(item) => String(item.id)}
            renderItem={renderFoodItem}
            contentContainerStyle={styles.listContent}
            ListEmptyComponent={
              <View style={styles.emptyState}>
                <Ionicons name="search" size={48} color="#8E8E93" />
                <Text style={styles.emptyText}>
                  {searchQuery ? 'No foods match your search' : 'No foods available'}
                </Text>
              </View>
            }
          />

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
    backgroundColor: '#F2F2F7',
    paddingTop: 16,
  },
  // Skeleton loading
  skeletonContainer: {
    flex: 1,
    padding: 16,
  },
  skeletonInput: {
    height: 44,
    borderRadius: 12,
    backgroundColor: '#E5E5EA',
  },
  skeletonFoodRow: {
    height: 72,
    marginBottom: 8,
    borderRadius: 12,
    backgroundColor: '#E5E5EA',
  },
  // Search bar
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#FFF',
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#E5E5EA',
  },
  searchIcon: {
    marginRight: 10,
  },
  searchInput: {
    flex: 1,
    height: 44,
    fontSize: 16,
    color: '#1C1C1E',
  },
  // Food list
  listContainer: {
    flex: 1,
  },
  listContent: {
    padding: 16,
    paddingBottom: 100,
  },
  foodRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#FFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  foodInfo: {
    flex: 1,
    marginRight: 12,
  },
  foodName: {
    fontSize: 17,
    fontWeight: '600',
    color: '#1C1C1E',
  },
  foodCategory: {
    fontSize: 13,
    color: '#8E8E93',
    marginTop: 2,
  },
  foodMacros: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  macroItem: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  macroValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1C1C1E',
  },
  macroUnit: {
    fontSize: 12,
    color: '#8E8E93',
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
    fontSize: 16,
    color: '#8E8E93',
    marginTop: 12,
    textAlign: 'center',
  },
  // Modal
  modalOverlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(0,0,0,0.4)',
  },
  modalContainer: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'transparent',
    pointerEvents: 'box-none',
  },
  modalContentWrapper: {
    backgroundColor: '#FFF',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingBottom: 32,
    pointerEvents: 'auto',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#E5E5EA',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1C1C1E',
  },
  modalContent: {
    maxHeight: 400,
    flexGrow: 0,
  },
  modalContentInner: {
    padding: 20,
  },
  modalSection: {
    marginBottom: 24,
  },
  modalLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1C1C1E',
    marginBottom: 8,
  },
  modalInput: {
    height: 50,
    borderWidth: 1,
    borderColor: '#E5E5EA',
    borderRadius: 12,
    paddingHorizontal: 16,
    fontSize: 18,
    color: '#1C1C1E',
    backgroundColor: '#FFF',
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
    color: '#1C1C1E',
  },
  previewMacroUnit: {
    fontSize: 13,
    color: '#8E8E93',
    marginTop: 2,
  },
  logButton: {
    marginHorizontal: 20,
    marginTop: 8,
    paddingVertical: 16,
    backgroundColor: '#007AFF',
    borderRadius: 12,
    alignItems: 'center',
  },
  logButtonText: {
    fontSize: 17,
    fontWeight: '700',
    color: '#FFF',
  },
  // Logged Today section
  logsSection: {
    padding: 16,
    backgroundColor: '#FFF',
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#E5E5EA',
  },
  logsSectionTitle: {
    fontSize: 17,
    fontWeight: '600',
    color: '#1C1C1E',
    marginBottom: 12,
  },
  logsListContent: {
    paddingBottom: 16,
  },
  emptyLogsText: {
    fontSize: 15,
    color: '#8E8E93',
    textAlign: 'center',
    paddingVertical: 20,
  },
  logRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#F2F2F7',
    borderRadius: 12,
    padding: 14,
    marginBottom: 8,
  },
  logInfo: {
    flex: 1,
    marginRight: 12,
  },
  logName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1C1C1E',
  },
  logQuantity: {
    fontSize: 13,
    color: '#8E8E93',
    marginTop: 2,
  },
  logMacros: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  logMacroItem: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  logMacroValue: {
    fontSize: 13,
    fontWeight: '600',
    color: '#1C1C1E',
  },
  logMacroUnit: {
    fontSize: 11,
    color: '#8E8E93',
  },
  deleteIcon: {
    marginLeft: 8,
  },
  // Selection mode
  logsSectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  selectionCount: {
    fontSize: 15,
    color: '#007AFF',
    fontWeight: '600',
  },
  foodRowSelected: {
    backgroundColor: '#E8F0FE',
    borderWidth: 2,
    borderColor: '#007AFF',
  },
  logRowSelected: {
    backgroundColor: '#E8F0FE',
    borderWidth: 2,
    borderColor: '#007AFF',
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
    backgroundColor: '#FFF',
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: '#E5E5EA',
    paddingHorizontal: 16,
    paddingVertical: 12,
    paddingBottom: 28,
    gap: 12,
  },
  selectionActionCancel: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E5E5EA',
    backgroundColor: '#FFF',
    alignItems: 'center',
  },
  selectionActionCancelText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1C1C1E',
  },
  selectionActionDelete: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    backgroundColor: '#FF3B30',
    alignItems: 'center',
  },
  selectionActionDeleteText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFF',
  },
  selectionActionLog: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    backgroundColor: '#007AFF',
    alignItems: 'center',
  },
  selectionActionLogText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFF',
  },
});