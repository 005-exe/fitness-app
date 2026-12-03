import React from 'react';
import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { DesktopRail } from '../../src/components/DesktopRail';
import { colors, typography } from '../../src/design/tokens';
import { useBreakpoint } from '../../src/design/useBreakpoint';

type IconName = React.ComponentProps<typeof Ionicons>['name'];

export default function TabLayout() {
  const insets = useSafeAreaInsets();
  const { isDesktop } = useBreakpoint();

  // Safe-area-aware tab bar height & padding on phones.
  const tabBarHeight = 64 + insets.bottom;
  const tabBarPaddingBottom = Math.max(insets.bottom, 8);

  const tabs = (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textSecondary,
        tabBarStyle: isDesktop
          ? { display: 'none' }
          : {
              backgroundColor: colors.surface,
              borderTopWidth: 1,
              borderTopColor: colors.border,
              height: tabBarHeight,
              paddingTop: 8,
              paddingBottom: tabBarPaddingBottom,
            },
        tabBarItemStyle: {
          paddingVertical: 4,
          paddingHorizontal: 4,
        },
        // Static style object: avoids the callback typing issue and keeps
        // active/inactive color handling in tabBarActiveTintColor above.
        tabBarLabelStyle: styles.tabLabel,
        headerShown: false,
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Dashboard',
          tabBarIcon: ({ color, focused }) => (
            <Ionicons
              name={(focused ? 'home' : 'home-outline') as IconName}
              size={20}
              color={typeof color === 'string' ? color : undefined}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="food"
        options={{
          title: 'Food',
          tabBarIcon: ({ color, focused }) => (
            <Ionicons
              name={(focused ? 'restaurant' : 'restaurant-outline') as IconName}
              size={20}
              color={typeof color === 'string' ? color : undefined}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="recipes"
        options={{
          title: 'Recipes',
          tabBarIcon: ({ color, focused }) => (
            <Ionicons
              name={(focused ? 'book' : 'book-outline') as IconName}
              size={20}
              color={typeof color === 'string' ? color : undefined}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="workouts"
        options={{
          title: 'Workouts',
          tabBarIcon: ({ color, focused }) => (
            <Ionicons
              name={(focused ? 'barbell' : 'barbell-outline') as IconName}
              size={20}
              color={typeof color === 'string' ? color : undefined}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Profile',
          tabBarIcon: ({ color, focused }) => (
            <Ionicons
              name={(focused ? 'person' : 'person-outline') as IconName}
              size={20}
              color={typeof color === 'string' ? color : undefined}
            />
          ),
        }}
      />
    </Tabs>
  );

  // Desktop: the rail is static and the tab navigator keeps every route alive.
  if (isDesktop) {
    return (
      <View style={styles.desktopShell}>
        <DesktopRail />
        <View style={styles.desktopContent}>{tabs}</View>
      </View>
    );
  }

  return tabs;
}

const styles = StyleSheet.create({
  desktopShell: {
    flex: 1,
    flexDirection: 'row',
    backgroundColor: colors.ground,
  },
  desktopContent: {
    flex: 1,
    minWidth: 0,
  },
  tabLabel: {
    ...typography.labelSmall,
    fontSize: 11,
    fontWeight: '600',
    letterSpacing: 0.2,
    textTransform: 'none',
    marginTop: 2,
  },
});
