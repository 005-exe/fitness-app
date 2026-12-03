/**
 * DesktopRail — persistent left navigation for react-native-web on wide screens.
 * Mobile keeps the native-feeling bottom tab bar; desktop gets this rail.
 * Navigation reuses the existing Expo Router routes, so no screen or route
 * logic changes are needed.
 */
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router, usePathname } from 'expo-router';
import { colors, spacing, typography, shape, breakpoints } from '../design/tokens';
import { Interactive } from '../design/Primitives';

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
        <View style={styles.brandMark}>
          <Ionicons name="barbell" size={20} color={colors.textInverse} />
        </View>
        <View>
          <Text style={styles.brandName}>DeCal</Text>
          <Text style={styles.brandSub}>Fitness App Tracker</Text>
        </View>
      </View>

      <View style={styles.sectionLabel}>
        <Text style={styles.sectionText}>WORKSPACE</Text>
      </View>

      <View style={styles.nav}>
        {ITEMS.map((item) => {
          const selected = pathname === item.path;
          return (
            <Interactive
              key={item.path}
              onPress={() => router.push(item.path)}
              style={[styles.navItem, selected && styles.navItemActive]}
              hoverStyle={styles.navItemHover}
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
            </Interactive>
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
    width: 38,
    height: 38,
    borderRadius: shape.radius.md,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandName: {
    ...typography.titleLarge,
    fontSize: 26,
    lineHeight: 30,
    color: colors.primary,
    fontWeight: '900',
    letterSpacing: 2,
    textShadowColor: 'rgba(184, 242, 76, 0.35)',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 10,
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
    minHeight: 52,
    paddingHorizontal: spacing.md,
    borderWidth: 1,
    borderColor: 'transparent',
    borderRadius: shape.radius.lg,
  },
  navItemActive: {
    backgroundColor: colors.primaryTint,
    borderColor: colors.primary,
  },
  navItemHover: {
    backgroundColor: colors.surfaceHover,
    borderColor: colors.borderStrong,
  },
  navLabel: {
    ...typography.bodyLarge,
    color: colors.textSecondary,
    fontWeight: '500',
  },
  navLabelActive: {
    color: colors.textPrimary,
    fontWeight: '700',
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
