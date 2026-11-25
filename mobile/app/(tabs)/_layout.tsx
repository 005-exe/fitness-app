import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export default function TabLayout() {
  const insets = useSafeAreaInsets();

  // Safe-area-aware tab bar height & padding (SM-A057F)
  const tabBarHeight = 54 + insets.bottom;
  const tabBarPaddingBottom = Math.max(insets.bottom, 6);
  // Pill indicator background (light mode only per requirements)
  const pillBackground = '#F1F5F9';

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: '#0F172A',
        tabBarInactiveTintColor: '#64748B',
        tabBarStyle: {
          backgroundColor: '#FFFFFF',
          borderTopWidth: 1,
          borderTopColor: '#E2E8F0',
          height: tabBarHeight,
          paddingTop: 6,
          paddingBottom: tabBarPaddingBottom,
        },
        tabBarIndicatorStyle: {
          // Custom pill indicator - positioned at top of tab bar
          position: 'absolute',
          top: 4,
          height: 40,
          borderRadius: 20,
          backgroundColor: pillBackground,
          // Width/left will be set by Expo Router internally
        },
        tabBarItemStyle: {
          paddingVertical: 4,
          paddingHorizontal: 4,
        },
        tabBarLabelStyle: ({ focused }) => [
          styles.tabLabel,
          focused ? styles.tabLabelActive : styles.tabLabelInactive,
          { marginTop: 2 }, // 2px gap between icon and label
        ],
        headerShown: false,
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Dashboard',
          tabBarIcon: ({ color, focused }) => (
            <Ionicons
              name={focused ? 'home' : 'home-outline'}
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
              name={focused ? 'restaurant' : 'restaurant-outline'}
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
              name={focused ? 'book' : 'book-outline'}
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
              name={focused ? 'barbell' : 'barbell-outline'}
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
              name={focused ? 'person' : 'person-outline'}
              size={20}
              color={typeof color === 'string' ? color : undefined}
            />
          ),
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  tabLabel: {
    fontSize: 11,
    fontFamily: undefined, // Let system font handle weight
  },
  tabLabelActive: {
    fontWeight: '700',
    color: '#0F172A',
  },
  tabLabelInactive: {
    fontWeight: '500',
    color: '#64748B',
  },
});