/**
 * DesktopRail — persistent left navigation for react-native-web on wide screens.
 * Mobile keeps the native-feeling bottom tab bar; desktop gets this rail.
 * Navigation reuses the existing Expo Router routes, so no screen or route
 * logic changes are needed.
 */
import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router, usePathname } from 'expo-router';
import { colors, spacing, typography, shape, breakpoints } from '../design/tokens';

type IconName = React.ComponentProps<typeof Ionicons>['name'];

interface RailItem {
  path: string;
  label: string;
  icon: IconName;
  activeIcon: IconName;
}

const ITEMS: RailItem[] = [
  { path: '/', label: 'Dashboard', icon: 'home-outline', activeIcon: 'home' },
  { path: '/food', label: 'Food', icon: 'restaurant-outline', activeIcon: 'restaurant' },
  { path: '/recipes', label: 'Recipes', icon: 'book-outline', activeIcon: 'book' },
  { path: '/workouts', label: 'Workouts', icon: 'barbell-outline', activeIcon: 'barbell' },
  { path: '/profile', label: 'Profile', icon: 'person-outline', activeIcon: 'person' },
];

export function DesktopRail() {
  const pathname = usePathname();

  return (
    <View style={styles.rail}>
      <View style={styles.brand}>
        <View style={styles.brandMark} />
        <View>
          <Text style={styles.brandName}>FITNESS</Text>
          <Text style={styles.brandSub}>TRAINING LOG</Text>
        </View>
      </View>

      <View style={styles.sectionLabel}>
        <Text style={styles.sectionText}>WORKSPACE</Text>
      </View>

      <View style={styles.nav}>
        {ITEMS.map((item) => {
          const selected = pathname === item.path;
          return (
            <TouchableOpacity
              key={item.path}
              onPress={() => router.push(item.path)}
              activeOpacity={0.8}
              style={[styles.navItem, selected && styles.navItemActive]}
              accessibilityRole="link"
              accessibilityState={{ selected }}
              accessibilityLabel={item.label}
            >
              <Ionicons
                name={selected ? item.activeIcon : item.icon}
                size={20}
                color={selected ? colors.primary : colors.textSecondary}
              />
              <Text style={[styles.navLabel, selected && styles.navLabelActive]}>
                {item.label}
              </Text>
              {selected && <View style={styles.activeBar} />}
            </TouchableOpacity>
          );
        })}
      </View>

      <View style={styles.footer}>
        <View style={styles.legendRow}>
          <View style={[styles.legendDot, { backgroundColor: colors.primaryCompleted }]} />
          <Text style={styles.legendText}>Session done</Text>
        </View>
        <View style={styles.legendRow}>
          <View style={[styles.legendDot, { backgroundColor: colors.restDay }]} />
          <Text style={styles.legendText}>Recovery day</Text>
        </View>
        <View style={styles.legendRow}>
          <View style={[styles.legendDot, { backgroundColor: colors.accent }]} />
          <Text style={styles.legendText}>Up next</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  rail: {
    width: breakpoints.railWidth,
    backgroundColor: colors.surface,
    borderRightWidth: 1,
    borderRightColor: colors.border,
    paddingHorizontal: spacing.md,
    paddingTop: spacing.lg,
    paddingBottom: spacing.lg,
  },
  brand: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: spacing.sm,
    paddingBottom: spacing.xl,
  },
  brandMark: {
    width: 12,
    height: 32,
    borderRadius: 2,
    backgroundColor: colors.primary,
  },
  brandName: {
    ...typography.titleLarge,
    color: colors.textPrimary,
    letterSpacing: 2,
  },
  brandSub: {
    ...typography.labelSmall,
    color: colors.textSecondary,
    letterSpacing: 1.6,
  },
  sectionLabel: {
    paddingHorizontal: spacing.sm,
    paddingBottom: spacing.sm,
  },
  sectionText: {
    ...typography.labelSmall,
    color: colors.textSecondary,
  },
  nav: {
    gap: 4,
  },
  navItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    minHeight: 48,
    paddingHorizontal: spacing.md,
    borderRadius: shape.radius.lg,
    position: 'relative',
  },
  navItemActive: {
    backgroundColor: colors.primaryTint,
  },
  navLabel: {
    ...typography.bodyLarge,
    color: colors.textSecondary,
  },
  navLabelActive: {
    color: colors.textPrimary,
    fontWeight: '700',
  },
  activeBar: {
    position: 'absolute',
    left: 0,
    top: 12,
    bottom: 12,
    width: 3,
    borderRadius: 2,
    backgroundColor: colors.primary,
  },
  footer: {
    marginTop: 'auto',
    gap: 10,
    paddingHorizontal: spacing.md,
    paddingTop: spacing.lg,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  legendRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  legendDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  legendText: {
    ...typography.bodySmall,
    color: colors.textSecondary,
  },
});
