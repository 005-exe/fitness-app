import React, { useState, useEffect, useCallback } from 'react';
import { useFocusEffect } from 'expo-router';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function ProfileScreen() {
  // --- Data state ---
  const [loading, setLoading] = useState(true);

  // --- Data fetching (minimal - just need to check if we have data for skeleton) ---
  const fetchAll = useCallback(async () => {
    setLoading(true);
    try {
      // We don't actually need streak data anymore since we removed the streak badges
      // Just a small delay for skeleton to show briefly
      await new Promise(resolve => setTimeout(resolve, 300));
    } catch (e) {
      console.error('Failed to load profile data:', e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  // Refresh on focus
  useFocusEffect(
    useCallback(() => {
      fetchAll();
    }, [fetchAll])
  );

  const handleResetSchedule = () => {
    Alert.alert(
      'Reset Schedule to Default?',
      'This will replace your current 7-day schedule with the premade Push/Legs/Pull + 4 Rest Days. Your custom days will be lost.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reset',
          style: 'destructive',
          onPress: () => {
            Alert.alert(
              'Reset Instructions',
              'Go to the Workouts tab → tap the pencil icon (header) → tap "Reset to Default" to restore the premade schedule.'
            );
          },
        },
      ]
    );
  };

  // --- Render helpers ---
  const renderLoadingSkeleton = () => (
    <View style={styles.skeletonContainer}>
      <View style={styles.skeletonSection}>
        <View style={styles.skeletonRow} />
      </View>
    </View>
  );

  const renderResetSchedule = () => {
    return (
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Schedule</Text>
        <View style={styles.resetCard}>
          <Text style={styles.resetDescription}>
            Restore the premade 7-day schedule (Push / Legs / Pull + 4 Rest Days).
            This removes any custom days you've added.
          </Text>
          <TouchableOpacity style={styles.resetButton} onPress={handleResetSchedule}>
            <Text style={styles.resetButtonText}>Reset Schedule to Default</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  // --- Main render ---
  return (
    <SafeAreaView edges={['top']} style={styles.container}>
      {loading ? (
        renderLoadingSkeleton()
      ) : (
        <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
          {renderResetSchedule()}
        </ScrollView>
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
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 32,
  },
  // Skeleton loading
  skeletonContainer: {
    flex: 1,
    padding: 16,
  },
  skeletonSection: {
    marginBottom: 16,
  },
  skeletonRow: {
    height: 56,
    marginBottom: 12,
    borderRadius: 12,
    backgroundColor: '#E5E5EA',
  },
  // Sections
  section: {
    paddingHorizontal: 16,
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: '#1C1C1E',
    marginBottom: 12,
  },
  // Reset Schedule
  resetCard: {
    backgroundColor: '#FFF',
    borderRadius: 16,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: '#E5E5EA',
  },
  resetDescription: {
    fontSize: 14,
    color: '#8E8E93',
    marginBottom: 16,
    lineHeight: 20,
  },
  resetButton: {
    paddingVertical: 14,
    backgroundColor: '#FF3B30',
    borderRadius: 12,
    alignItems: 'center',
  },
  resetButtonText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFF',
  },
});