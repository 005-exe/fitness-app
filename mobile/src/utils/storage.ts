/**
 * Safe AsyncStorage wrapper
 *
 * Some Expo Go / React Native environments throw:
 *   "AsyncStorageError: Native module is null, cannot access legacy storage"
 *
 * This wrapper catches that error and falls back to an in-memory Map.
 * No red console errors, no crashes.
 */

// In-memory fallback storage
const memoryStore = new Map<string, string>();

// Track whether we've detected AsyncStorage as unavailable
let asyncStorageUnavailable = false;

/**
 * Safely get an item from AsyncStorage, falling back to memory store.
 * @param key - Storage key
 * @returns The stored value, or null if not found
 */
export async function safeGetItem(key: string): Promise<string | null> {
  if (asyncStorageUnavailable) {
    return memoryStore.get(key) ?? null;
  }

  try {
    // Dynamic import to avoid bundling issues
    const AsyncStorage = (await import('@react-native-async-storage/async-storage')).default;
    const value = await AsyncStorage.getItem(key);
    return value;
  } catch (e) {
    // Check for the specific "Native module is null" error
    const errorMessage = e instanceof Error ? e.message : String(e);
    if (errorMessage.includes('Native module is null') || errorMessage.includes('legacy storage')) {
      console.warn('[storage] AsyncStorage unavailable, falling back to in-memory store');
      asyncStorageUnavailable = true;
      return memoryStore.get(key) ?? null;
    }
    // Re-throw unexpected errors
    throw e;
  }
}

/**
 * Safely set an item in AsyncStorage, falling back to memory store.
 * @param key - Storage key
 * @param value - Value to store (will be stringified if not a string)
 */
export async function safeSetItem(key: string, value: string): Promise<void> {
  if (asyncStorageUnavailable) {
    memoryStore.set(key, value);
    return;
  }

  try {
    const AsyncStorage = (await import('@react-native-async-storage/async-storage')).default;
    await AsyncStorage.setItem(key, value);
  } catch (e) {
    const errorMessage = e instanceof Error ? e.message : String(e);
    if (errorMessage.includes('Native module is null') || errorMessage.includes('legacy storage')) {
      console.warn('[storage] AsyncStorage unavailable, falling back to in-memory store');
      asyncStorageUnavailable = true;
      memoryStore.set(key, value);
      return;
    }
    throw e;
  }
}

/**
 * Check if we're using the memory fallback (useful for debugging)
 */
export function isUsingMemoryFallback(): boolean {
  return asyncStorageUnavailable;
}

/**
 * Clear all storage (mainly for testing)
 */
export function clearMemoryStore(): void {
  memoryStore.clear();
}