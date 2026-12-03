import { View, Text, StyleSheet } from 'react-native';

/**
 * Food Tracking Screen
 * Browse/search foods, log to meals (breakfast/lunch/dinner/snack)
 */
export default function FoodScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Food Tracking</Text>
      <Text style={styles.subtitle}>Food list & logging coming soon</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24 },
  title: { fontSize: 28, fontWeight: 'bold', marginBottom: 8 },
  subtitle: { fontSize: 16, color: '#8E8E93' },
});