import { View, Text, StyleSheet } from 'react-native';

/**
 * Recipes Screen
 * Browse seeded recipes, create custom recipes, save/unsave, log to daily intake
 */
export default function RecipesScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Recipes</Text>
      <Text style={styles.subtitle}>Recipe browser & creator coming soon</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24 },
  title: { fontSize: 28, fontWeight: 'bold', marginBottom: 8 },
  subtitle: { fontSize: 16, color: '#8E8E93' },
});